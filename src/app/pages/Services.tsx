import { ArrowRightIcon } from "@heroicons/react/24/outline";
import { useState } from "react";
import { Link } from "react-router";
import { EditorialAsteriskIcon } from "../components/icons/EditorialAsteriskIcon";
import { PAGE_MAIN } from "../components/layout/publicPage";
import { ServiceArt, primaryAction, useServiceCatalogue } from "./ServiceCatalogue";

export default function Services() {
  const { services, loading, en, t } = useServiceCatalogue();
  const [preview, setPreview] = useState<string | null>(null);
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
            ? "Find the right support to clarify your message, create content or take your visual identity in a new direction."
            : "Clarifier votre message, créer des contenus ou donner une nouvelle direction à votre image. Je vous accompagne là où vous en avez besoin."}
        </p>

        <div aria-busy={loading} className="mt-10 md:mt-14">
          {!loading && selected && (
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
                        {service.title} {service.accent}
                        {active && <EditorialAsteriskIcon className="ms-1 inline size-[.67em] align-top" />}
                      </span>
                      <ArrowRightIcon className="size-6 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
                    </Link>
                  );
                })}
              </nav>
              <Link data-sound="card" to={`/services/${selected.slug}`} className="block" aria-label={`${t("services.openService")} · ${selected.title} ${selected.accent}`}>
                {selected.art && <ServiceArt src={selected.art} />}
                <p className="mt-4 font-serif text-2xl italic leading-none text-text-accent">{selected.title} {selected.accent}</p>
                <p className="mt-1 min-h-[4.5rem] text-[15px] leading-6 text-text-secondary">{selected.summary}</p>
              </Link>
            </div>
          )}
        </div>

        <section className="mt-12 flex flex-wrap items-center justify-between gap-5 border-t border-current/25 pt-6">
          <h2 className="font-serif text-4xl">{en ? "Not sure which service fits?" : "Vous hésitez entre deux services ?"}</h2>
          <Link className={primaryAction} data-sound="primary" to="/contact">
            {en ? "Contact me" : "Me contacter"} <ArrowRightIcon className="size-5" />
          </Link>
        </section>
      </div>
    </div>
  );
}
