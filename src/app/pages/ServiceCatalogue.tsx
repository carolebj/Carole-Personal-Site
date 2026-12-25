import { MediaImage } from "../components/MediaImage";
import { ChristmasTrim } from "../components/ChristmasTrim";
import { useTranslation } from "react-i18next";
import { usePublicCatalogue } from "../usePublicOffers";
import { serviceFolio } from "./serviceFolios";

const illustrations = import.meta.glob<string>(["../../assets/folio-*.webp", "!../../assets/folio-audit.webp"], {
  eager: true, import: "default",
});

export function useServiceCatalogue() {
  const { t, i18n } = useTranslation();
  const { services: offers, usingCms, loading, error, retry } = usePublicCatalogue();
  const locale = i18n.language;
  const services = offers.map(item => {
    const note = serviceFolio(item.slug, locale);
    const fromDocument = usingCms || item.slug === "conseil-accompagnement-ia";
    // A published empty list is intentional. Offline copy is for local data only.
    return {
      ...item,
      summary: fromDocument ? item.description : note.benefit,
      introduction: fromDocument ? item.detailIntro : note.benefit,
      deliveries: fromDocument ? item.whatIsIncluded ?? item.bullets ?? [] : note.deliveries,
      note,
      art: illustrations[`../../assets/folio-${note.image}.webp`],
    };
  });
  return { services, loading, error, retry, en: locale.startsWith("en"), t };
}

export function ServiceArt({ src }: { src: string }) {
  return (
    <div className="relative">
      <MediaImage
        src={src}
        alt=""
        width={1200}
        height={800}
        className="aspect-[3/2] w-full object-cover"
      />
      <ChristmasTrim motif="ribbon" className="right-0 top-0 w-[22%] max-w-36" />
    </div>
  );
}

const button = "inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-6 py-3 font-medium transition-colors";
export const primaryAction = button + " bg-[#702040] text-white hover:bg-[#50132e] dark:bg-[#f4d6e1] dark:text-[#50132e] dark:hover:bg-white";
export const secondaryAction = button + " border border-current/40 text-text-accent hover:bg-surface-accent-muted";
