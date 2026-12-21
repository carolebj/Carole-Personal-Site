export const deliverables = [
  ["mark", "Logo et variantes", "Logo and variants"],
  ["palette", "Palette et typographies", "Colours and typefaces"],
  ["guide", "Guide d’usage", "Brand guidelines"],
  ["templates", "Déclinaisons sur vos supports", "Adaptations for your materials"],
] as const;
export type Deliverable = typeof deliverables[number][0];
export type Direction = "identity" | "refresh" | "adapt" | "clarify";
type Signals = { goals: number[]; assets: number[]; usage: number[]; keep: number[]; clarification?: number };

export function recommendIdentity({ goals, assets, usage, keep, clarification }: Signals): { direction: Direction; items: Deliverable[] } {
  const logo = assets.includes(0);
  const system = logo || assets.includes(1);
  const blankSlate = assets.includes(3);
  const onlyGoal = (i: number) => goals.length === 1 && goals[0] === i;
  const wantsToKeepLogo = keep.includes(0);
  if (system && (clarification === 0 || (onlyGoal(3) && usage.some(i => i >= 0 && i < 5)))) {
    return { direction: "adapt", items: ["templates"] };
  }
  if (!wantsToKeepLogo && logo && (clarification === 1 || (clarification === undefined && onlyGoal(2)))) {
    return { direction: "refresh", items: ["mark", "palette", "guide"] };
  }
  if (blankSlate && (clarification === 1 || onlyGoal(0))) {
    return { direction: "identity", items: ["mark", "palette", "guide"] };
  }
  return { direction: "clarify", items: [] };
}

export type ProjectIntent = "create" | "refresh" | "restart";
export type ProjectFocus = "logo" | "identity" | "asset";

export function identityScopeForFocus(focus?: ProjectFocus): Deliverable[] {
  if (focus === "logo") return ["mark"];
  if (focus === "identity") return ["mark", "palette", "guide"];
  if (focus === "asset") return ["templates"];
  return [];
}

export function identityLogoContext(intent?: ProjectIntent, focus?: ProjectFocus) {
  if (intent === "create" && (focus === "logo" || focus === "identity")) return "no-logo";
  if (intent === "refresh" && focus === "logo") return "known-logo";
  return "open";
}

export function identityContextFields(intent: ProjectIntent | undefined, focus: ProjectFocus | undefined, assets: number[]) {
  if (intent === "restart") return ["restartReason", "usage"];
  const knownLogo = identityLogoContext(intent, focus) === "known-logo";
  return ["assets", ...(knownLogo ? ["keepLogoDetails"] : []), "usage", ...(assets.some(i => i < 3) ? ["existing"] : [])];
}

// The brief and the estimate must agree about retained assets and explicit
// overrides. A different intent gets its own reversible selection.
export function identityPlan(
  shared: import("./offerModel").Answers,
  mode: "guided" | "free",
  { picks, intent: projectIntent, focuses: projectFocuses, scope: manualScope }: {
    picks: Record<string, number[]>;
    intent?: ProjectIntent;
    focuses: Partial<Record<ProjectIntent, ProjectFocus>>;
    scope: Partial<Record<string, { items: Deliverable[]; signature: string }>>;
  },
) {
  const selectedGoals = (shared.goal ?? []).map(value =>
    ["launch", "clarify", "refresh", "adapt"].indexOf(value)).filter(index => index >= 0);
  const free = mode === "free";
  const projectFocus = projectIntent && projectFocuses[projectIntent];
  const logoContext = free ? identityLogoContext(projectIntent, projectFocus) : "open";
  const assetField = free ? `assets-${logoContext}` : "assets";
  const selectedAssets = picks[assetField] ?? [];
  const scopeMode = free ? `free/${projectIntent ?? ""}/${projectFocus ?? ""}` : "guided";
  const retained = (picks.existing ?? []).filter(i => selectedAssets.includes(i) && i < 3 && (i !== 0 || logoContext === "open"));
  const signals = { goals: selectedGoals, assets: selectedAssets, usage: picks.usage ?? [], keep: retained };
  const baseRecommendation = recommendIdentity(signals);
  const canClarify = !free && selectedGoals.length > 0 && selectedAssets.includes(0) && baseRecommendation.direction === "clarify";
  const recommendation = recommendIdentity({ ...signals, clarification: canClarify ? picks.clarification?.[0] : undefined });
  const suggested = free ? identityScopeForFocus(projectFocus) : recommendation.items;
  const signature = JSON.stringify([free ? null : recommendation.direction, suggested]);
  const manual = manualScope[scopeMode];
  const scope = manual?.items ?? suggested;
  return { free, projectFocus, logoContext, assetField, selectedAssets, scopeMode, retained,
    canClarify, recommendation, signature, manual, scope };
}
