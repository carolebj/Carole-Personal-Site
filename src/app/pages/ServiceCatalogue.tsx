import { MediaImage } from "../components/MediaImage";
import { useTranslation } from "react-i18next";
import { toServiceViewModel } from "../../cms/adapters";
import { useCmsCollection } from "../../cms/cmsContent";
import type { CmsService } from "../../cms/types";
import { serviceFolio } from "./serviceFolios";

type Offer = Pick<ReturnType<typeof toServiceViewModel>,
  "slug" | "title" | "accent" | "description" | "detailIntro" | "bullets"
> & { featured?: boolean; whatIsIncluded?: string[] };

const empty: CmsService[] = [];
const illustrations = import.meta.glob<string>("../../assets/folio-*.webp", {
  eager: true, import: "default",
});

export function useServiceCatalogue() {
  const { t, i18n } = useTranslation();
  const { data, usingCms, loading } = useCmsCollection<CmsService>("service", empty);
  const locale = i18n.language;
  const offers: Offer[] = usingCms
    ? data.map((entry) => toServiceViewModel(entry, locale))
    : t("services.items", { returnObjects: true }) as Offer[];

  const services = offers.map((item) => {
    const note = serviceFolio(item.slug, locale);
    // Local copy is a proposal until approved for the shared dashboard.
    // Keep published fields authoritative, including deliberately empty lists.
    const localNote = usingCms ? undefined : note;
    const included = item.whatIsIncluded?.length ? item.whatIsIncluded : item.bullets;
    return {
      ...item,
      accent: locale.startsWith("fr") && note ? item.accent.toLocaleLowerCase("fr") : item.accent,
      summary: localNote?.benefit ?? item.description,
      introduction: localNote?.benefit ?? item.detailIntro,
      outcomes: localNote?.outcomes ?? included.map((body) => ["", body]),
      note,
      art: note && illustrations[`../../assets/folio-${note.image}.webp`],
    };
  });
  return { services, loading, en: locale.startsWith("en"), t };
}

export function ServiceArt({ src }: { src: string }) {
  return (
    <MediaImage
      src={src}
      alt=""
      width={1200}
      height={800}
      className="aspect-[3/2] w-full object-cover"
    />
  );
}

const button = "inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-6 py-3 font-medium transition-colors";
export const primaryAction = button + " bg-[#702040] text-white hover:bg-[#50132e] dark:bg-[#f4d6e1] dark:text-[#50132e] dark:hover:bg-white";
export const secondaryAction = button + " border border-current/40 text-text-accent hover:bg-surface-accent-muted";
