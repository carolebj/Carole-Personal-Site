import { useDetail, useProject, type RequestSlug } from "./ProjectDraft";
import { planBrief } from "./offerBriefPlan";
import { isOffer, type Question } from "./offerModel";
import { deliverables, identityPlan } from "./visualIdentityScope";

export function useScope(slug: RequestSlug) {
  const { identity, setIdentity } = useProject();
  const { answers, mode = "guided", adjustments, update } = useDetail(slug);
  const visual = slug === "identite-visuelle" ? identityPlan(answers, mode, identity) : undefined;
  const writing = isOffer(slug) && slug !== "identite-visuelle" && slug !== "conseil-accompagnement-ia"
    ? planBrief(slug, mode === "free", answers, adjustments[mode]) : undefined;
  const scopeKey = writing?.scopeKey ?? "visualScope";
  const scope = visual?.scope ?? adjustments[mode]?.items ?? (mode === "guided" ? writing?.suggestion.items : []) ?? [];
  const scoped = { ...answers, [scopeKey]: scope };
  const put = (field: Question, items: string[]) => {
    if (field.key !== scopeKey) {
      update({ answers: { ...answers, [field.key]: items } });
    } else if (visual) {
      const selected = deliverables.map(([id]) => id).filter(id => items.includes(id));
      setIdentity(old => ({ ...old, scope: { ...old.scope, [visual.scopeMode]: {
        items: selected, signature: visual.manual?.signature ?? visual.signature,
      } } }));
    } else if (writing) {
      update({ adjustments: { ...adjustments, [mode]: {
        items, suggested: adjustments[mode]?.suggested ?? writing.suggestion.items,
      } } });
    }
  };
  return { writing, visual, scoped, put, scopeKey };
}
