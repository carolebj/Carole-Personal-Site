import { mkdir, readFile, writeFile } from "node:fs/promises";
import { checkServices } from "./check-prerendered-services.mjs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildServices, buildSiteSettingsContent } from "./lib/cms-default-content.mjs";
import { loadDataModule, loadI18nPair } from "./lib/load-i18n.mjs";
import { normalizePublicServiceSlug, publicServiceSlugs as publicSlugs } from "./lib/public-service-routes.mjs";

const siteUrl = "https://www.carolebj.com";
const root = fileURLToPath(new URL("../", import.meta.url));
const dist = join(root, "dist");
const template = await readFile(join(dist, "index.html"), "utf8");
const { fr: frLocale } = loadI18nPair();
const { advisoryFormats } = loadDataModule(join(root, "src/app/pages/advisoryFormats.ts"));
const labelKeys = {
  "strategie-editoriale": "strategy", "communication-digitale": "visibility",
  "creation-contenus": "content", "identite-visuelle": "identity",
  "conseil-accompagnement-ia": "aiAdvisory",
};

const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
const fr = value => typeof value === "object" && value ? value.fr ?? "" : value ?? "";
const publicName = service => {
  const label = frLocale.services[labelKeys[service.slug]];
  return `${label?.title ?? fr(service.title)} ${label?.accent ?? fr(service.accent)}`.trim();
};
const publicDescription = service => fr(service.description) || frLocale.services[labelKeys[service.slug]]?.description || "";

