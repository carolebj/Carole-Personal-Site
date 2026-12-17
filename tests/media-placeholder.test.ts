import { readdirSync, readFileSync } from "node:fs";
import assert from "node:assert/strict";
import test from "node:test";

test("public media use the decoded image component or the poster-backed home video", () => {
  const app = new URL("../src/app/", import.meta.url);
  for (const file of readdirSync(app, { recursive: true, encoding: "utf8" })) {
    if (!file.endsWith(".tsx") || file === "components/MediaImage.tsx") continue;
    const source = readFileSync(new URL(file, app), "utf8");
    assert.doesNotMatch(source, /<(?:motion\.)?img\b/, file);
    for (const video of source.matchAll(/<(?:motion\.)?video\b/g)) {
      assert.equal(file, "pages/Home.tsx");
      assert.match(source.slice(video.index, video.index + 300), /poster=\{aboutImageSrc\}/);
    }
  }
});
