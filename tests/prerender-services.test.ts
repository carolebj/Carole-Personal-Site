import assert from "node:assert/strict";
import test from "node:test";
import { checkOutboundLinks, checkServices } from "../scripts/check-prerendered-services.mjs";
import { loadI18nPair } from "../scripts/lib/load-i18n.mjs";
import { normalizePublicServiceSlug, publicServiceSlugs } from "../scripts/lib/public-service-routes.mjs";
import { advisoryFormats } from "../src/app/pages/advisoryFormats.ts";
import { aiModalityChoices } from "../src/app/serviceJourney/aiAdvisoryDiagnostic.ts";

test("public HTML retains the original tab when a person opens a source", () => {
  const link = '<a href="https://www.instagram.com/p/example" target="_blank" rel="noopener noreferrer" aria-description="Nouvel onglet">Source</a>';
  checkOutboundLinks(link + '<a href="/cv">CV</a><a href="mailto:test@example.com">Contact</a>', "/");
  for (const marker of [' target="_blank"', "noopener", "noreferrer", ' aria-description="Nouvel onglet"']) {
    assert.throws(() => checkOutboundLinks(link.replace(marker, ""), "/"), /Unsafe external link/);
  }
  assert.throws(() => checkOutboundLinks('<a href="//www.behance.net/xxx">Source</a>', "/cv"), /Unsafe external link/);
});

test("the bilingual AI page, diagnostic and client outcomes agree", () => {
  for (const [lang, { services }] of Object.entries(loadI18nPair())) {
    const offer = services.items.find((item: { slug: string }) => item.slug === "conseil-accompagnement-ia");
    assert.ok(offer);
    const formats = advisoryFormats(offer);
    assert.deepEqual(formats.map(item => item.title), aiModalityChoices.map(choice => choice[lang === "fr" ? 1 : 2]));
    assert.match(offer.detailIntro, lang === "fr" ? /IA générative/ : /generative AI/);
    assert.doesNotMatch(offer.presentation, /en leur nom|for themselves/);
    assert.doesNotMatch(JSON.stringify(formats), /confidenti/i);
    for (const { result } of formats) assert.match(result, lang === "fr" ? /^Vous \w+rez\b/ : /^You’ll /);
    assert.deepEqual(advisoryFormats({ ...offer, targetAudience: offer.targetAudience.slice(1) }), []);
    assert.deepEqual(advisoryFormats({ ...offer, concreteApplications: ["one", "  ", "three"] }), []);
  }
});

test("public service prerender normalizes historical slugs without reviving audit", () => {
  assert.equal(normalizePublicServiceSlug("visual-identity"), "identite-visuelle");
  assert.equal(normalizePublicServiceSlug("content-creation"), "creation-contenus");
  assert.equal(normalizePublicServiceSlug("ai-advisory"), "conseil-accompagnement-ia");
  assert.equal(normalizePublicServiceSlug("audit-conseil"), "audit-conseil");
  assert.equal(publicServiceSlugs.includes(normalizePublicServiceSlug("audit-conseil")), false);
});

test("only published services are indexable and discoverable, with or without AI", async () => {
  const ai = "conseil-accompagnement-ia";
  const base = "https://www.carolebj.com/services";
  const name = (slug: string) => slug === ai ? "Conseil et accompagnement IA" : slug;
  const page = (url: string, title: string, schema: object, body: string, active = true) =>
    `<title>${title} | Carole Tonoukouen</title><meta name="description" content="Test">
    <link rel="canonical" href="${url}"><meta name="robots" content="${active ? "index, follow" : "noindex, nofollow"}">
    <script type="application/ld+json">${JSON.stringify(schema)}</script><main><div>${body}</div></main>`;
  for (const include of [false, true]) {
    const slugs = publicServiceSlugs.filter(slug => include || slug !== ai);
    const items = slugs.map(slug => ({ name: name(slug), url: base + "/" + slug }));
    const files = new Map<string, string>();
    files.set("services/index.html", page(base, "Services", { "@type": "ItemList", itemListElement: items },
      "<h1>Services</h1>" + slugs.map(slug => `<a href="/services/${slug}">${name(slug)}</a>`).join("")));
    for (const slug of publicServiceSlugs) {
      const url = base + "/" + slug;
      files.set(`services/${slug}/index.html`, slugs.includes(slug)
        ? page(url, name(slug), { "@type": "Service", name: name(slug), url }, `<h1>${name(slug)}</h1>`)
        : page(url, "Page introuvable", { "@type": "WebPage" }, "<h1>Cette prestation n’est pas publiée.</h1>", false));
    }
    const links = items.map(item => item.url).join("\n");
    for (const path of ["llms.txt", "sitemap.xml"]) files.set(path, links);
    const check = () => checkServices(new Set(slugs), async (path: string) => files.get(path)!);
    await check();
    if (!include) for (const path of ["llms.txt", "sitemap.xml"]) {
      files.set(path, links + "\n" + base + "/" + ai);
      await assert.rejects(check(), /Publication mismatch/);
      files.set(path, links);
    }
  }
});
