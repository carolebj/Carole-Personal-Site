import { ServiceState } from "../serviceJourney/ServiceState";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { Link } from "react-router";
import { EditorialAsteriskIcon } from "../components/icons/EditorialAsteriskIcon";
import { PAGE_MAIN } from "../components/layout/publicPage";
import { ServiceArt, primaryAction, secondaryAction, useServiceCatalogue } from "./ServiceCatalogue";

export default function Services() {
  const { services, loading, error, retry, en, t } = useServiceCatalogue();
  const [preview, setPreview] = useState<string | null>(null);
  if (loading || error) return <ServiceState retry={error ? retry : undefined} />;
  const selected = services.find((item) => item.slug === preview)
    ?? services.find((item) => item.featured)
    ?? services[0];

  return (
    <div className={PAGE_MAIN}>
      <div className="mx-auto max-w-[1180px]">
        <h1 className="text-balance font-serif text-[clamp(2.7rem,6.4vw,5.5rem)] leading-[.98] tracking-[-.035em]">
          {en ? "Give your communication" : "Une communication"}{" "}
          <span className="italic text-text-accent sm:block">
            {en ? "a clear direction." : "qui trouve sa direction."}
          </span>
        </h1>
        <p className="mt-5 max-w-[48rem] text-pretty text-base leading-relaxed text-text-secondary sm:text-lg">
          {en
            ? "I work with your team in French and English on editorial strategy, campaigns, content and visual identity."
            : "Je travaille avec vos équipes en français et en anglais, de la ligne éditoriale à la gestion de vos campagnes, en passant par les contenus et l’identité visuelle."}
        </p>

        <div className="mt-10 md:mt-14">
          {selected && (
            <div className="grid gap-8 md:grid-cols-[minmax(0,43fr)_minmax(0,57fr)] md:gap-[5%]">
              <nav aria-label={t("services.serviceMap")} className="grid auto-rows-fr content-stretch">
                {services.map((service) => {
                  const active = selected.slug === service.slug;
                  return (
                    <Link
                      key={service.slug}
                      data-sound="card" to={`/services/${service.slug}`}
                      onMouseEnter={() => setPreview(service.slug)}
                      onFocus={() => setPreview(service.slug)}
                      className={`group flex min-h-16 items-center justify-between gap-3 border-b border-current/25 py-4 last:border-0 focus-visible:outline-offset-4 md:py-3 ${active ? "text-text-accent" : "text-text-primary"}`}
                    >
                      <span className={`font-serif text-[clamp(1.56rem,2.9vw,2.65rem)] leading-[1.05] tracking-[-.03em] ${active ? "italic" : ""}`}>
                        {service.name}
                        {active && <EditorialAsteriskIcon className="ms-1 inline size-[.67em] align-top" />}
                      </span>
                      <ArrowRightIcon className="size-6 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
                    </Link>
                  );
                })}
              </nav>
              <Link data-sound="card" to={`/services/${selected.slug}`} className="block" aria-label={`${t("services.openService")} · ${selected.name}`}>
                {selected.art && <ServiceArt src={selected.art} />}
                <p className="mt-4 font-serif text-2xl italic leading-none text-text-accent">{selected.name}</p>
                <p className="mt-1 min-h-[4.5rem] text-[15px] leading-6 text-text-secondary">{selected.summary}</p>
              </Link>
            </div>
          )}
        </div>

        <section className="mt-12 flex flex-wrap items-center justify-between gap-5 border-t border-current/25 pt-6">
          <h2 className="max-w-md text-balance font-serif text-4xl">{en ? "Where should we start?" : "Par où commencer ?"}</h2>
          <div className="flex flex-wrap gap-3">
            {services.length > 0 && (
              <Link className={primaryAction} data-sound="primary" to="/services/orientation">
                {t("nav.findService")} <ArrowRightIcon className="size-5" />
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
