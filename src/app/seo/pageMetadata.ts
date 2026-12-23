import type { CmsSiteSettings } from "../../cms/types";
import type { SeoOverride } from "./SeoOverrideContext";
import type { resolveSeoMeta } from "./resolveSeo";
import { publicPath } from "../routing/publicPath";

type Meta = ReturnType<typeof resolveSeoMeta>;
type Data = Record<string, unknown>;

/** One source for the initial response and client-side navigation. */
export function pageTags(meta: Meta, override: SeoOverride | null) {
  const languages = meta.lang === "en" ? ["en_US", "fr_FR"] : ["fr_FR", "en_US"];
  return {
    name: {
      description: meta.description,
      robots: meta.robots,
      "twitter:card": meta.ogImage ? "summary_large_image" : "summary",
      "twitter:title": meta.title,
      "twitter:description": meta.description,
      "twitter:image": meta.ogImage,
      "twitter:image:alt": meta.ogImageAlt,
    },
    property: {
      "og:type": meta.ogType, "og:site_name": meta.siteName,
      "og:locale": languages[0], "og:locale:alternate": meta.alternates.length ? languages[1] : undefined,
      "og:title": meta.title, "og:description": meta.description, "og:url": meta.canonicalUrl,
      "og:image": meta.ogImage, "og:image:secure_url": meta.ogImage,
      "og:image:type": meta.ogImageType, "og:image:width": meta.ogImageWidth,
      "og:image:height": meta.ogImageHeight, "og:image:alt": meta.ogImageAlt,
      "article:published_time": override?.article?.published,
      "article:modified_time": override?.article?.revision,
    },
  };
}

export function pageGraph(meta: Meta, settings: CmsSiteSettings | null | undefined, override: SeoOverride | null) {
  if (meta.robots.includes("noindex")) return null;
  const { pathname, siteUrl, canonicalUrl: url, lang, siteName, title, description } = meta;
  const en = lang === "en";
  const absolute = (path: string) => siteUrl + publicPath(path, lang === "en" ? "en" : "fr");
  const person = { "@id": siteUrl + "/#carole" };
  const website = { "@id": siteUrl + "/#website" };
  const page = { "@id": url + "#page" };
  const profiles = [settings?.linkedin, settings?.behance]
    .filter((link): link is string => !!link && /^https:\/\/(www\.)?(linkedin\.com\/in|behance\.net)\//i.test(link));
  const graph: Data[] = [
    { ...person, "@type": "Person", name: "Carole Tonoukouen", url: absolute("/about"),
      jobTitle: en ? "Digital communications officer" : "Chargée de communication digitale",
      knowsLanguage: ["fr", "en"], sameAs: profiles.length ? profiles : undefined },
    { ...website, "@type": "WebSite", name: siteName, url: siteUrl + "/", publisher: person, inLanguage: ["fr", "en"] },
  ];
  const pageType = pathname === "/about" ? "ProfilePage" : pathname === "/contact" ? "ContactPage"
    : ["/blog", "/services", "/realisations"].includes(pathname) ? "CollectionPage" : "WebPage";
  const webPage: Data = {
    ...page, "@type": pageType, name: title, url, description, inLanguage: lang, isPartOf: website,
    ...(pathname === "/about" || pathname === "/cv" ? { mainEntity: person } : {}),
  };
  graph.push(webPage);
  const article = override?.article;
  const data = override?.structuredData;
  const entity: Data | undefined = article ? {
    "@type": "BlogPosting", headline: article.headline, description, articleSection: article.category || undefined,
    author: person, publisher: person, datePublished: article.published || undefined,
    dateModified: article.revision || undefined, dateCreated: article.origin || undefined,
    image: override?.image ? meta.ogImage : undefined, inLanguage: lang,
  } : Array.isArray(data) ? data[0] : data;
  if (entity) {
    const ref = { "@id": url + "#entity" };
    webPage.mainEntity = ref;
    graph.push({ ...entity, ...ref, url, mainEntityOfPage: page,
      ...(entity["@type"] === "Service" ? { provider: person, image: meta.ogImage } : {}),
      ...(entity["@type"] === "CreativeWork" ? { contributor: person, inLanguage: lang } : {}),
    });
  }
  const [, parent, slug] = pathname.split("/");
  if (slug && ["services", "blog", "realisations"].includes(parent)) {
    const label = parent === "realisations" ? en ? "Selected work" : "Travaux sélectionnés"
      : parent === "blog" ? "Blog" : "Services";
    const ref = { "@id": url + "#breadcrumb" };
    webPage.breadcrumb = ref;
    graph.push({ ...ref, "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: en ? "Home" : "Accueil", item: absolute("/") },
      { "@type": "ListItem", position: 2, name: label, item: absolute("/" + parent) },
      { "@type": "ListItem", position: 3, name: article?.headline ?? entity?.name ?? title, item: url },
    ] });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}
