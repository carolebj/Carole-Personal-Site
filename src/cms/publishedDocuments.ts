import { normalizeSlug, SERVICE_SLUG_ALIASES } from "../app/routing/resolveBySlug.ts";
import { isOffer } from "../app/serviceJourney/offerModel.ts";
import type { PublicLanguage } from "../app/routing/publicPath";

export type PublicRow = {
  type: string; data: Record<string, unknown>; doc_id: string;
  position: number; slug?: string | null; published_at?: string;
};

export const detailRoutes = { service: "/services", blogPost: "/blog", workProject: "/realisations" };
const required: Record<keyof typeof detailRoutes, string[]> = {
  service: ["title", "description"],
  blogPost: ["title", "body"],
  workProject: ["title", "summary", "contribution"],
};

export function supportsLanguage(record: unknown, language: PublicLanguage) {
  const languages = (record as { publishedLanguages?: PublicLanguage[] } | undefined)?.publishedLanguages;
  return !languages || languages.includes(language);
}

/** Shared by the server, the sitemap and subsequent CMS reads in the browser.
 * Determine availability before we shorten article bodies for listing pages.
 */
export function publishedDocument(row: PublicRow) {
  if (!row.data || row.data.deleted_at || (row.data.status && row.data.status !== "published")) return null;
  const meta = { id: row.doc_id, position: row.position, publishedAtMeta: row.published_at };
  if (!Object.prototype.hasOwnProperty.call(detailRoutes, row.type)) return { ...row.data, ...meta };
  let slug = row.slug ?? row.data.slug;
  if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null;
  if (row.type === "service") {
    slug = normalizeSlug(slug, SERVICE_SLUG_ALIASES);
    if (!isOffer(slug)) return null;
  }
  const keys = required[row.type as keyof typeof detailRoutes];
  const publishedLanguages = (["fr", "en"] as const).filter(lang => keys.every(key => {
    const value = (row.data[key] as Record<string, unknown>)?.[lang];
    return typeof value === "string" ? !!value.trim() : Array.isArray(value) && !!value.length;
  }));
  return publishedLanguages.length ? { ...row.data, ...meta, slug, publishedLanguages } : null;
}
