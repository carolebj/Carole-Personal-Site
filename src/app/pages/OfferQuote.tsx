import { lazy, Suspense, useState } from "react";
import { useParams } from "react-router";
import NotFoundPage from "../components/NotFoundPage";
import { PAGE_MAIN } from "../components/layout/publicPage";
import { useLang } from "../i18n/LanguageContext";
import { normalizeSlug, SERVICE_SLUG_ALIASES } from "../routing/resolveBySlug";
import { usePublicCatalogue } from "../usePublicOffers";
import { BriefFrame } from "../serviceJourney/BriefFrame";
import { OfferQuestion } from "../serviceJourney/OfferQuestion";
import { useScope } from "../serviceJourney/useScope";
import { describeAnswer, isOffer, type WritingSlug } from "../serviceJourney/offerModel";
import { useDetail, type RequestSlug } from "../serviceJourney/ProjectDraft";

const IdentityBrief = lazy(() => import("../serviceJourney/IdentityBrief"));

export default function OfferQuote() {
  const { slug } = useParams();
  const { services, loading } = usePublicCatalogue();
  const key = normalizeSlug(slug, SERVICE_SLUG_ALIASES);
  const busy = <div className={PAGE_MAIN} aria-busy="true" />;
  if (loading) return busy;
  const service = services.find(entry => entry.slug === key);
  if (!service && key !== "orientation") {
    return <NotFoundPage />;
  }
  return <Suspense fallback={busy}>
    <Request key={key} slug={service?.slug ?? "orientation"} />
  </Suspense>;
}

function Request({ slug }: { slug: RequestSlug }) {
  const detail = useDetail(slug);
  const [step, onStep] = useState<string>("request");
  const frame = { step, onStep, slug };
  if (!isOffer(slug) || !detail.included) return <BriefFrame {...frame} />;
  if (slug === "identite-visuelle") return <IdentityBrief step={step} onStep={onStep} />;
  return <ServiceBrief step={step} onStep={onStep} slug={slug} />;
}

function ServiceBrief({ slug, step, onStep }: { slug: WritingSlug; step: string; onStep: (id: string) => void }) {
  const { lang } = useLang();
  const en = lang === "en";
  const index = en ? 1 : 0;
  const { mode = "guided", adjustments: corrections, update } = useDetail(slug);
  const manual = corrections[mode];
  const { writing: plan, put } = useScope(slug);
  if (!plan) return null;
  const progress = plan.sections.map(s => ({
    id: s.id, title: s.title[index],
    retained: s.id === "scope" ? s.fields.find(f => f.field.key === plan.scopeKey)?.values.length : undefined,
    required: s.fields.filter(f => !f.field.optional).map(f => f.filled),
  }));
  const section = plan.sections.find(s => s.id === step);

  return <BriefFrame slug={slug} step={step} onStep={onStep} steps={progress}
    briefFields={plan.sections.flatMap(s => s.fields.filter(f => f.filled)
      .map(({ field, values }) => [field.label[index], describeAnswer(field, values, en)] as [string, string]))}
    summary={edit => plan.sections.map(s => {
      const filled = s.fields.filter(f => f.filled);
      if (!filled.length && s.id !== "scope") return null;
      return <section key={s.id} className="border-b border-border-accent pb-3">
        <h2 className="font-serif text-2xl">{s.id === "scope" ? en ? "Your choices" : "Vos choix" : s.title[index]}</h2>
        {!filled.length && <p>{en ? "To discuss together" : "À préciser ensemble"}</p>}
        <dl className="mt-2 space-y-3">
          {filled.map(({ field, values }) => <div key={field.key}>
            <dt className="font-medium">{field.label[index]}</dt>
            <dd className="whitespace-pre-wrap break-words text-text-secondary">{describeAnswer(field, values, en)}</dd>
          </div>)}
        </dl>
        <button className="min-h-11 text-text-accent underline" onClick={() => edit(s.id)}>
          {en ? "Edit this step" : "Modifier cette étape"}
        </button>
      </section>;
    })}>
    {step === "scope" && <>
      <p className="rounded-xl bg-surface-accent-muted p-4 leading-relaxed">{plan.suggestion.why[index]}</p>
      {plan.changed && <p role="status" className="text-sm text-text-accent">
        {en ? "My suggestion has changed. I’ve kept your choices." : "Ma proposition a changé. J’ai conservé vos choix."}
      </p>}
    </>}
    {section?.fields.map(({ field, values }) =>
      <OfferQuestion key={field.key} field={field} values={values} en={en} onChange={items => put(field, items)} />)}
    {step === "scope" && manual && <button type="button" className="min-h-11 text-sm text-text-accent underline"
      onClick={() => update({ adjustments: { ...corrections, [mode]: undefined } })}>
      {en ? "Restore the suggestion" : "Reprendre la proposition"}
    </button>}
  </BriefFrame>;
}
