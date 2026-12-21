import assert from "node:assert/strict";
import test from "node:test";
import { blogDates } from "../src/cms/blogDates.ts";

test("Sans origine, le lecteur conserve la date de publication", () => {
  assert.deepEqual(blogDates({publishedAt:"2026-04-22"},"fr"),{date:"22 avril 2026",revision:""});
  assert.deepEqual(blogDates({},"fr"),{date:"",revision:""});
});

test("L’origine et la révision restent indépendantes de la date de publication", () => {
  const dates = {originDate:"2021-06-08",publishedAt:"2026-04-22",revisionDate:"2026-12-21"};
  assert.deepEqual(blogDates(dates,"fr-BJ"),{date:"Origine · 8 juin 2021",revision:"Mis à jour le 21 décembre 2026"});
  assert.deepEqual(blogDates(dates,"en"),{date:"Origin · June 8, 2021",revision:"Updated December 21, 2026"});
});
