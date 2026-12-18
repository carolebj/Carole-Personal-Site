import { chromium } from "playwright";
import assert from "node:assert/strict";

const origin = new URL(process.argv[2] ?? "http://127.0.0.1:5186").origin;
const browser = await chromium.launch();
try {
  for (const width of [390, 1366]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    page.setDefaultTimeout(12000);
    const gate = Promise.withResolvers();
    await page.route("**/folio-identite*.webp*", async route => {
      if (route.request().resourceType() !== "image") return route.continue();
      await gate.promise;
      if (width === 390) await route.abort();
      else await route.continue();
    });
    await page.goto(origin + "/services/identite-visuelle", { waitUntil: "domcontentloaded" });
    const pending = page.locator("main header img[data-media-placeholder]");
    await pending.waitFor();
    const before = await pending.boundingBox();
    assert.ok(before.width > 100 && before.height > 100);
    assert.match(await pending.evaluate(el => getComputedStyle(el).backgroundImage), /gradient/);
    if (process.argv[3]) await page.screenshot({ path: process.argv[3] + "/pending-" + width + ".png" });
    gate.resolve();
    const after = page.locator(width === 390 ? "main header span[data-media-placeholder]" : "main header img:not([data-media-placeholder])");
    await after.waitFor();
    const box = await after.boundingBox();
    assert.equal(before.width, box.width);
    assert.equal(before.height, box.height);
    if (process.argv[3]) await page.screenshot({ path: process.argv[3] + "/after-" + width + ".png" });
    console.log(width, box.width, box.height, "stable");
    await page.close();
  }
  const home = await browser.newPage();
  await home.route("**/*.mp4*", route => route.request().resourceType() === "media" ? route.abort() : route.continue());
  await home.goto(origin + "/", { waitUntil: "domcontentloaded" });
  const video = home.locator("main video").first();
  await video.waitFor({ state: "attached", timeout: 8000 });
  const portrait = video.locator("../..").locator("img:not([data-media-placeholder])").first();
  await portrait.waitFor({timeout: 8000});
  assert.equal(await portrait.evaluate(el => getComputedStyle(el.parentElement).opacity), "1");
  console.log("Static portrait visible with video blocked");
} finally {
  await browser.close();
}
