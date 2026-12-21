import ts from "typescript";
import { readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const LOCALES_DIR = join(__dirname, "../../src/app/i18n/locales");

/** Charge fr.tsx / en.tsx (objets purs, sans JSX) pour alimenter le CMS. */
// Local data modules only. TypeScript removes type imports and satisfies clauses.
export function loadDataModule(path) {
  const { outputText } = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  });
  const exports = {};
  new Function("exports", outputText)(exports);
  return exports;
}

export function loadLocale(name) {
  return loadDataModule(join(LOCALES_DIR, `${name}.tsx`)).default;
}

let cached;
export function loadI18nPair() {
  if (!cached) {
    cached = { fr: loadLocale("fr"), en: loadLocale("en") };
  }
  return cached;
}