async function publishedServices() {
  const url = process.env.VITE_SUPABASE_URL?.replace(/\/$/, "");
  const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? process.env.VITE_SUPABASE_ANON_KEY;
  const localFallback = process.argv.includes("--local-fallback");
  if (!url || !key) {
    if (process.env.VERCEL === "1" || !localFallback) {
      throw new Error("Public CMS variables are required for production prerendering.");
    }
    // Mirror usePublicCatalogue's local identity fallback, never the live CMS.
    const local = buildServices().map(service => ({ ...service, slug: normalizePublicServiceSlug(service.slug) }));
    return publicSlugs.flatMap(slug => {
      const item = local.find(service => service.slug === slug);
      if (item) return [item];
      return slug === "identite-visuelle" ? [{ ...frLocale.services.identity, slug }] : [];
    });
  }
  const endpoint = `${url}/rest/v1/cms_public_documents?type=eq.service&select=data,slug,position&order=position.asc`;
  const response = await fetch(endpoint, { headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Public CMS prerender failed (${response.status}).`);
  const rows = await response.json();
  const normalized = rows.map(row => {
    const slug = normalizePublicServiceSlug(row.slug ?? row.data?.slug);
    return { ...(row.data ?? {}), slug };
  }).filter(service => publicSlugs.includes(service.slug));
  return normalized.filter((service, index) => normalized.findIndex(item => item.slug === service.slug) === index);
}

function head(html, { title, description, pathname, robots = "index, follow", structuredData }) {
  const canonical = siteUrl + pathname;
  const values = [
    [/<title>.*?<\/title>/s, `<title>${escape(title)}</title>`],
    [/<meta\s+name="description"\s+content="[^"]*"\s*\/>/s, `<meta name="description" content="${escape(description)}" />`],
    [/<meta\s+name="robots"\s+content="[^"]*"\s*\/>/s, `<meta name="robots" content="${robots}" />`],
    [/<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/s, `<meta property="og:title" content="${escape(title)}" />`],
    [/<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/s, `<meta property="og:description" content="${escape(description)}" />`],
    [/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/s, `<meta name="twitter:title" content="${escape(title)}" />`],
    [/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/s, `<meta name="twitter:description" content="${escape(description)}" />`],
  ];
  let output = html;
  for (const [pattern, replacement] of values) output = output.replace(pattern, () => replacement);
  const json = JSON.stringify(structuredData).replace(/</g, "\\u003c");
  return output.replace("</head>", () => `<link rel="canonical" href="${canonical}" />
    <meta property="og:url" content="${canonical}" />
    <script id="portfolio-structured-data" type="application/ld+json">${json}</script>\n  </head>`);
}

function shell(content) {
  return `<main class="mx-auto max-w-[1180px] px-5 py-16" aria-label="Contenu principal"><div class="max-w-3xl">${content}</div></main>`;
}

function withShell(html, content) {
  return html.replace('<div id="root"></div>', () => `<div id="root" data-prerendered="true">${shell(content)}</div>`);
}

async function save(pathname, html) {
  const directory = join(dist, pathname.replace(/^\//, ""));
  await mkdir(directory, { recursive: true });
  await writeFile(join(directory, "index.html"), html);
}

function advisoryBody(service) {
  const items = advisoryFormats({
    bullets: service.bullets?.map(fr),
    targetAudience: service.targetAudience?.map(fr),
    whatIsIncluded: service.whatIsIncluded?.map(fr),
    concreteApplications: service.concreteApplications?.map(fr),
  });
  if (!items.length) return "";
  const intro = fr(service.presentation);
  return `<h2>${escape(frLocale.services.aiAdvisory.formatsHeading)}</h2>${intro ? `<p>${escape(intro)}</p>` : ""}`
    + items.map(item => `<article><h3>${escape(item.title)}</h3><p>${escape(item.need)}</p><p>${escape(item.method)}</p><p>${escape(item.result)}</p></article>`).join("");
}

const services = await publishedServices();
const defaults = buildSiteSettingsContent().seoPages.services;
const listingDescription = services.length === publicSlugs.length
  ? defaults.description.fr
  : `Services de Carole Tonoukouen : ${services.map(publicName).join(", ")}.`;
const list = services.map(service => `<li><a href="/services/${escape(service.slug)}"><strong>${escape(publicName(service))}</strong></a><p>${escape(publicDescription(service))}</p></li>`).join("");
const listingData = {
  "@context": "https://schema.org", "@type": "ItemList", name: "Services de communication",
  itemListElement: services.map((service, index) => ({ "@type": "ListItem", position: index + 1, url: `${siteUrl}/services/${service.slug}`, name: publicName(service) })),
};
await save("/services", withShell(head(template, {
  title: defaults.title.fr, description: listingDescription,
  pathname: "/services", structuredData: listingData,
}), `<p>Services</p><h1>Une communication qui trouve sa direction.</h1><p>${escape(listingDescription)}</p><ul>${list}</ul>`));

for (const slug of publicSlugs) {
  const service = services.find(entry => entry.slug === slug);
  const pathname = `/services/${slug}`;
  if (!service) {
    await save(pathname, withShell(head(template, {
      title: "Page introuvable | Carole Tonoukouen", description: "Cette prestation n’est pas publiée.", pathname,
      robots: "noindex, nofollow", structuredData: { "@context": "https://schema.org", "@type": "WebPage", name: "Page introuvable" },
    }), "<h1>Cette prestation n’est pas publiée.</h1>"));
    continue;
  }
  const name = publicName(service);
  const description = fr(service.detailIntro) || fr(service.description);
  const actions = (service.whatIsIncluded ?? service.bullets ?? []).map(item => `<li>${escape(fr(item))}</li>`).join("");
  const advisory = slug === "conseil-accompagnement-ia";
  const body = (advisory && advisoryBody(service)) || (actions ? `<h2>${advisory ? "Ce que je propose" : "Ce que vous recevrez"}</h2><ul>${actions}</ul>` : "");
  const diagnostic = advisory ? ` <a href="${pathname}/devis?diagnostic=1">Faire le point sur mes usages</a>` : "";
  const data = {
    "@context": "https://schema.org", "@type": "Service", name, description,
    url: siteUrl + pathname, provider: { "@type": "Person", name: "Carole Tonoukouen", url: siteUrl },
  };
  await save(pathname, withShell(head(template, {
    title: `${name} | Carole Tonoukouen`, description, pathname, structuredData: data,
  }), `<p>Service de communication</p><h1>${escape(name)}</h1><p>${escape(description)}</p>${body}<p><a href="${pathname}/devis">Demander un devis</a>${diagnostic}</p>`));
}

const publishedSlugs = new Set(services.map(service => service.slug));
let sitemap = await readFile(join(dist, "sitemap.xml"), "utf8");
for (const slug of publicSlugs) {
  if (!publishedSlugs.has(slug)) {
    sitemap = sitemap.replace(new RegExp(`\\s*<url>\\s*<loc>https:\\/\\/www\\.carolebj\\.com\\/services\\/${slug}<\\/loc>\\s*<\\/url>`, "g"), "");
  }
}
await writeFile(join(dist, "sitemap.xml"), sitemap);

let llms = await readFile(join(dist, "llms.txt"), "utf8");
for (const slug of publicSlugs) {
  if (!publishedSlugs.has(slug)) {
    llms = llms.replace(new RegExp(`^.*\\(https:\\/\\/www\\.carolebj\\.com\\/services\\/${slug}\\).*$\\n?`, "gm"), "");
  }
}
if (!publishedSlugs.has("conseil-accompagnement-ia")) {
  llms = llms.replace(/^- Conseil et accompagnement des usages de l'IA generative appliques a la communication\n?/m, "");
}
await writeFile(join(dist, "llms.txt"), llms);
await checkServices(publishedSlugs);
