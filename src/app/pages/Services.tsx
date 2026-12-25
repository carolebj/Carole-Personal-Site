import { ChristmasOrnament } from "../components/ChristmasOrnament";
import { ServiceState } from "../serviceJourney/ServiceState";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import { useMemo, useState } from "react";
import { Link } from "../routing/LocalizedLink";
import { EditorialAsteriskIcon } from "../components/icons/EditorialAsteriskIcon";
import { PAGE_MAIN_SPACIOUS } from "../components/layout/publicPage";
import { ServiceArt, primaryAction, secondaryAction, useServiceCatalogue } from "./ServiceCatalogue";
import { useSeoOverride } from "../seo/SeoOverrideContext";
import { publicPath } from "../routing/publicPath";
import { offerSlugs } from "../serviceJourney/offerModel";

export default function Services() {
  const { services, loading, error, retry, en, t } = useServiceCatalogue();
  const [preview, setPreview] = useState<string | null>(null);
  const serviceSeoSignature = services.map(service => `${service.slug}:${service.name}`).join("|");
  const structuredData = useMemo(() => ({
    ...(services.length < offerSlugs.length ? {
      description: (en ? "Services by Carole Tonoukouen: " : "Services de Carole Tonoukouen : ") +
        services.map(service => service.name).join(", ") + ".",
    } : {}),
    structuredData: {
      "@type": "ItemList",
      name: en ? "Communication services" : "Services de communication",
      itemListElement: services.map((service, index) => ({
        "@type": "ListItem", position: index + 1,
        item: { "@type": "Service", name: service.name,
          url: "https://www.carolebj.com" + publicPath(`/services/${service.slug}`, en ? "en" : "fr") },
      })),
    },
  }), [serviceSeoSignature, en]);
  useSeoOverride(loading || error ? null : structuredData);
  if (loading || error) return <ServiceState retry={error ? retry : undefined} />;
  const selected = services.find((item) => item.slug === preview)
    ?? services.find((item) => item.featured)
    ?? services[0];
  const hasAdvisory = services.some(item => item.slug === "conseil-accompagnement-ia");

  return (
    <div className={PAGE_MAIN_SPACIOUS}>
      <div className="@container relative mx-auto max-w-[1180px] pt-6 lg:pt-12">
        <ChristmasOrnament className="right-0 -top-10 w-12 lg:right-2 lg:top-12 lg:w-[4.75rem]" />
        <h1 className="text-balance font-serif text-[min(10.8cqw,clamp(3rem,6.4vw,5.5rem))] leading-[1.08] tracking-[-.035em] [overflow-wrap:normal]">
          {en ? "Give your communication" : "Une communication"}{" "}
          <span className="block italic text-text-accent">
            {en ? "a clear direction." : "qui trouve sa direction."}
          </span>
        </h1>
        <p className="mt-6 max-w-[65ch] text-pretty text-base leading-relaxed text-text-secondary sm:mt-8 sm:text-lg">
          {en
            ? hasAdvisory
              ? "I work in French and English on editorial strategy, campaigns, content, visual identity and responsible AI use in communications."
              : "I work in French and English on editorial strategy, campaigns, content and visual identity."
            : hasAdvisory
              ? "Je travaille en français et en anglais sur votre ligne éditoriale, vos campagnes, vos contenus, votre identité visuelle et vos usages responsables de l’IA en communication."
              : "Je travaille en français et en anglais sur votre ligne éditoriale, vos campagnes, vos contenus et votre identité visuelle."}
        </p>

        {selected && (
          <div className="mt-14 grid items-start gap-12 sm:mt-20 md:grid-cols-[minmax(0,45fr)_minmax(0,55fr)] md:gap-[7%] lg:mt-24">
            <nav aria-label={t("services.serviceMap")} className="divide-y divide-current/15">
              {services.map((service) => {
                const active = selected.slug === service.slug;
                return (
                  <Link
                    key={service.slug}
                    data-sound="card" to={`/services/${service.slug}`}
                    onMouseEnter={() => setPreview(service.slug)}
                    onFocus={() => setPreview(service.slug)}
                    className={`group flex min-h-20 items-center justify-between gap-4 py-6 focus-visible:outline-offset-4 lg:py-8 ${active ? "text-text-accent" : "text-text-primary"}`}
                  >
                    <span className={`text-balance font-serif text-[clamp(1.65rem,2.9vw,2.65rem)] leading-[1.14] tracking-[-.03em] [overflow-wrap:normal] ${active ? "italic" : ""}`}>
                      {service.name}
                      {active && <span aria-hidden="true">{"\u2060"}<EditorialAsteriskIcon className="ms-1 inline size-[.67em] align-top" /></span>}
                    </span>
                    <ArrowRightIcon className="size-6 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
                  </Link>
                );
              })}
            </nav>
            <Link data-sound="card" to={`/services/${selected.slug}`} className="block focus-visible:outline-offset-4 md:mt-6 lg:mt-8" aria-label={`${t("services.openService")} · ${selected.name}`}>
              {selected.art && <ServiceArt src={selected.art} />}
              <p className="mt-6 text-balance font-serif text-3xl italic leading-tight text-text-accent lg:mt-8">{selected.name}</p>
              <p className="mt-3 max-w-[56ch] text-pretty leading-relaxed text-text-secondary">{selected.summary}</p>
            </Link>
          </div>
        )}

        <section className="mt-16 flex flex-wrap items-center justify-between gap-8 border-t border-current/15 pt-12 lg:mt-24 lg:pt-16">
          <h2 className="text-balance font-serif text-[min(11cqw,3rem)] leading-tight tracking-tight">{en ? "Where should we start?" : "Par où commencer ?"}</h2>
          <div className="flex items-stretch gap-3 text-center sm:gap-4 @max-[30rem]:[&>a]:px-3 @max-[30rem]:[&>a]:text-sm">
            {services.length > 0 && (
              <Link className={primaryAction} data-sound="primary" to="/services/orientation">
                <span className="@max-[21rem]:hidden">{t("nav.findService")}</span>
                <span className="@[21rem]:hidden">{en ? "Find a service" : "M’orienter"}</span>
                <ArrowRightIcon className="size-5 shrink-0 @max-[30rem]:hidden" />
              </Link>
            )}
            <Link className={secondaryAction} to="/services/orientation/devis">
              {en ? "Request a quote" : "Demander un devis"}
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
