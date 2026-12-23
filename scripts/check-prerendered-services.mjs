import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { publicServiceSlugs } from "./lib/public-service-routes.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = join(root, "dist");
const read = path => readFile(join(dist, path), "utf8");

// Inspect React's escaped anchor tags, not URLs found in JSON, metadata or prose.
export function checkOutboundLinks(html, page) {
  const origin = "https://www.carolebj.com";
  for (const [tag] of html.matchAll(/<a\s[^>]*>/gi)) {
    const href = tag.match(/\shref="([^"]*)"/i)?.[1];
    if (!href || !/^(?:https?:)?\/\//i.test(href)) continue;
    const destination = new URL(href, origin);
    if (destination.origin === origin) continue;
    const rel = new Set(tag.match(/\srel="([^"]+)"/i)?.[1].split(/\s+/));
    if (!tag.includes(' target="_blank"') || !rel.has("noopener") || !rel.has("noreferrer")
      || !/\saria-description="[^"]+"/.test(tag)) {
      throw new Error(`Unsafe external link on ${page} to ${destination.hostname}`);
    }
  }
}

function inspect(html, url, active) {
  const robots = active ? "index, follow" : "noindex, nofollow";
  for (const marker of ["<title>", 'name="description"', "<h1", `rel="canonical" href="${url}"`, `name="robots" content="${robots}"`]) {
    if (!html.includes(marker)) throw new Error(`${url} is missing ${marker}`);
  }
  const script = html.match(/<script [^>]*type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  if (!script && !active) return {};
  const data = JSON.parse(script ?? "");
  return data["@graph"]?.find(entry => ["ItemList", "Service"].includes(entry["@type"])) ?? data;
}

export async function checkServices(expected, load = read, lang = "fr") {
  const prefix = lang === "en" ? "en/services" : "services";
  const base = "https://www.carolebj.com/" + prefix;
  const notFound = lang === "en" ? "Page not found" : "Page introuvable";
  const listing = await load(prefix + "/index.html");
  const data = inspect(listing, base, true);
  if (data["@type"] !== "ItemList") throw new Error("Missing Services ItemList");
  const listed = new Map(data.itemListElement.map(({item, url, name}) => [item?.url ?? url, item?.name ?? name]));
  const sitemap = await load("sitemap.xml");
  const llms = await load("llms.txt");
  for (const slug of publicServiceSlugs) {
    const url = `${base}/${slug}`;
    const active = expected ? expected.has(slug) : listed.has(url);
    const html = await load(`${prefix}/${slug}/index.html`);
    const schema = inspect(html, url, active);
    const links = [listed.has(url), listing.includes(`href="/${prefix}/${slug}"`), sitemap.includes(url), llms.includes(url)];
    if (links.some(found => found !== active)) throw new Error(`Publication mismatch: ${slug}`);
    if (!active) {
      if (schema["@type"] === "Service" || !html.includes(`<title>${notFound} | Carole Tonoukouen</title>`)
        || !/<h1[^>]*>[^]*?(?:introuvable|pas publiée|not found|not published)/i.test(html)
        || (slug === "conseil-accompagnement-ia" && (lang === "en" ? /AI advisory for communications/i : /Conseil et accompagnement (IA|des usages de l'IA)/i)
          .test((html + listing).replace(/<script id="public-snapshot"[^>]*>[\s\S]*?<\/script>/g, "")))) {
        throw new Error(`Unpublished content: ${slug}`);
      }
    } else if (!schema.name || schema.name !== listed.get(url) || schema["@type"] !== "Service" || schema.url !== url
      || html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]*>/g, "").replaceAll("&amp;", "&").trim() !== schema.name
      || !html.includes(`<title>${schema.name.replaceAll("&", "&amp;")} | Carole Tonoukouen</title>`)) {
      throw new Error(`Invalid service: ${slug}`);
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const lang of ["fr", "en"]) await checkServices(undefined, read, lang);
}
