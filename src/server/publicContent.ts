import { articleDates } from "../cms/blogDates.ts";
import type { PublishedSnapshot } from "../cms/cmsContent";
import { detailRoutes as category, publishedDocument, supportsLanguage, type PublicRow } from "../cms/publishedDocuments.ts";
import { languageAt, publicPath, routePath } from "../app/routing/publicPath.ts";
import { getFallbackSeo } from "../app/seo/fallbackSeo.ts";
import { normalizeSlug, SERVICE_SLUG_ALIASES } from "../app/routing/resolveBySlug.ts";
import { isOffer } from "../app/serviceJourney/offerModel.ts";

export const publicOrigin = "https://www.carolebj.com";
const fixed = ["/", "/about", "/cv", "/contact", "/services", "/realisations", "/blog",
  "/carnet/outils-inspirations", "/carnet/lectures-references"];
const types = ["siteSettings", "homePage", "aboutPage", "cvPage", "cvSection", "testimonial",
  "resource", "community", "book", "reference", ...Object.keys(category)];
type Listing = { path: string; lastmod?: string };

export function canonicalServicePath(path: string) {
  const match = /^\/services\/([^/]+)$/.exec(routePath(path));
  const destination = normalizeSlug(match?.[1], SERVICE_SLUG_ALIASES);
  if (!match || !isOffer(destination) || destination === match[1]) return null;
  return publicPath("/services/" + destination, languageAt(path));
}

export function publishedSnapshot(rows: PublicRow[]) {
  const snapshot: PublishedSnapshot = Object.fromEntries(types.map(type => [type, []]));
  const seen = new Set<string>();
  for (const row of rows) {
    if (!types.includes(row.type)) continue;
    const doc = publishedDocument(row);
    if (!doc) continue;
    if ("slug" in doc && doc.slug) {
      const key = row.type + "/" + doc.slug;
      if (seen.has(key)) continue;
      seen.add(key);
    }
    snapshot[row.type].push(doc);
  }
  return snapshot;
}

/** No cookie, session or service role. A failed or truncated read must never masquerade as a removal. */
export async function readPublished(url: string, publicKey: string, request = fetch) {
  if (!url || !publicKey) throw new Error("Public CMS configuration required");
  const endpoint = new URL("/rest/v1/cms_public_documents", url);
  endpoint.searchParams.set("select", "type,doc_id,data,position,slug,published_at");
  endpoint.searchParams.set("type", "in.(" + types.join(",") + ")");
  endpoint.searchParams.set("order", "position.asc,doc_id.asc");
  const signal = AbortSignal.timeout(8000);
  const load = () => request(endpoint, {
    headers: { apikey: publicKey, Prefer: "count=exact" }, redirect: "error", signal,
  });
  // One retry for a dropped read, under the same deadline. Never retry a
  // permission failure or turn a network error into an empty publication.
  const response = await load().catch(error => {
    if (signal.aborted || !(error instanceof TypeError)) throw error;
    return load();
  });
  if (!response.ok) throw new Error("Public CMS unavailable (" + response.status + ")");
  const rows: PublicRow[] = await response.json();
  const expected = response.headers.get("content-range")?.split("/")[1];
  if (!Array.isArray(rows) || (expected && +expected !== rows.length)) throw new Error("Incomplete CMS snapshot");
  return publishedSnapshot(rows);
}

type Entry = {
  slug: string; title: Record<string, string>; publishedAt?: string; revisionDate?: string;
  [field: string]: unknown;
};

export function publicInventory(content: PublishedSnapshot): Listing[] {
  const entries: Listing[] = [];
  for (const lang of ["fr", "en"] as const) {
    for (const path of fixed) entries.push({ path: publicPath(path, lang) });
    for (const type of Object.keys(category) as (keyof typeof category)[]) {
      for (const item of (content[type] ?? []) as Entry[]) {
        if (!supportsLanguage(item, lang)) continue;
        const path = publicPath(category[type] + "/" + item.slug, lang);
        const dates = type === "blogPost" && articleDates(item);
        entries.push({ path, lastmod: dates && (dates.revision || dates.published) || undefined });
      }
    }
  }
  return entries;
}

export function sitemap(entries: Listing[]) {
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + entries.map(({ path, lastmod }) => `  <url><loc>${publicOrigin}${path}</loc>` +
      (lastmod ? `<lastmod>${lastmod}</lastmod>` : "") + "</url>").join("\n")
    + "\n</urlset>\n";
}

// Supplemental discovery links only. Never a second, manually curated catalogue.
export function readingGuide(entries: Listing[], snapshot: PublishedSnapshot) {
  const lines = ["# Carole Tonoukouen", "", "> Communication digitale à Cotonou, Bénin. Français et anglais."];
  for (const english of [false, true]) {
    lines.push("", english ? "## English" : "## Français", "");
    const lang = english ? "en" : "fr";
    const labels = new Map<string, string>();
    labels.set("/realisations", english ? "Selected work" : "Travaux sélectionnés");
    for (const [type, prefix] of Object.entries(category)) {
      for (const doc of (snapshot[type] ?? []) as Entry[]) {
        const accent = doc.accent as Record<string, string> | undefined;
        labels.set(prefix + "/" + doc.slug, [doc.title?.[lang], accent?.[lang]].filter(Boolean).join(" "));
      }
    }
    for (const {path} of entries) {
      if (languageAt(path) !== lang) continue;
      const route = routePath(path);
      const label = (labels.get(route) || getFallbackSeo(route, lang).title)
        .replace(/[\r\n\[\]]/g, " ").replace(/ \| Carole Tonoukouen$/, "");
      lines.push(`- [${label}](${publicOrigin}${path})`);
    }
  }
  return lines.join("\n") + "\n";
}
