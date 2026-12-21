import test from "node:test";
import assert from "node:assert/strict";
import { loadI18nPair, loadDataModule } from "../scripts/lib/load-i18n.mjs";
import { i18nCollections, i18nOrphanDepublishTypes } from "../scripts/lib/cms-default-content.mjs";
import { buildCvSections, readCv } from "../src/cms/cvSections.ts";

const {fr,en} = loadI18nPair();
const rows = buildCvSections(fr.cv, en.cv);

test("Le seed du CV restitue les six rubriques dans les deux langues", () => {
  assert.deepEqual(loadDataModule("src/cms/cvSections.ts").buildCvSections(fr.cv,en.cv),rows);
  assert.equal(new Set(rows.map(r => r.id)).size, rows.length);
  for (const lang of ["fr","en"] as const) {
    const cv = readCv(rows,lang);
    const src = lang === "fr" ? fr.cv : en.cv;
    assert.equal(cv.experiences.length,8);
    assert.deepEqual(cv.experiences.map(({id,...entry})=>entry),src.experiences);
    assert.deepEqual(cv.expertise,src.expertise);
    assert.deepEqual(cv.levels,src.languageLevels);
    assert.deepEqual(cv.awards,src.awards);
    assert.deepEqual(cv.qualifications.map(row=>row.slice(0,3)),src.qualifications);
    assert.deepEqual(cv.volunteering.map(row=>row.detail),src.volunteerWork.map(row=>row.detail));
    assert.deepEqual(cv.results.map(row=>row.metrics),src.results.map(row=>row.metrics));
    assert.equal(cv.results.at(-1)?.metrics.length,1);
    assert.equal(cv.qualifications.at(-1)?.[0],"2019");
  }
});

test("Un retrait ne réintroduit pas la fiche locale et les résultats suivent la fiche", () => {
  assert.equal(readCv([], "fr").experiences.length,0);
  const light = rows.find(row=>row.organization === "Light Innovation")!;
  const cv = readCv([{...light,organization:"Nouvelle organisation"}],"fr");
  assert.equal(cv.experiences[0].title,"Chargée de communication des services web");
  assert.equal(cv.results[0].id,cv.experiences[0].id);
  assert.equal(cv.experiences.length,1);
});

test("La synchronisation ne republie ni ne retire les entrées CV archivées", () => {
  assert.equal("cvEntry" in i18nCollections, false);
  assert.equal(i18nOrphanDepublishTypes.has("cvEntry"), false);
});
