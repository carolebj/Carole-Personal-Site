import { ServiceState } from "../serviceJourney/ServiceState";
import { ArrowLeftIcon, ArrowRightIcon, EnvelopeIcon } from "@heroicons/react/24/outline";
import { useMemo } from "react";
import { Link, useParams } from "react-router";
import { NotFoundView, useNotFoundSeo } from "../components/NotFoundPage";
import { ServiceExamples } from "./ServiceExamples";
import { PAGE_MAIN } from "../components/layout/publicPage";
import { resolveBySlug, SERVICE_SLUG_ALIASES } from "../routing/resolveBySlug";
import { useSeoOverride } from "../seo/SeoOverrideContext";
import { ServiceArt, primaryAction, secondaryAction, useServiceCatalogue } from "./ServiceCatalogue";

export default function ServiceDetail() {
  const { slug } = useParams();
  const { services, loading, error, retry, en, t } = useServiceCatalogue();
  const service = resolveBySlug(services, slug, SERVICE_SLUG_ALIASES);
  const notFoundSeo = useNotFoundSeo();
  const title = service && `${service.name} | Carole Tonoukouen`;
  const description = service?.introduction;
  const seo = useMemo(() => title ? { title, description } : notFoundSeo, [title, description, notFoundSeo]);
  const pendingSeo = useMemo(() => ({ title: "Services | Carole Tonoukouen" }), []);
  useSeoOverride(loading || error ? pendingSeo : seo);

  if (loading || error) return <ServiceState retry={error ? retry : undefined} />;
  if (!service) return <NotFoundView />;

  const { note, art, deliveries } = service;
  const next = services.length > 1 && services[(services.indexOf(service) + 1) % services.length];
  const quote = (
    <Link className={primaryAction} data-sound="primary" to={`/services/${service.slug}/devis`}>
      {en ? "Request a quote" : "Demander un devis"} <ArrowRightIcon className="size-5" />
    </Link>
  );

  return (
    <div className={PAGE_MAIN}>
      <div className="mx-auto max-w-[1180px]">
        <Link to="/services" className="inline-flex min-h-11 items-center gap-2 text-sm text-text-secondary hover:text-text-accent">
          <ArrowLeftIcon className="size-5" /> {en ? "All services" : "Tous les services"}
        </Link>
        <header className={`mt-6 grid items-center gap-7 lg:gap-12 ${art ? "md:grid-cols-[minmax(0,43fr)_minmax(0,57fr)]" : ""}`}>
          <div>
            <h1 className={`text-balance font-serif not-italic leading-[1.02] tracking-[-.04em] text-text-primary [overflow-wrap:anywhere] ${
              service.title.length > 10 || service.accent.length > 9
                ? "text-[clamp(2.5rem,9.2vw,4rem)] md:text-[clamp(2.25rem,4.5vw,4.25rem)]"
                : "text-[clamp(3.3rem,13vw,6rem)] md:text-[clamp(3.2rem,6.6vw,6.25rem)]"
            }`}>
              {service.name}
            </h1>
            <p className="mt-6 max-w-[32rem] text-pretty text-base leading-relaxed text-text-secondary lg:text-lg">
              {description}
            </p>
            <div className="mt-6">{quote}</div>
          </div>
          {art && <ServiceArt src={art} />}
        </header>

        <section className="mt-14 grid items-start gap-8 border-t border-current/25 pt-10 md:grid-cols-2">
          {[
            { title: en ? "How I work" : "Ce que je fais", items: note.actions },
            { title: en ? "What you’ll receive" : "Vos livrables", items: deliveries, highlight: true },
          ].map(({ title, items, highlight }) => items.length > 0 && (
            <div key={title} className={highlight ? "rounded-3xl bg-surface-accent-muted p-6 lg:p-8" : "py-6 lg:py-8"}>
              <h2 className="text-balance font-serif text-4xl leading-none tracking-tight lg:text-5xl">{title}</h2>
              <ul className="mt-5 divide-y divide-current/20">
                {items.map(item => <li key={item} className="py-4 leading-relaxed text-text-secondary last:pb-0">{item}</li>)}
              </ul>
            </div>
          ))}
        </section>

        <ServiceExamples key={service.slug} note={note} en={en} />
        <section className="mt-14 rounded-3xl bg-surface-accent-muted p-7 md:flex md:items-center md:justify-between md:gap-8 md:p-10">
          <div>
            <h2 className="font-serif text-4xl">{en ? "Tell me about your project" : "Quel est votre projet ?"}</h2>
            <p className="mt-2 max-w-md text-text-secondary">
              {en ? "Tell me what you need and when. You can add more detail if you wish."
                : "Décrivez votre besoin et le délai souhaité. Vous pourrez préciser les détails si vous le souhaitez."}
            </p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 md:mt-0">
            {quote}
            <Link className={secondaryAction} to={`/contact?mode=form&service=${service.slug}`}>
              <EnvelopeIcon className="size-5" />{en ? "Ask a question" : "Poser une question"}
            </Link>
          </div>
        </section>
        {next && <Link to={`/services/${next.slug}`} className="group mt-12 flex items-center justify-between gap-4 border-t border-current/20 py-7 hover:text-text-accent">
          <div><span className="text-sm text-text-secondary">{t("serviceDetail.nextService")}</span>
            <p className="mt-2 font-serif text-3xl italic sm:text-5xl">{next.name}</p>
          </div>
          <ArrowRightIcon className="size-9 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
        </Link>}
      </div>
    </div>
  );
}
