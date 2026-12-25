import { ArrowLeftIcon, ArrowUpRightIcon } from "@heroicons/react/24/outline";
import { ChristmasTrim } from "../components/ChristmasTrim";
import { useMemo, useState } from "react";
import { ServiceState } from "../serviceJourney/ServiceState";
import { Link, SiteLink } from "../routing/LocalizedLink";
import { useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { WorkCards } from "../components/WorkCards";
import { PAGE_MAIN } from "../components/layout/publicPage";
import { NotFoundView, useNotFoundSeo } from "../components/NotFoundPage";
import { supportsLanguage } from "../../cms/publishedDocuments";
import { useCvSections } from "../../cms/useCvSections";
import { useWork } from "../useWork";
import { WORK_PATH } from "../portfolioWork";
import { resolveBySlug } from "../routing/resolveBySlug";
import { useSeoOverride } from "../seo/SeoOverrideContext";

const titleClass = "font-serif text-[clamp(2.5rem,6vw,4.5rem)] leading-[1.04] text-text-primary";
const headingClass = "font-serif text-2xl leading-tight text-text-primary sm:text-3xl";
const workPage = `${PAGE_MAIN} [--focus-ring:var(--text-accent)]`;

export function WorkIndex() {
  const { t } = useTranslation();
  const { projects, loading } = useWork();
  const title = t("nav.work");
  const description = t("work.intro");
  const [first, ...rest] = title.split(" ");
  const meta = useMemo(() => ({ title: `${title} | Carole Tonoukouen`, description }), [title, description]);
  useSeoOverride(meta);

  return (
    <div className={workPage}>
      <div className="mx-auto max-w-[1120px]">
        <header className="relative mb-8 sm:mb-12">
          <ChristmasTrim motif="snowman" className="bottom-full right-0 mb-0.5 w-[4.75rem] md:w-20 lg:bottom-0 lg:w-44" />
          <h1 className={titleClass}>{first} <em className="text-text-accent">{rest.join(" ")}</em></h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-text-secondary">{description}</p>
        </header>
        {!loading && <WorkCards projects={projects} gallery />}
      </div>
    </div>
  );
}

export function WorkDetail() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const [attempt, setAttempt] = useState(0);
  const { projects, loading, error } = useWork(attempt);
  const { results } = useCvSections(i18n.language.startsWith("en") ? "en" : "fr");
  const project = resolveBySlug(projects, slug);
  const copy = project?.copy;
  const notFoundSeo = useNotFoundSeo();
  const title = copy?.title;
  const discipline = copy?.discipline;
  const summary = copy?.summary;
  const bilingual = supportsLanguage(project, i18n.language.startsWith('en') ? 'fr' : 'en');
  const meta = useMemo(
    () => title ? {
      title: [title, discipline, "Carole Tonoukouen"].filter(Boolean).join(" | "),
      description: summary, bilingual,
      structuredData: { "@type": "CreativeWork", name: title, description: summary },
    } : notFoundSeo,
    [title, discipline, summary, notFoundSeo, bilingual],
  );
  useSeoOverride(loading || error ? null : meta);

  if (loading || error) return <ServiceState retry={error ? () => setAttempt(n => n + 1) : undefined} />;
  if (!project || !copy) return <NotFoundView />;

  const campaign = results.find(result => result.workSlug === project.slug);

  return (
    <div className={workPage}>
      <article className="mx-auto max-w-[1024px]">
        <Link to={WORK_PATH} className="inline-flex min-h-11 items-center gap-2 rounded-sm font-semibold text-text-accent underline-offset-4 hover:underline">
          <ArrowLeftIcon className="size-4 shrink-0" aria-hidden="true" />
          {t("work.back")}
        </Link>
        <header className="mt-4 rounded-2xl border border-border-accent-muted bg-surface-panel px-6 py-8 sm:px-10 sm:py-11">
          <p className="mb-3 text-sm font-semibold text-text-accent">{copy.discipline}</p>
          <h1 className={titleClass}>{copy.title}</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-text-secondary">{copy.summary}</p>
          {campaign && (
            <dl className="mt-7 grid gap-5 border-t border-border-subtle pt-6 sm:grid-cols-3">
              {campaign.metrics.map(([value, label]) => (
                <div key={label} className="flex flex-col-reverse justify-end gap-1">
                  <dt className="text-sm text-text-secondary">{label}</dt>
                  <dd className="font-serif text-4xl text-text-accent sm:text-5xl">{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </header>

        <div className="mt-9 grid gap-8 md:grid-cols-[minmax(0,2.25fr)_minmax(0,1fr)] md:gap-12">
          <div className="space-y-7">
            <section>
              <h2 className={headingClass}>{t("work.context")}</h2>
              <p className="mt-2 leading-7 text-text-secondary">{copy.context}</p>
            </section>
            <section>
              <h2 className={headingClass}>{t("work.contribution")}</h2>
              <p className="mt-2 leading-7 text-text-secondary">{copy.contribution}</p>
            </section>
            {copy.phases?.map(phase => (
              <section key={phase.title} className="border-t border-border-subtle pt-7">
                <h2 className={headingClass}>{phase.title}</h2>
                {phase.paragraphs.map(paragraph => (
                  <p key={paragraph} className="mt-3 leading-7 text-text-secondary">{paragraph}</p>
                ))}
              </section>
            ))}
            {!!copy.actions?.length && (
              <section>
                <h2 className={headingClass}>{t("work.actions")}</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 leading-7 text-text-secondary marker:text-text-accent">
                  {copy.actions.map((action) => <li key={action}>{action}</li>)}
                </ul>
              </section>
            )}
          </div>
          {/^https?:\/\//i.test(project.source) && <aside className="self-start rounded-2xl border border-border-subtle bg-surface-panel p-5">
            <h2 className="font-serif text-xl text-text-primary">{t("work.reference")}</h2>
            <SiteLink href={project.source} className="mt-2 inline-flex min-h-11 items-center gap-2 rounded-sm font-semibold text-text-accent underline-offset-4 hover:underline">
              {copy.sourceLabel || t("work.reference")}
              <ArrowUpRightIcon className="size-4 shrink-0" aria-hidden="true" />
            </SiteLink>
          </aside>}
        </div>
      </article>
    </div>
  );
}
