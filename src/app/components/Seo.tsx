import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { useCmsSingleton } from "../../cms/cmsContent";
import type { CmsSiteSettings } from "../../cms/types";
import { pageGraph, pageTags } from "../seo/pageMetadata";
import { resolveSeoMeta } from "../seo/resolveSeo";
import { useSeoOverrideState } from "../seo/SeoOverrideContext";

function setMeta(name: string, content: string, attribute: "name" | "property" = "name") {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`);

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, name);
    document.head.appendChild(element);
  }

  element.content = content;
}

function setCanonical(url: string) {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');

  if (!element) {
    element = document.createElement("link");
    element.rel = "canonical";
    document.head.appendChild(element);
  }

  element.href = url;
}

function setOptionalMeta(name: string, content: string | undefined, attribute: "name" | "property" = "name") {
  if (!content) {
    document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`)?.remove();
    return;
  }
  setMeta(name, content, attribute);
}

export default function Seo() {
  const { i18n } = useTranslation();
  const { pathname } = useLocation();
  const override = useSeoOverrideState();
  const { data: siteSettings, usingCms, loading } = useCmsSingleton<CmsSiteSettings | null>("siteSettings", null);

  const meta = useMemo(
    () =>
      resolveSeoMeta({
        pathname,
        locale: i18n.language,
        settings: siteSettings,
        usingCms,
        override,
      }),
    [pathname, i18n.language, siteSettings, usingCms, override],
  );

  useEffect(() => {
    if (loading && document.querySelector('link[rel="canonical"]')?.getAttribute("href") === meta.canonicalUrl) return;
    document.documentElement.lang = meta.lang;
    document.title = meta.title;
    const tags = pageTags(meta, override);
    for (const attribute of ["name", "property"] as const) {
      for (const [name, value] of Object.entries(tags[attribute])) setOptionalMeta(name, value, attribute);
    }
    setCanonical(meta.canonicalUrl);
    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach(link => link.remove());
    for (const {code, href} of meta.alternates) {
      const link = document.createElement("link");
      Object.assign(link, { rel: "alternate", hreflang: code, href });
      document.head.appendChild(link);
    }
    const graph = pageGraph(meta, siteSettings, override);
    const existing = document.getElementById("portfolio-structured-data");
    if (!graph) return existing?.remove();
    const script = existing ?? document.createElement("script");
    script.id = "portfolio-structured-data";
    script.setAttribute("type", "application/ld+json");
    script.textContent = JSON.stringify(graph);
    if (!existing) document.head.appendChild(script);
  }, [meta, override, siteSettings, loading]);

  return null;
}
