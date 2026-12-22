import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
import { loadI18nPair } from "../scripts/lib/load-i18n.mjs";

test("Public translation keys resolve in both languages without fallback", () => {
  const keys = new Set<string>();
  function collect(arg: ts.Expression) {
    if (ts.isConditionalExpression(arg)) {
      collect(arg.whenTrue);
      collect(arg.whenFalse);
    } else if (ts.isStringLiteralLike(arg)) {
      keys.add(arg.text);
    }
  }
  function visit(node: ts.Node) {
    if (ts.isCallExpression(node) && node.arguments.length && (
      (ts.isIdentifier(node.expression) && node.expression.text === "t") ||
      (ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === "t")
    )) collect(node.arguments[0]);
    ts.forEachChild(node, visit);
  }
  for (const path of globSync("src/app/**/*.{ts,tsx}")) {
    const source = readFileSync(path, "utf8");
    if (/\bt\s*\(/.test(source)) visit(ts.createSourceFile(path, source, ts.ScriptTarget.Latest));
  }
  assert.ok(keys.size > 0, "No translation calls found");
  // The navbar also builds its theme labels and service descriptions dynamically.
  for (const theme of ["system", "light", "dark"]) {
    keys.add(`nav.${theme}Theme`);
    keys.add(`nav.${theme}ThemeDescription`);
  }
  for (const name of ["Editorial", "Communication", "Content", "Identity", "Other"]) {
    keys.add(`nav.serviceDescription${name}`);
  }
  const missing: string[] = [];
  for (const [lang, dictionary] of Object.entries(loadI18nPair())) {
    for (const key of keys) {
      let value: unknown = dictionary;
      for (const part of key.split(".")) value = (value as Record<string, unknown>)?.[part];
      if (value == null || value === key || (key !== "hero.titleEnd" && value === "")) missing.push(lang + ": " + key);
    }
  }
  assert.deepEqual(missing.sort(), []);
});

test("Offline service links keep their canonical routes across locales", () => {
  for (const { services } of Object.values(loadI18nPair())) {
    // Visual identity has its own offline entry, outside services.items.
    const slugs = services.items.map((item: { slug: string }) => item.slug);
    for (const slug of ["strategie-editoriale", "communication-digitale", "creation-contenus"]) {
      assert.ok(slugs.includes(slug), slug);
    }
  }
});
