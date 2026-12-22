// Public labels and stable route keys are distinct from the stored service IDs.
// "audit-advice" remains a historical contract, never an alias for another service.
export const offers = {
  "strategie-editoriale": { id: "editorial-strategy" },
  "communication-digitale": { id: "digital-communication" },
  "creation-contenus": { id: "content-creation" },
  "identite-visuelle": { id: "visual-identity" },
  "conseil-accompagnement-ia": { id: "ai-advisory" },
} as const;

export type OfferSlug = keyof typeof offers;
export type WritingSlug = Exclude<OfferSlug, "identite-visuelle" | "conseil-accompagnement-ia">;
export type AiAdvisorySlug = Extract<OfferSlug, "conseil-accompagnement-ia">;
export const offerSlugs = Object.keys(offers) as OfferSlug[];
export function isOffer(slug: unknown): slug is OfferSlug {
  return typeof slug === "string" && Object.prototype.hasOwnProperty.call(offers, slug);
}

export type Copy = readonly [fr: string, en: string];
export type Choice = readonly [id: string, fr: string, en: string];
export type Question = {
  key: string;
  label: Copy;
  help: Copy;
  optional?: boolean;
} & (
  | { kind: "single" | "multi"; options: readonly Choice[]; limit?: number }
  | { kind: "line" | "text"; example: Copy }
);
export type Answers = Partial<Record<string, string[]>>;

export function selectChoice(field: Question, values: string[], id: string) {
  if (!("options" in field) || !field.options.some(o => o[0] === id)) return values;
  if (field.kind === "single") return [id];
  if (values.includes(id)) return values.filter(value => value !== id);
  if (exclusive(id)) return [id];
  const rest = values.filter(value => !exclusive(value));
  return field.limit && rest.length >= field.limit ? values : [...rest, id];
}
export const exclusive = (id: string) => ["unknown", "none", "recommended"].includes(id);

export function answered(field: Question, values: string[] = []) {
  if ("options" in field) return field.options.some(([id]) => values.includes(id));
  return !!values[0]?.trim();
}

export function describeAnswer(field: Question, values: string[] = [], en: boolean) {
  if (!("options" in field)) return values[0]?.trim() ?? "";
  return field.options.filter(([id]) => values.includes(id)).map(o => o[en ? 2 : 1]).join(" · ");
}
