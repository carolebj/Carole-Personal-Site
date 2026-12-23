import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getFallbackSeo } from "../src/app/seo/fallbackSeo.ts";
import { buildSiteSettingsContent } from "../scripts/lib/cms-default-content.mjs";
import { canonicalServicePath, publishedSnapshot, publicInventory, readPublished, readingGuide, sitemap } from "../src/server/publicContent.ts";
import { supportsLanguage, type PublicRow } from "../src/cms/publishedDocuments.ts";

const entry = (slug: string, fields: Record<string, unknown> = {}): PublicRow => ({
  doc_id: "stable-" + slug, type: "blogPost", slug, position: 1,
  data: { title: { fr: "Focus", en: "Spotlight" }, body: { fr: "Texte", en: "Text" }, ...fields },
});

test("one published inventory controls both discovery files, in each available language", () => {
  const rows = [
    entry("fr-seul", { body: { fr: "Bonjour", en: " " } }),
    entry("renomme", { slug: "ancienne-url", publishedAt: "2026-08-02", revisionDate: "2026-08-04" }),
    entry("retire", { deleted_at: "2026-08-01" }),
    entry("brouillon", { status: "draft" }),
    entry("renomme"),
    entry("../prive"),
    { ...entry("client-secret"), type: "clientBrief" },
    { ...entry("audit-consulting"), type: "service" },
  ];
  const snapshot = publishedSnapshot(rows);
  assert.equal(snapshot.blogPost.length, 2);
  assert.equal(supportsLanguage(snapshot.blogPost[0], "en"), false);
  assert.equal(snapshot.clientBrief, undefined);
  const index = publicInventory(snapshot);
  for (const data of [sitemap(index), readingGuide(index, snapshot)]) {
    assert.match(data, /com\/blog\/fr-seul/);
    assert.match(data, /com\/en\/blog\/renomme/);
    assert.doesNotMatch(data, /en\/blog\/fr-seul|ancienne-url|retire|brouillon|prive|client-secret|audit-consulting|dashboard|estimer-mon-projet|devis/);
  }
  assert.equal(index.find(item => item.path === "/blog/renomme")?.lastmod, "2026-08-04");
  assert.ok(!publicInventory(publishedSnapshot([])).some(item => item.path.endsWith("/renomme")));
});

test("only known detail aliases redirect, preserving the current language", () => {
  assert.equal(canonicalServicePath("/en/services/digital-communication"), "/en/services/communication-digitale");
  assert.equal(canonicalServicePath("/services/graphic-design"), "/services/identite-visuelle");
  for (const path of ["/services/unknown", "/services/identite-visuelle", "/en/services/audit-advice", "/services/graphic-design/devis"]) {
    assert.equal(canonicalServicePath(path), null);
  }
});

test("CMS requests are public, finite and fail closed on incomplete reads", async () => {
  const base = "https://content.example.org";
  let attempts = 0;
  const content = await readPublished(base, "published", async (url, options) => {
    const target = new URL(String(url));
    assert.equal(target.pathname, "/rest/v1/cms_public_documents");
    assert.equal(options?.redirect, "error");
    assert.ok(options?.signal);
    assert.equal(new Headers(options?.headers).has("authorization"), false);
    if (++attempts === 1) throw new TypeError("interrupted");
    return Response.json([entry("retabli")], { headers: { "Content-Range": "0-0/1" } });
  });
  assert.equal(content.blogPost.length, 1);
  assert.equal(attempts, 2);
  await assert.rejects(readPublished(base, "published", async () =>
    Response.json([entry("partiel")], { headers: { "Content-Range": "0-0/42" } })), /Incomplete/);
  await assert.rejects(readPublished(base, "published", async () =>
    new Response(null, { status: 503 })), /unavailable/);
});

test("only the preview host and the request routes carry a robots exclusion header", () => {
  const { headers } = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
  const rules = headers.filter(rule => rule.headers.some(header =>
    header.key === "X-Robots-Tag" && header.value === "noindex, nofollow"));
  for (const source of ["/", "/:path*"]) {
    assert.ok(rules.some(rule => rule.source === source &&
      rule.has?.some(condition => condition.type === "host" && condition.value === "preview.carolebj.com")));
  }
  const privatePaths = rules.filter(rule => !rule.has).map(rule => rule.source);
  for (const prefix of ["", "/en"]) {
    for (const path of ["/services/orientation", "/services/:slug/:action(devis|brief-client)", "/estimer-mon-projet"]) {
      assert.ok(privatePaths.includes(prefix + path));
    }
    assert.ok(!privatePaths.includes(prefix || "/") && !privatePaths.includes(prefix + "/services"));
  }
});

test("pending detail pages do not have missing-page metadata", () => {
  for (const locale of ["fr", "en"] as const) {
    for (const route of ["/blog/article", "/services/offre", "/realisations/projet"]) {
      const initial = getFallbackSeo(route, locale);
      assert.doesNotMatch(initial.title + " " + initial.description, /introuvable|not found|n.existe pas/i);
    }
  }
});

test("catalogue default descriptions agree across the CMS and both local fallbacks", () => {
  const { services } = buildSiteSettingsContent().seoPages;
  for (const locale of ["fr", "en"] as const) {
    const { description } = getFallbackSeo("/services", locale);
    assert.equal(services.description[locale], description);
    assert.match(description, locale === "fr" ? /conseil en IA/ : /AI advisory/);
    assert.doesNotMatch(description, /audit/i);
  }
});
