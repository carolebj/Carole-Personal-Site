import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { publicServiceSlugs } from "./lib/public-service-routes.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = join(root, "dist");
const base = "https://www.carolebj.com/services";
const read = path => readFile(join(dist, path), "utf8");

function inspect(html, url, active) {
  const robots = active ? "index, follow" : "noindex, nofollow";
  for (const marker of ["<title>", 'name="description"', "<h1>", `rel="canonical" href="${url}"`, `name="robots" content="${robots}"`]) {
    if (!html.includes(marker)) throw new Error(`${url} is missing ${marker}`);
  }
  return JSON.parse(html.match(/<script [^>]*type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1] ?? "");
}

export async function checkServices(expected, load = read) {
  const listing = await load("services/index.html");
  const data = inspect(listing, base, true);
  if (data["@type"] !== "ItemList") throw new Error("Missing Services ItemList");
  const listed = new Map(data.itemListElement.map(item => [item.url, item.name]));
  const sitemap = await load("sitemap.xml");
  const llms = await load("llms.txt");
  for (const slug of publicServiceSlugs) {
    const url = `${base}/${slug}`;
    const active = expected ? expected.has(slug) : listed.has(url);
    const html = await load(`services/${slug}/index.html`);
    const schema = inspect(html, url, active);
    const links = [listed.has(url), listing.includes(`href="/services/${slug}"`), sitemap.includes(url), llms.includes(url)];
    if (links.some(found => found !== active)) throw new Error(`Publication mismatch: ${slug}`);
    if (!active) {
      if (schema["@type"] !== "WebPage" || !html.includes("<title>Page introuvable | Carole Tonoukouen</title>")
        || html.match(/<main[^>]*><div[^>]*>([\s\S]*?)<\/div><\/main>/)?.[1] !== "<h1>Cette prestation n’est pas publiée.</h1>"
        || (slug === "conseil-accompagnement-ia" && /Conseil et accompagnement (IA|des usages de l'IA)/i.test(html + listing + llms))) {
        throw new Error(`Unpublished content: ${slug}`);
      }
    } else if (!schema.name || schema.name !== listed.get(url) || schema["@type"] !== "Service" || schema.url !== url
      || !html.includes(`<h1>${schema.name.replaceAll("&", "&amp;")}</h1>`)
      || (slug === "conseil-accompagnement-ia" && !html.includes("<title>Conseil et accompagnement IA | Carole Tonoukouen</title>"))) {
      throw new Error(`Invalid service: ${slug}`);
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await checkServices();
