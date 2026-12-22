/**
 * Resolve a collection item by URL slug without falling back to the first item.
 * Unknown or empty slugs return undefined so callers can render NotFound.
 */

export const SERVICE_SLUG_ALIASES: Record<string, string> = {
  "editorial-strategy": "strategie-editoriale",
  "digital-communication": "communication-digitale",
  "direction-social-media": "communication-digitale",
  "social-media-direction": "communication-digitale",
  "creation-contenu": "creation-contenus",
  "content-creation": "creation-contenus",
  "audit-conseil": "audit-consulting",
  "audit-advice": "audit-consulting",
  "graphic-design": "identite-visuelle",
  "visual-identity": "identite-visuelle",
  "design-graphique": "identite-visuelle",
  "ai-advisory": "conseil-accompagnement-ia",
  "ai-advisory-for-communications": "conseil-accompagnement-ia",
};

export function normalizeSlug(
  slug: string | undefined,
  aliases?: Record<string, string>,
): string | undefined {
  if (!slug) return undefined;
  return aliases && Object.prototype.hasOwnProperty.call(aliases, slug) ? aliases[slug] : slug;
}

export function resolveBySlug<T extends { slug: string }>(
  items: readonly T[],
  slug: string | undefined,
  aliases?: Record<string, string>,
): T | undefined {
  const normalized = normalizeSlug(slug, aliases);
  if (!normalized) return undefined;
  return items.find((item) => item.slug === slug)
    ?? items.find((item) => normalizeSlug(item.slug, aliases) === normalized);
}
