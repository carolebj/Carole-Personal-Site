import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useCmsCollection } from "../cms/cmsContent";
import { supportsLanguage } from "../cms/publishedDocuments";
import { toServiceViewModel } from "../cms/adapters";
import type { CmsService } from "../cms/types";
import { resolveBySlug, SERVICE_SLUG_ALIASES } from "./routing/resolveBySlug";
import { offerSlugs } from "./serviceJourney/offerModel";

const emptyServices: CmsService[] = [];
const publicLabelKey = {
  "strategie-editoriale": "services.strategy",
  "communication-digitale": "services.visibility",
  "creation-contenus": "services.content",
  "identite-visuelle": "services.identity",
  "conseil-accompagnement-ia": "services.aiAdvisory",
} as const;
type Entry = Pick<ReturnType<typeof toServiceViewModel>, "slug" | "title" | "accent" | "description">
  & Partial<ReturnType<typeof toServiceViewModel>>;

// A legacy slug may identify a published item, never an extra public offer.
// The local identity entry is only for the offline catalogue, not an empty CMS.
export function usePublicCatalogue() {
  const { t, i18n } = useTranslation();
  const [attempt, setAttempt] = useState(0);
  const { data, usingCms, loading, error } = useCmsCollection<CmsService>("service", emptyServices, attempt);
  const services = useMemo(() => {
    const catalogue: Entry[] = usingCms
      ? data.map(service => toServiceViewModel(service, i18n.language))
      : t("services.items", { returnObjects: true }) as Entry[];
    return offerSlugs.flatMap(slug => {
      const item = resolveBySlug(catalogue, slug, SERVICE_SLUG_ALIASES);
      if (!item && (usingCms || slug !== "identite-visuelle")) return [];
      const copy = t(publicLabelKey[slug], { returnObjects: true }) as Pick<Entry, "title" | "accent" | "description">;
      const label = copy ?? item;
      if (!label) return [];
      const accent = i18n.language.startsWith("fr")
        ? label.accent.toLocaleLowerCase("fr").replace(/\bia\b/u, "IA")
        : label.accent;
      const source = resolveBySlug(data, slug, SERVICE_SLUG_ALIASES);
      return [{
        bilingual: supportsLanguage(source, i18n.language.startsWith("en") ? "fr" : "en"),
        ...item, slug, title: label.title, accent, name: [label.title, accent].filter(Boolean).join(" "),
        description: usingCms && item ? item.description : label.description,
      }];
    });
  }, [data, usingCms, i18n.language, t]);
  return { services, usingCms, loading, error: error !== null, retry: () => setAttempt(n => n + 1) };
}

export function usePublicOffers() {
  return usePublicCatalogue().services;
}
