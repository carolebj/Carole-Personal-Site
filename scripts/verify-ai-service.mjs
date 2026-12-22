// Run against a local Vite preview with the five demo services. Never submit a quote.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright";

const origin = process.argv[2] ?? "http://127.0.0.1:5205";
assert.match(origin, /^http:\/\/(127\.0\.0\.1|localhost):\d+$/);
const route = "/services/conseil-accompagnement-ia";
// Vite preview serves its SPA fallback at clean URLs, not Vercel's rewrite.
const { rewrites } = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
const target = rewrites.find(({ source }) => source === route)?.destination;
assert.equal(target, route + "/index.html");
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  for (const lang of ["fr", "en"]) {
    const page = await browser.newPage({ locale: lang, reducedMotion: "reduce" });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", request => {
      const url = new URL(request.request().url());
      const font = !process.env.OFFLINE_FONTS && ["fonts.googleapis.com", "fonts.gstatic.com"].includes(url.hostname);
      return (url.origin === origin || font) && request.request().method() === "GET"
        ? request.continue() : request.abort();
    });
    const response = await page.goto(origin + route);
    assert.equal(response?.status(), 200);
    const main = page.locator("#main-content");
    const hero = main.locator("header");
    await hero.locator("img").waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.match(await hero.locator("img").getAttribute("src"), /folio-conseil-ia/);
    assert.equal(await main.locator("article").count(), 3);
    assert.equal(await main.locator('a[href*="diagnostic=1"]').count(), 1);
    assert.equal(await main.locator("h1").innerText().then(text => text.replace(/\s+/g, " ")),
      lang === "fr" ? "Conseil et accompagnement IA" : "AI Advisory for Communications");
    if (lang === "fr") {
      const initial = await page.request.get(origin + target, { maxRedirects: 0 });
      assert.equal(initial.status(), 200);
      const { before, after } = await page.evaluate(html => {
        const extract = doc => ({
          title: doc.title,
          description: doc.querySelector('meta[name="description"]')?.content,
          heading: doc.querySelector("main h1")?.textContent,
          articles: [...doc.querySelectorAll("main article h3, main article p")].map(item => item.textContent),
        });
        return { before: extract(new DOMParser().parseFromString(html, "text/html")), after: extract(document) };
      }, await initial.text());
      assert.equal(before.articles.length, 12);
      assert.deepEqual(after, before);
    }
    const failures = [];
    for (const width of [320, 360, 375, 390, 412, 540, 768, 820, 960, 1024, 1100, 1200, 1280, 1494]) {
      await page.setViewportSize({ width, height: 920 });
      const issues = await main.evaluate(root => {
        const problems = [];
        const h1 = root.querySelector("h1");
        if (root.scrollWidth > innerWidth || h1.scrollWidth > h1.clientWidth) problems.push("overflow");
        if (h1.offsetHeight > parseFloat(getComputedStyle(h1).lineHeight) * 2 + 1) problems.push("title over two lines");
        for (const heading of root.querySelectorAll("h1, h2, h3")) {
          const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
          for (let node; (node = walker.nextNode());) {
            for (const word of node.data.matchAll(/\S+/g)) {
              const range = new Range();
              range.setStart(node, word.index);
              range.setEnd(node, word.index + word[0].length);
              if (range.getClientRects().length !== 1) problems.push("split word: " + word[0]);
            }
          }
        }
        const footer = root.querySelector('a[href^="/contact?"]').closest("section");
        for (const section of [root.querySelector("header"), footer]) {
          const links = [...section.querySelectorAll("a")];
          const [a, b] = links.map(link => link.getBoundingClientRect());
          if (links.length !== 2 || Math.abs(a.y - b.y) > 1 || a.right > b.left || b.right > innerWidth
            || links.some(link => link.scrollWidth > link.clientWidth || link.offsetHeight < 48)) {
            problems.push(section.tagName + " actions");
          }
        }
        return problems;
      });
      if (issues.length) failures.push({ width, issues });
      if (process.env.SERVICE_SCREENSHOTS && [320, 390, 768, 1494].includes(width)) {
        await page.screenshot({ fullPage: true, path: `${process.env.SERVICE_SCREENSHOTS}/${lang}-${width}.png` });
      }
    }
    const quote = hero.locator('a[href$="/devis"]');
    await quote.focus();
    await page.keyboard.press("Tab");
    assert.equal(await page.locator(":focus").getAttribute("href"), route + "/devis?diagnostic=1");
    await page.keyboard.press("Enter");
    await main.locator("input[type=radio]").first().waitFor();
    assert.deepEqual(errors, []);
    assert.deepEqual(failures, []);
    console.log("PASS", lang, "service layout, actions and keyboard entry to diagnostic");
    await page.close();
  }
} finally {
  await browser.close();
}
