// Run against the local Vite site with node scripts/export-cv.mjs [port].
import { chromium } from "playwright";

const port = Number(process.argv[2] || 5173);
const printStyles = `
@page{size:A4;margin:9mm 12mm}
html{font-size:12px!important}body{font-family:Arial,sans-serif!important;background:white!important;color:#221a1c!important}
.cv header>div>div{display:none}.cv header{display:grid;grid-template-columns:1fr 110px;gap:15px}
.cv header img{display:block}.cv header a,.cv button{display:none}
.cv h1{font-size:39px}.cv header p{margin-top:4px;line-height:1.5}
.cv header+div{grid-template-columns:1.45fr 1fr .9fr 1fr;gap:6px;padding:6px 0;margin-top:10px}
.cv header+div> *{padding:0;gap:0}.cv header+div svg,.cv header+div>*>span:first-child{display:none}
.cv header+div span{font-size:10px;letter-spacing:0}
.cv>section{margin-top:20px}.cv h2{font-size:22px}.cv ol{margin-top:10px}
.cv ol>li{display:grid;grid-template-columns:23% 1fr;gap:12px;padding:7px 0;break-inside:avoid}
.cv ol>li:nth-child(4){break-before:page}
.cv h3{font-size:18px}.cv li ul li{margin-bottom:0}.cv li ul{margin-top:4px;line-height:1.3}
.cv li div:has(>dl){padding:12px;margin-top:10px}.cv dl{grid-auto-flow:column;grid-auto-columns:1fr}.cv dd{font-size:24px}
.cv header ul{margin-top:6px}.cv header li{padding:3px 8px}
.cv>section:not([aria-labelledby]){margin-top:8px;break-inside:avoid}
.cv>section:not([aria-labelledby]) h2{font-size:16px}
.cv>section>ul{margin-top:4px;font-size:11px;line-height:1.3}
.cv>section>ul>li{padding:3px 0;line-height:1.3}
.cv-education li{grid-template-columns:9% 1fr 30%;gap:6px}
.cv-skills>div{grid-template-columns:repeat(3,1fr);gap:12px;margin-top:6px}
.cv-skills>div>div{padding-top:4px}
.cv-skills ul{display:block;margin-top:3px;line-height:1.3}
.cv-skills ul li{display:inline;background:none;border:0;padding:0;font-size:10px;line-height:1.3}
.cv-skills li:not(:last-child)::after{content:" · "}
.cv-skills h3,.cv-volunteering h3{font:600 11px Arial}
.cv-skills p{font-size:10px;line-height:1.35;margin-top:3px}
.cv .cv-awards{padding:8px 14px;border-radius:10px}
.cv .cv-awards h2{font-size:10px!important}.cv-awards li p:first-child{font-size:15px}.cv-awards li p+p{margin-top:2px;font-size:11px;line-height:1.25}
.cv-volunteering li{grid-template-columns:32% 1fr}
`;

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
try {
  for (const locale of ["fr", "en"]) {
    const page = await browser.newPage({ locale, colorScheme: "light", reducedMotion: "reduce" });
    await page.route("**/*", route => new URL(route.request().url()).hostname === "127.0.0.1"
      ? route.continue() : route.abort());
    await page.goto(`http://127.0.0.1:${port}/cv`);
    await page.locator(`.cv a[download][href$="-${locale}.pdf"]`).waitFor();
    await page.locator(".cv img:not([data-media-placeholder])").waitFor();
    await page.evaluate(async () => {
      const cv = document.querySelector(".cv");
      await cv.querySelector("img").decode();
      document.body.replaceChildren(cv.cloneNode(true));
      document.title = "Carole Tonoukouen · CV";
    });
    await page.addStyleTag({ content: printStyles });
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({
      path: `public/cv-carole-tonoukouen-${locale}.pdf`,
      format: "A4",
      scale: 0.89,
      printBackground: true,
      tagged: true,
    });
    await page.close();
  }
} finally {
  await browser.close();
}
