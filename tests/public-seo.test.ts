import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getFallbackSeo } from "../src/app/seo/fallbackSeo.ts";
import { buildSiteSettingsContent } from "../scripts/lib/cms-default-content.mjs";

test("only the preview host and the request routes carry a robots exclusion header", () => {
  const { headers } = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
  const rules = headers.filter(rule => rule.headers.some(header =>
    header.key === "X-Robots-Tag" && header.value === "noindex, nofollow"));
  for (const source of ["/", "/:path*"]) {
    assert.ok(rules.some(rule => rule.source === source &&
      rule.has?.some(condition => condition.type === "host" && condition.value === "preview.carolebj.com")));
  }
  assert.deepEqual(rules.filter(rule => !rule.has).map(rule => rule.source), [
    "/services/orientation", "/services/:slug/:action(devis|brief-client)",
  ]);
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
