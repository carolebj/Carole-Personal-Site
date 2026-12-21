import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useCmsCollection } from "../cms/cmsContent";
import { toServiceViewModel } from "../cms/adapters";
import type { CmsService } from "../cms/types";

const emptyServices: CmsService[] = [];
const offers = [
  ["strategie-editoriale", "editorial-strategy"],
  ["communication-digitale", "digital-communication"],
  ["creation-contenus", "content-creation"],
  ["identite-visuelle", "visual-identity"],
] as const;

type Offer = { slug: string; title: string; accent: string; description: string };

// Curate the public entry points independently of the full service catalogue.
export function usePublicOffers() {
  const { t, i18n } = useTranslation();
  const { data, usingCms } = useCmsCollection<CmsService>("service", emptyServices);
  return useMemo(() => {
    const catalogue: Offer[] = usingCms
      ? data.map(service => toServiceViewModel(service, i18n.language))
      : t("services.items", { returnObjects: true }) as Offer[];
    return offers.flatMap(([fr, en]) => {
      const item = catalogue.find(service => service.slug === fr || service.slug === en);
      if (!item && (usingCms || fr !== "identite-visuelle")) return [];
      if (fr === "communication-digitale" || fr === "identite-visuelle") {
        const copy = t(fr === "communication-digitale" ? "services.visibility" : "services.identity",
          { returnObjects: true }) as Omit<Offer, "slug">;
        return [{ ...copy, slug: item?.slug ?? (i18n.language.startsWith("en") ? en : fr) }];
      }
      return item ? [item] : [];
    });
  }, [data, usingCms, i18n.language, t]);
}
