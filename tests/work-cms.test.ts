import assert from "node:assert/strict";
import test from "node:test";
import { loadI18nPair } from "../scripts/lib/load-i18n.mjs";
import { buildWorkDocuments, readWork, workHref } from "../src/app/portfolioWork.ts";

test("Le catalogue bilingue conserve les fiches complètes et les sélections indépendantes", () => {
  const { fr, en } = loadI18nPair();
  const rows = buildWorkDocuments(fr.work.projects, en.work.projects);
  assert.equal(rows.length, 7);
  assert.equal(rows.filter(row => row.headline).length, 2);
  assert.equal(rows.filter(row => row.featured).length, 3);
  for (const row of rows) {
    for (const lang of ["fr", "en"] as const) {
      const copy = (lang === "fr" ? fr : en).work.projects[row.slug];
      assert.deepEqual(readWork(row, lang).copy, { phases: [], actions: [], ...copy });
    }
  }
  const next = { ...rows[2], slug: "nouveau-projet", headline: true, featured: false };
  assert.equal(workHref(readWork(next, "fr").slug), "/realisations/nouveau-projet");
});
