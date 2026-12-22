import { describeAnswer, isOffer, type OfferSlug, type Question } from "./offerModel.ts";
import { unsure } from "./offerQuestions.ts";

export const priority: Question = {
  key: "priority", kind: "single",
  label: ["Quel est votre objectif principal ?", "What is your main goal?"],
  help: ["Je m’en sers pour vous aider à choisir votre première priorité.", "This helps me narrow down where to start."],
  options: [
    ["clarify-message", "Clarifier mon offre", "Clarify my offer"],
    ["publish-consistently", "Publier régulièrement", "Publish consistently"],
    ["prepare-launch", "Préparer un lancement", "Prepare a launch"],
    ["increase-visibility", "Gagner en visibilité", "Increase visibility"],
    unsure,
  ],
};

export const challenge: Question = {
  key: "challenge", kind: "single",
  label: ["Qu’est-ce qui vous manque surtout ?", "What are you missing most?"],
  help: ["Pour un même objectif, je peux travailler sur le message, les contenus, leur diffusion ou votre image.", "For the same goal, I can work on messaging, content, distribution or visual identity."],
  options: [
    ["direction", "Un fil conducteur pour mes sujets", "A clear editorial direction"],
    ["production", "Des contenus prêts à publier", "Ready-to-publish content"],
    ["visibility", "Du temps pour gérer la diffusion", "Time to manage publishing"],
    ["identity", "Une image reconnaissable", "A recognisable visual identity"],
    ["ai", "Une méthode claire pour utiliser l’IA", "A clear method for using AI"],
    ["diagnosis", "J’hésite encore", "I’m still unsure"],
  ],
};

const byNeed: Record<string, OfferSlug> = {
  direction: "strategie-editoriale", visibility: "communication-digitale",
  production: "creation-contenus", identity: "identite-visuelle",
  ai: "conseil-accompagnement-ia",
};

// A broad goal alone is not a service. Clarify the work when unsure.
export function clarification(goal: string): Question {
  const planning = ["strategie-editoriale", "Décider quoi dire", "Decide what to say"] as const;
  const writing = ["creation-contenus", "Faire produire un contenu", "Get content made"] as const;
  const publishing = ["communication-digitale", "Organiser la diffusion", "Organise distribution"] as const;
  const brand = ["identite-visuelle", "Définir mes repères visuels", "Define my visual identity"] as const;
  const ai = ["conseil-accompagnement-ia", "Structurer mes usages de l’IA", "Structure how I use AI"] as const;
  const options = goal === "publish-consistently" ? [planning, writing, publishing]
    : goal === "prepare-launch" ? [brand, writing, publishing, planning, ai]
    : goal === "increase-visibility" ? [publishing, writing, planning, brand, ai] : [planning, brand, writing, publishing, ai];
  return {
    key: "clarification", kind: "single",
    label: ["Par quoi aimeriez-vous commencer ?", "What would you like to tackle first?"],
    help: ["Vous pourrez toujours changer d’avis ou me décrire le problème en quelques mots.", "You can change your mind or describe the problem in a few words."],
    options: [...options, unsure],
  };
}

export function orient(goal: string, need: string, detail?: string): OfferSlug | undefined {
  if (!goal) return;
  if (need !== "diagnosis") return Object.prototype.hasOwnProperty.call(byNeed, need) ? byNeed[need] : undefined;
  const q = clarification(goal);
  if (isOffer(detail) && "options" in q && q.options.some(([key]) => key === detail)) return detail;
}

// Only reuse a matching recommendation. Manual switches must not silently
// describe a different service using the previous diagnosis.
export function orientationSummary(
  { goal, need, detail, chosen }: { goal: string; need: string; detail: string; chosen?: OfferSlug },
  slug: OfferSlug | "orientation",
  en: boolean,
) {
  const match = orient(goal, need, detail);
  if (!goal || !need || (chosen && chosen !== match)) return "";
  if (slug !== match && !(slug === "orientation" && need === "diagnosis" && detail === "unknown")) return "";
  const objective = describeAnswer(priority, [goal], en);
  const obstacle = need === "diagnosis" ? describeAnswer(clarification(goal), [detail], en)
    : describeAnswer(challenge, [need], en);
  return [objective, obstacle].filter(Boolean).join(" · ");
}
