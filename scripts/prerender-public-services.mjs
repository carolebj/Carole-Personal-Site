// The site and the public HTTP reader both run this compiled React renderer.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { build } from "vite";
import react from "@vitejs/plugin-react";
import { i18nCollections, i18nSingletons } from "./lib/cms-default-content.mjs";
import { checkOutboundLinks, checkServices } from "./check-prerendered-services.mjs";
import { publicServiceSlugs } from "./lib/public-service-routes.mjs";

const hosted = process.env.VERCEL === "1";
const url = process.env.VITE_SUPABASE_URL;
const publicKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;
if ((!url || !publicKey) && (hosted || !process.argv.includes("--local-fallback"))) {
  throw new Error("Public CMS variables are required for production prerendering.");
}

const template = await readFile(hosted ? "dist/app-shell.html" : "dist/index.html", "utf8");
const outDir = "output/public-render";
await build({
  configFile: false, plugins: [react()], mode: "production", ssr: { noExternal: true },
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
  logLevel: "error",
  build: {
    minify: "esbuild", ssr: "src/server/publicSite.tsx", outDir, emptyOutDir: false, copyPublicDir: false,
    rollupOptions: { output: { entryFileNames: "render.cjs", format: "cjs", inlineDynamicImports: true } },
  },
});
await writeFile(join(outDir, "template.html"), template);
const { default: site } = await import("../output/public-render/render.cjs");
const snapshot = url && publicKey ? await site.readPublished(url, publicKey) : site.offlineSnapshot({
  ...Object.fromEntries(Object.entries(i18nSingletons).map(([key, make]) => [key, [make()]])),
  ...Object.fromEntries(Object.entries(i18nCollections).map(([key, value]) => [key, value.build()])),
});
const entries = site.publicInventory(snapshot);
const output = new Map([
  ["sitemap.xml", site.sitemap(entries)],
  ["llms.txt", site.readingGuide(entries, snapshot)],
]);

for (const { path } of entries) {
  const { html, meta } = await site.renderDocument(template, path, snapshot, entries);
  if (meta.robots.includes("noindex") || !meta.description || !meta.title ||
    meta.canonicalUrl !== "https://www.carolebj.com" + path ||
    !html.includes("data-prerendered") || html.match(/<h1[ >]/g)?.length !== 1 ||
    !html.includes('type="application/ld+json"') || !html.includes('rel="canonical"')) {
    throw new Error("Incomplete public document: " + path);
  }
  checkOutboundLinks(html, path);
  output.set(join(path.slice(1), "index.html"), html);
}
for (const lang of ["fr", "en"]) {
  const prefix = lang === "en" ? "/en/services/" : "/services/";
  const slugs = new Set(entries.filter(({ path }) => path.startsWith(prefix)).map(({ path }) => path.slice(prefix.length)));
  for (const slug of publicServiceSlugs.filter(slug => !slugs.has(slug))) {
    const path = prefix + slug;
    output.set(path.slice(1) + "/index.html", (await site.renderDocument(template, path, snapshot, entries)).html);
  }
  await checkServices(slugs, async file => output.get(file), lang);
}

// Local builds also provide static files for inspection. In production the server
// always reads the latest published documents. Never ship stale fallback pages.
if (!hosted) {
  await writeFile("dist/app-shell.html", template);
  for (const [path, data] of output) {
    await mkdir(join("dist", path, ".."), { recursive: true });
    await writeFile(join("dist", path), data);
  }
}
console.log(`Verified ${entries.length} public documents, including ${snapshot.service.length} services, sitemap and reading guide.`);
