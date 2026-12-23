import { Link } from "../routing/LocalizedLink";
import { useLang } from "../i18n/LanguageContext";
import { primaryAction } from "../pages/ServiceCatalogue";
import { aiDiagnosticPlan, aiModalityChoices, type AiRecommendation } from "./aiAdvisoryDiagnostic";
import { BriefFrame } from "./BriefFrame";
import { OfferQuestion } from "./OfferQuestion";
import { describeAnswer, type Choice, type Question } from "./offerModel";
import { useDetail } from "./ProjectDraft";

const decision = (recommendation: AiRecommendation): Question | null => {
  if (recommendation.kind === "incomplete") return null;
  const options: Choice[] = recommendation.kind === "other"
    ? [["other-service", `Commencer par : ${recommendation.title[0]}`, `Start with: ${recommendation.title[1]}`],
      ["discuss", "Étudier aussi un accompagnement IA", "Also discuss AI advisory"], ["decline", "Ne rien retenir pour le moment", "Do not select anything yet"]]
    : recommendation.kind === "none"
      ? [["discuss", "En reparler avec Carole", "Discuss it with Carole"], ["decline", "Ne rien retenir pour le moment", "Do not select anything yet"]]
      : [...aiModalityChoices, ["discuss", "Revoir la proposition avec Carole", "Review the proposal with Carole"], ["decline", "Ne pas retenir cet accompagnement", "Do not include this support"]];
  return {
  key: "aiRecommendationDecision",
  kind: "single",
  label: ["Comment souhaitez-vous poursuivre ?", "How would you like to proceed?"],
  help: ["La recommandation reste un point de départ. Vous pouvez la suivre, demander à la revoir avec moi ou la refuser.", "This recommendation is a starting point. You can accept it, review it with me or decline it."],
    options,
  };
};

export function AiAdvisoryBrief({ step, onStep }: { step: string; onStep: (id: string) => void }) {
  const { lang } = useLang();
  const en = lang === "en";
  const index = en ? 1 : 0;
  const { answers, update } = useDetail("conseil-accompagnement-ia");
  const plan = aiDiagnosticPlan(answers);
  const recommendation = plan.recommendation;
  const decisionField = decision(recommendation);
  const signature = [recommendation.kind, recommendation.modality, recommendation.other].filter(Boolean).join(":");
  const manualDecision = answers.aiRecommendationDecision;
  const suggestedDecision = recommendation.kind === "ai" ? recommendation.modality
    : recommendation.kind === "other" ? "other-service" : undefined;
  const decisionValues = decisionField ? manualDecision ?? (suggestedDecision ? [suggestedDecision] : []) : [];
  const previousSignature = answers.aiRecommendationSignature?.[0];
  const changed = Boolean(manualDecision?.[0] && previousSignature && previousSignature !== signature);
  const sections = plan.sections.map(section => ({
    ...section,
    fields: section.id === "recommendation"
      ? decisionField ? [{ field: decisionField, values: decisionValues, filled: Boolean(decisionValues[0]) }] : []
      : section.fields,
  }));
  const progress = sections.map(section => ({
    id: section.id,
    title: section.title[index],
    required: section.fields.filter(item => !item.field.optional).map(item => item.filled),
  }));
  const active = sections.find(section => section.id === step);
  const answer = (field: Question, values: string[]) => update({ answers: { ...answers, [field.key]: values } });
  const answerDecision = (values: string[]) => decisionField && update({ answers: {
    ...answers, [decisionField.key]: values, aiRecommendationSignature: [signature],
  } });
  const recommendationPair: [string, string] = [
    en ? "Recommendation" : "Recommandation",
    `${recommendation.title[index]} : ${recommendation.reason[index]}`,
  ];
  const briefFields = [
    ...sections.flatMap(section => section.id === "recommendation" ? [] : section.fields
      .filter(item => item.filled)
      .map(({ field, values }) => [field.label[index], describeAnswer(field, values, en)] as [string, string])),
    recommendationPair,
    ...(decisionField && decisionValues[0] ? [[decisionField.label[index], describeAnswer(decisionField, decisionValues, en)] as [string, string]] : []),
  ];

  return <BriefFrame slug="conseil-accompagnement-ia" step={step} onStep={onStep} steps={progress}
    briefKind="diagnostic" briefFields={briefFields}
    summary={edit => sections.map(section => {
      const filled = section.fields.filter(item => item.filled);
      if (!filled.length && section.id !== "recommendation") return null;
      return <section key={section.id} className="border-b border-border-accent pb-3">
        <h3 className="font-serif text-2xl">{section.title[index]}</h3>
        {section.id === "recommendation" && <>
          <p className="mt-2 font-medium text-text-accent">{recommendation.title[index]}</p>
          <p className="mt-1 text-pretty text-text-secondary">{recommendation.reason[index]}</p>
        </>}
        {filled.length > 0 && <dl className="mt-2 space-y-3">
          {filled.map(({ field, values }) => <div key={field.key}>
            <dt className="font-medium">{field.label[index]}</dt>
            <dd className="whitespace-pre-wrap break-words text-text-secondary">{describeAnswer(field, values, en)}</dd>
          </div>)}
        </dl>}
        <button className="min-h-11 text-text-accent underline" onClick={() => edit(section.id)}>
          {en ? "Edit this step" : "Modifier cette étape"}
        </button>
      </section>;
    })}>
    {step === "recommendation" && <div className="space-y-4">
      <div className="rounded-2xl bg-surface-accent-muted p-5" aria-live="polite">
        <p className="text-sm font-medium text-text-accent">{en ? "Based on your answers" : "D’après vos réponses"}</p>
        <h3 className="mt-2 font-serif text-3xl">{recommendation.title[index]}</h3>
        <p className="mt-2 text-pretty leading-relaxed">{recommendation.reason[index]}</p>
        {recommendation.other && <Link className={`${primaryAction} mt-4`} to={`/services/${recommendation.other}`}>
          {en ? "View this service" : "Voir cette prestation"}
        </Link>}
      </div>
      {changed && <p role="status" className="text-sm text-text-accent">
        {en ? "My recommendation changed. I kept your previous choice so you can review it."
          : "Ma recommandation a changé. J’ai conservé votre choix précédent pour que vous puissiez le revoir."}
      </p>}
      {decisionField && <OfferQuestion field={decisionField} values={decisionValues} en={en} onChange={answerDecision} />}
    </div>}
    {step !== "recommendation" && active?.fields.map(({ field, values }) =>
      <OfferQuestion key={field.key} field={field} values={values} en={en} onChange={items => answer(field, items)} />)}
  </BriefFrame>;
}
