import { ServiceState } from "../serviceJourney/ServiceState";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import { useMemo } from "react";
import { Link } from "../routing/LocalizedLink";
import { PAGE_MAIN } from "../components/layout/publicPage";
import { useLang } from "../i18n/LanguageContext";
import { useSeoOverride } from "../seo/SeoOverrideContext";
import { OfferQuestion } from "../serviceJourney/OfferQuestion";
import { useProject, useDetail } from "../serviceJourney/ProjectDraft";
import { usePublicCatalogue } from "../usePublicOffers";
import { type Copy, type OfferSlug } from "../serviceJourney/offerModel";
import { challenge, clarification, orient, priority } from "../serviceJourney/orientationRules";
import { startingQuestions } from "../serviceJourney/offerQuestions";
import { primaryAction, secondaryAction } from "./ServiceCatalogue";

const reason: Record<OfferSlug, Copy> = {
  "strategie-editoriale": ["Je vous propose de décider d’abord quoi dire et à qui. Vous aurez une ligne claire avant de lancer la production.", "I suggest deciding what to say and to whom. You’ll have a clear direction before producing content."],
  "communication-digitale": ["Je peux organiser les publications et les relais de votre équipe pour que vos messages arrivent au bon moment.", "I can coordinate your team’s schedule and publishing so your messages reach people at the right time."],
  "creation-contenus": ["Vous avez besoin de supports prêts à diffuser. Je peux transformer vos idées en textes, visuels ou scripts.", "You need pieces ready to publish. I can turn your ideas into copy, visuals or scripts."],
  "identite-visuelle": ["Je vous propose de travailler les repères qui font reconnaître votre marque, du logo aux supports du quotidien.", "I suggest working on what makes your brand recognisable, from the logo to everyday materials."],
  "conseil-accompagnement-ia": ["Je vous propose de clarifier les usages de l’IA qui servent réellement votre communication, puis de poser une méthode et des limites adaptées.", "I suggest identifying the AI uses that genuinely support your communications, then defining a practical method and boundaries."],
};

export default function OfferOrientation() {
  const { lang } = useLang();
  const en = lang === "en";
  const seo = useMemo(() => ({ title: (en ? "Find the right service" : "Trouver mon service") + " | Carole Tonoukouen", robots: "noindex, nofollow" }), [en]);
  const { services, loading, error, retry } = usePublicCatalogue();
  useSeoOverride(loading || error ? null : seo);
  const { project, setProject } = useProject();
  const { goal, need, detail, chosen } = project.orientation;
  const change = (values: Partial<typeof project.orientation>) =>
    setProject(old => ({ ...old, orientation: { ...old.orientation, ...values } }));
  const suggestion = orient(goal, need, detail);
  const service = services.find(s => s.slug === (chosen ?? suggestion))?.slug;
  const unsure = (need === "diagnosis" && detail === "unknown") || Boolean(suggestion || chosen) || !services.length;
  const serviceName = (key: OfferSlug) => services.find(item => item.slug === key)?.name;
  const { answers, update } = useDetail(service ?? "orientation");
  const start = service && startingQuestions[service];
  if (loading || error) return <ServiceState retry={error ? retry : undefined} />;
  return <div className={PAGE_MAIN}>
    <div className="mx-auto max-w-[1120px]">
      <Link to="/services" className="inline-flex min-h-11 items-center text-sm text-text-accent hover:underline">← {en ? "All services" : "Tous les services"}</Link>
      <div className="mt-6 grid items-start gap-7 md:grid-cols-[minmax(0,1fr)_minmax(0,1.8fr)] md:gap-12">
        <aside className="md:sticky md:top-24">
          <h1 className="text-balance font-serif text-[clamp(2.3rem,9.4vw,3.25rem)] leading-none tracking-tight md:text-[clamp(2rem,4.25vw,3.8rem)]">
            {en ? "Where to" : "Par où"} <em className="whitespace-nowrap text-text-accent md:block">{en ? "start?" : "commencer ?"}</em>
          </h1>
          <p className="mt-5 text-pretty leading-relaxed text-text-secondary">
            {en ? "Tell me what you need, or pick a service directly." : "Dites-moi ce dont vous avez besoin ou choisissez directement un service."}
          </p>
          <div className="mt-5 flex flex-col items-start">
            {services.map(({ slug }) => <button key={slug} className="flex min-h-11 items-center gap-2 text-start text-sm hover:underline aria-pressed:font-semibold aria-pressed:text-text-accent"
              aria-pressed={service === slug} onClick={() => change({ chosen: slug })}>
              <ArrowRightIcon className="size-4 shrink-0" />{serviceName(slug)}
            </button>)}
          </div>
        </aside>
        <section className="min-w-0 space-y-6 rounded-3xl border border-border-accent bg-surface-panel p-5 sm:p-8">
          {!chosen && services.length > 0 && <>
            <OfferQuestion field={priority} en={en} values={[goal]} onChange={([id]) => change({ goal: id, detail: "" })} />
            {goal && <OfferQuestion field={challenge} en={en} values={[need]} onChange={([id]) => change({ need: id, detail: "" })} />}
            {need === "diagnosis" && <OfferQuestion field={clarification(goal)} en={en} values={[detail]}
              onChange={([id]) => change({ detail: id })} />}
          </>}
          <div aria-live="polite">
            {service && <div className="space-y-4">
              <div className="rounded-2xl bg-surface-accent-muted p-5">
                <p className="text-sm font-medium text-text-accent">{chosen ? en ? "Your choice" : "Votre choix" : en ? "My recommendation" : "Ma recommandation"}</p>
                <h2 className="mt-2 break-words font-serif text-3xl tracking-tight sm:text-4xl">{serviceName(service)}</h2>
                <p className="mt-2 text-pretty leading-relaxed">{reason[service][en ? 1 : 0]}</p>
                <Link to={`/services/${service}`} className="mt-2 inline-flex min-h-11 items-center text-sm text-text-accent underline">{en ? "See what’s included" : "Voir la prestation"}</Link>
              </div>
              {start && (
                <OfferQuestion field={{ ...start, optional: true }} en={en} values={answers[start.key]}
                  onChange={items => update({ answers: { ...answers, [start.key]: items } })} />
              )}
              <div className="flex flex-wrap gap-3">
                <Link className={primaryAction} to={`/services/${service}/devis`}>
                  {en ? "Request a quote" : "Demander un devis"} <ArrowRightIcon className="size-5" />
                </Link>
              </div>
              {chosen && <button className="min-h-11 text-sm text-text-accent underline" onClick={() => change({ chosen: undefined })}>
                {en ? "Help me choose" : "Aidez-moi à choisir"}
              </button>}
            </div>}
            {!service && unsure && <div className="space-y-4">
              <p>{en ? "Let’s work it out together. Describe your situation without choosing a service." : "Précisons le besoin ensemble. Décrivez-moi votre situation sans choisir de service."}</p>
              <Link className={primaryAction} to="/services/orientation/devis">{en ? "Request a quote" : "Demander un devis"}</Link>
            </div>}
          </div>
        </section>
      </div>
    </div>
  </div>;
}
