import assert from "node:assert/strict";
import test from "node:test";
import { articleDates, blogDates } from "../src/cms/blogDates.ts";

test("Sans origine, le lecteur conserve la date de publication", () => {
  assert.deepEqual(blogDates({publishedAt:"2026-04-22"},"fr"),{date:"22 avril 2026",revision:""});
  assert.deepEqual(blogDates({},"fr"),{date:"",revision:""});
});

test("L’origine et la révision restent indépendantes de la date de publication", () => {
  const dates = {originDate:"2021-06-08",publishedAt:"2026-04-22",revisionDate:"2026-12-21"};
  assert.deepEqual(blogDates(dates,"fr-BJ"),{date:"22 avril 2026",revision:"Mis à jour le 21 décembre 2026"});
  assert.deepEqual(blogDates(dates,"en"),{date:"April 22, 2026",revision:"Updated December 21, 2026"});
  assert.deepEqual(articleDates(dates), { origin:"2021-06-08", published:"2026-04-22", revision:"2026-12-21" });
  assert.equal(articleDates({ ...dates, revisionDate: dates.publishedAt }).revision, "");
  assert.equal(articleDates({ ...dates, revisionDate: "2026-02-31" }).revision, "");
  assert.equal(blogDates({ originDate: dates.originDate }, "fr").date, "8 juin 2021");
});
