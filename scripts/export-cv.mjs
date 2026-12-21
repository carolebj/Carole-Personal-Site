// Exercise the public download path. Save QA copies outside the deployed site.
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
const port = Number(process.argv[2] || 5173);
const dir = process.argv[3] || "artifacts/cv";
await mkdir(dir, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  for (const locale of ["fr", "en"]) {
    const page = await browser.newPage({ locale, reducedMotion: "reduce" });
    page.on("pageerror", error => console.error(error.message));
    await page.goto(`http://127.0.0.1:${port}/cv`, {waitUntil:"domcontentloaded"});
    const button = page.locator("[data-cv-download]");
    await button.waitFor();
    const [file] = await Promise.all([page.waitForEvent("download"), button.click()]);
    const name = `cv-carole-tonoukouen-${locale}.pdf`;
    if (file.suggestedFilename() !== name) throw Error("Langue inattendue");
    await file.saveAs(dir+"/"+name);
    await page.close();
  }
} finally {
  await browser.close();
}
