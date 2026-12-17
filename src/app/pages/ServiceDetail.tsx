import { ArrowLeftIcon, ArrowRightIcon, EnvelopeIcon } from "@heroicons/react/24/outline";
import { useMemo } from "react";
import { Link, useParams } from "react-router";
import { NotFoundView, useNotFoundSeo } from "../components/NotFoundPage";
import { ServiceExamples } from "./ServiceExamples";
import { PAGE_MAIN } from "../components/layout/publicPage";
import { normalizeSlug, resolveBySlug, SERVICE_SLUG_ALIASES } from "../routing/resolveBySlug";
import { useSeoOverride } from "../seo/SeoOverrideContext";
import { ServiceArt, primaryAction, secondaryAction, useServiceCatalogue } from "./ServiceCatalogue";

export default function ServiceDetail() {
  const { slug } = useParams();
  const { services, loading, en, t } = useServiceCatalogue();
  const service = resolveBySlug(services, slug, SERVICE_SLUG_ALIASES);
  const notFoundSeo = useNotFoundSeo();
  const title = service && `${service.title} ${service.accent} | Carole Tonoukouen`;
  const description = service?.introduction;
  const seo = useMemo(() => title ? { title, description } : notFoundSeo, [title, description, notFoundSeo]);
  useSeoOverride(loading ? null : seo);

  if (loading) return <div className={PAGE_MAIN} aria-busy="true" />;
  if (!service) return <NotFoundView />;

  const { note, art, outcomes } = service;
  const next = services.length > 1 && services[(services.indexOf(service) + 1) % services.length];
  const briefSlug = normalizeSlug(service.slug, SERVICE_SLUG_ALIASES);

  return (
    <div className={PAGE_MAIN}>
      <div className="mx-auto max-w-[1180px]">
        <Link to="/services" className="inline-flex min-h-11 items-center gap-2 text-sm text-text-secondary hover:text-text-accent">
          <ArrowLeftIcon className="size-5" /> {en ? "All services" : "Tous les services"}
        </Link>
        <header className={`mt-6 grid items-center gap-7 lg:gap-12 ${art ? "md:grid-cols-[minmax(0,43fr)_minmax(0,57fr)]" : ""}`}>
          <div>
            <h1 className={`font-serif leading-[.96] tracking-[-.04em] [overflow-wrap:anywhere] ${
              service.title.length > 10 || service.accent.length > 9
                ? "text-[clamp(2.5rem,9.2vw,4rem)] md:text-[clamp(2.25rem,4.5vw,4.25rem)]"
                : "text-[clamp(3.3rem,13vw,6rem)] md:text-[clamp(3.2rem,6.6vw,6.25rem)]"
            }`}>
              {service.title} <span className="block italic text-text-accent">{service.accent}</span>
            </h1>
            <p className="mt-6 max-w-[32rem] text-pretty text-base leading-relaxed text-text-secondary lg:text-lg">
              {description}
            </p>

          </div>
          {art && <ServiceArt src={art} />}
        </header>

        {outcomes.length > 0 && (
          <section className="mt-12 grid gap-5 border-t border-current/40 pt-8 sm:mt-16 md:grid-cols-[29%_1fr] md:gap-12">
            <h2 className="text-balance font-serif text-4xl leading-none tracking-tight lg:text-5xl">
              {en ? "What’s included" : "Ce que comprend la prestation"}
            </h2>
            <ul>
              {outcomes.map(([label, body]) => (
                <li key={label || body} className="grid gap-1 border-b border-current/25 py-5 first:pt-0 last:border-0 lg:grid-cols-[10rem_1fr] lg:gap-6">
                  {label && <strong className="font-medium text-text-accent">{label}</strong>}
                  <span className={`text-text-secondary ${label ? "" : "col-span-full"}`}>{body}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {note && <ServiceExamples key={service.slug} note={note} en={en} />}
        <section className="mt-14 rounded-3xl bg-surface-accent-muted p-7 md:flex md:items-center md:justify-between md:gap-8 md:p-10">
          <div>
            <h2 className="font-serif text-4xl">{en ? "Tell me about your project" : "Quel est votre projet ?"}</h2>
            <p className="mt-2 max-w-md text-text-secondary">{note
              ? en ? "Use the brief to outline your needs, or email me with a question." : "Le brief vous guide pour préciser vos besoins. Une question avant de commencer ? Écrivez-moi."
              : en ? "Tell me what you need and when." : "Précisez votre besoin et le délai envisagé."}</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 md:mt-0">
            {note && <Link className={primaryAction} data-sound="primary" to={`/services/${briefSlug}/brief-client`}>
              {en ? "Fill out the brief" : "Remplir le brief"} <ArrowRightIcon className="size-5" />
            </Link>}
            <Link className={note ? secondaryAction : primaryAction} to="/contact">
              <EnvelopeIcon className="size-5" />{en ? "Contact me" : "Me contacter"}
            </Link>
          </div>
        </section>
        {next && <Link to={`/services/${next.slug}`} className="group mt-12 flex items-center justify-between gap-4 border-t border-current/20 py-7 hover:text-text-accent">
          <div><span className="text-sm text-text-secondary">{t("serviceDetail.nextService")}</span>
            <p className="mt-2 font-serif text-3xl italic sm:text-5xl">{next.title} {next.accent}</p>
          </div>
          <ArrowRightIcon className="size-9 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
        </Link>}
      </div>
    </div>
  );
}
