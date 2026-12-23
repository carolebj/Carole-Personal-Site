import { renderToString } from "react-dom/server";
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from "react-router";
import { I18nextProvider } from "react-i18next";
import { MotionConfig } from "motion/react";
import { InitialContent, type PublishedSnapshot } from "../cms/cmsContent";
import type { CmsSiteSettings } from "../cms/types";
import i18n from "../app/i18n/i18n";
import { languageAt, routePath } from "../app/routing/publicPath";
import { ServerSeo, type SeoOverride } from "../app/seo/SeoOverrideContext";
import { resolveSeoMeta } from "../app/seo/resolveSeo";
import { pageGraph, pageTags } from "../app/seo/pageMetadata";
import { publicInventory, publicOrigin, publishedSnapshot } from "./publicContent";
import { buildWorkDocuments } from "../app/portfolioWork";
import { buildCvSections } from "../cms/cvSections";
import fr from "../app/i18n/locales/fr";
import en from "../app/i18n/locales/en";
import { publicPath } from "../app/routing/publicPath";
import { routes } from "../app/routes";
import { ServiceDetail } from "../app/publicRouteModules";

// Only the public site: never run the dashboard or a form loader on the server.
const site = routes[0];
const handler = createStaticHandler([{
  ...site,
  index: false,
  children: site.children?.filter(({ path }) => !path || !/devis|brief|orientation|estimer/.test(path)),
}]);

export async function renderPage(path: string, snapshot: PublishedSnapshot, inventory = publicInventory(snapshot)) {
  const request = new Request(publicOrigin + path);
  const locale = languageAt(path);
  const pathname = routePath(path);
  if (pathname.startsWith("/services/")) await ServiceDetail.preload();
  const context = await handler.query(request);
  if (context instanceof Response || context.errors) throw new Error("Page module unavailable");
  const router = createStaticRouter(handler.dataRoutes, context);
  const seo: { current: SeoOverride | null } = { current: null };
  const lang = i18n.cloneInstance({ lng: locale, initImmediate: false });
  const content = renderToString(
    <I18nextProvider i18n={lang}>
      <InitialContent.Provider value={snapshot}>
        <ServerSeo.Provider value={seo}>
          <MotionConfig reducedMotion="always" isStatic>
            <StaticRouterProvider router={router} context={context} hydrate={false} />
          </MotionConfig>
        </ServerSeo.Provider>
      </InitialContent.Provider>
    </I18nextProvider>,
  );
  const settings = snapshot.siteSettings?.[0] as CmsSiteSettings | undefined;
  const otherPath = publicPath(pathname, locale === "en" ? "fr" : "en");
  const override = { ...seo.current, bilingual: inventory.some(item => item.path === otherPath) };
  const meta = resolveSeoMeta({ pathname, locale, settings, usingCms: !!settings, override });
  return { content, meta, tags: pageTags(meta, override), graph: pageGraph(meta, settings, override) };
}

const escape = (value: string) => value.replace(/[&<>"]/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;",
}[char]!));
const json = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c");

/** Reuse the actual Vite shell, including scripts and hashed assets. */
export async function renderDocument(template: string, path: string, snapshot: PublishedSnapshot,
  inventory = publicInventory(snapshot)) {
  const { meta, content, tags, graph } = await renderPage(path, snapshot, inventory);
  const head = [`<title>${escape(meta.title)}</title>`,
    `<link rel="canonical" href="${escape(meta.canonicalUrl)}" />`];
  for (const attribute of ["name", "property"] as const) {
    for (const [key, value] of Object.entries(tags[attribute])) {
      if (value) head.push(`<meta ${attribute}="${key}" content="${escape(value)}" />`);
    }
  }
  for (const {code, href} of meta.alternates) {
    head.push(`<link rel="alternate" hreflang="${code}" href="${escape(href)}" />`);
  }
  if (graph) head.push(`<script id="portfolio-structured-data" type="application/ld+json">${json(graph)}</script>`);
  // Send only what the first screen needs. Other articles never travel in the document.
  const route = routePath(path);
  const keys = ["siteSettings", "service", "blogPost"];
  if (route === "/") keys.push("homePage", "testimonial", "workProject");
  if (route === "/about") keys.push("aboutPage", "workProject");
  if (route.startsWith("/services/")) keys.push("workProject");
  if (route.startsWith("/realisations")) keys.push("workProject", "cvSection");
  if (route === "/cv") keys.push("cvPage", "cvSection");
  if (route.includes("lectures-references")) keys.push("reference", "book");
  if (route.includes("outils-inspirations")) keys.push("resource", "community");
  const initial = Object.fromEntries(keys.map(key => [key, snapshot[key]]));
  initial.blogPost = snapshot.blogPost.map(entry => {
    const post = entry as Record<string, unknown>;
    if (route === "/blog/" + post.slug) return post;
    const { body, takeaways, ...summary } = post;
    return summary;
  });
  const html = template
    .replace(/<html lang="[^"]*"/, `<html lang="${meta.lang}"`)
    .replace(/<title>[^<]*<\/title>|<meta\s+(?:name="(?:description|robots|twitter:[^"]+)"|property="og:[^"]+")[^>]*>/g, "")
    .replace("</head>", () => head.join("\n") + "\n</head>")
    .replace('<div id="root"></div>', () =>
      `<div id="root" data-prerendered="true">${content}</div>` +
      `<script id="public-snapshot" type="application/json">${json(initial)}</script>`);
  return { html, meta };
}

export { canonicalServicePath, publicInventory, publishedSnapshot, readPublished, readingGuide, sitemap } from "./publicContent";

export function offlineSnapshot(source: Record<string, Record<string, unknown>[]>) {
  return publishedSnapshot(Object.entries({
    ...source,
    workProject: buildWorkDocuments(fr.work.projects, en.work.projects),
    cvSection: buildCvSections(fr.cv, en.cv),
  }).flatMap(([type, rows]) => rows.map((data, position) => ({
    type, data, position, doc_id: String(data.id ?? position),
  }))));
}
