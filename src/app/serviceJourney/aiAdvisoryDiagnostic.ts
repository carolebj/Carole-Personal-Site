import { answered, type Answers, type Choice, type Copy, type Question } from "./offerModel.ts";

const unsure = ["unknown", "À préciser avec Carole", "Discuss with Carole"] as const;
const one = (key: string, label: Copy, help: Copy, options: readonly Choice[]): Question =>
  ({ key, label, help, kind: "single", options });
const many = (key: string, label: Copy, help: Copy, options: readonly Choice[], limit: number): Question =>
  ({ key, label, help, kind: "multi", options, limit });

export const aiDiagnosticQuestions = {
  setting: one("aiSetting", ["Dans quel cadre communiquez-vous ?", "What is your working context?"],
    ["Cela me permet d’adapter la méthode à une pratique individuelle ou collective.", "This helps me adapt the method to individual or team use."],
    [["individual", "À titre personnel", "In a personal capacity"], ["independent", "Pour mon activité ou mes clients", "For my business or clients"], ["team", "Avec une petite équipe", "With a small team"], ["organisation", "Dans une organisation", "Within an organisation"], unsure]),
  scope: one("aiScope", ["Les usages concernent-ils la communication ?", "Are these uses related to communications?"],
    ["Mon accompagnement porte sur les contenus, les messages, les campagnes, l’image et les méthodes de communication. Inutile de partager des données sensibles.", "My work covers content, messaging, campaigns, brand and communication workflows. Do not share sensitive data."],
    [["communication", "Oui, principalement", "Yes, mainly"], ["mixed", "En partie", "Partly"], ["operations", "Non, surtout des opérations ou de la technique", "No, mostly operations or technical work"], unsure]),
  help: one("aiHelp", ["Qu’attendez-vous surtout de moi ?", "What do you mainly need from me?"],
    ["Je distingue le conseil, le diagnostic et l’accompagnement d’une demande de production ou de formation.", "I separate advisory, assessment and support from production or training requests."],
    [["method", "Structurer ma façon de travailler", "Structure how I work"], ["assessment", "Faire le point et prioriser", "Assess and prioritise"], ["team-support", "Encadrer les usages de mon équipe", "Guide my team’s practices"], ["specific", "Résoudre un problème précis", "Solve a specific problem"], ["production", "Faire produire mes contenus", "Have content produced for me"], ["training", "Former un groupe", "Train a group"], unsure]),
  maturity: one("aiMaturity", ["Où en sont vos usages aujourd’hui ?", "How are you currently using AI?"],
    ["Votre expérience m’aide à déterminer si nous devons partir de vos premiers essais ou revoir une méthode existante.", "Your experience helps me decide whether to start with your first attempts or review an existing workflow."],
    [["none", "Pas encore d’usage", "Not using it yet"], ["occasional", "Essais ponctuels", "Occasional experiments"], ["regular", "Usage régulier", "Regular use"], ["mixed-team", "Des usages différents selon les personnes", "Different practices across the team"], ["structured", "Une méthode existe déjà", "We already have a method"], unsure]),
  activities: many("aiActivities", ["Pour quelles tâches de communication ?", "Which communication tasks?"],
    ["Trois usages prioritaires suffisent pour éviter un accompagnement trop général.", "Choose up to three priorities so the support stays focused."],
    [["ideas", "Idées et planification", "Ideas and planning"], ["writing", "Rédaction et reformulation", "Writing and editing"], ["visuals", "Visuels et concepts créatifs", "Visuals and creative concepts"], ["translation", "Traduction et adaptation", "Translation and adaptation"], ["analysis", "Recherche et analyse", "Research and analysis"], ["workflow", "Organisation du travail", "Workflow organisation"], unsure], 3),
  blockers: many("aiBlockers", ["Qu’est-ce qui vous freine ?", "What is getting in the way?"],
    ["Je m’en sers pour cibler les contrôles et la méthode à construire.", "This helps me focus the method and safeguards."],
    [["generic", "Des résultats trop génériques", "Generic output"], ["voice", "Une voix de marque irrégulière", "Inconsistent brand voice"], ["verification", "La vérification des informations", "Fact checking"], ["privacy", "La confidentialité", "Confidentiality"], ["tools", "Trop d’outils ou de possibilités", "Too many tools or options"], ["adoption", "Des pratiques différentes dans l’équipe", "Different practices across the team"], unsure], 3),
  foundations: one("aiFoundations", ["Vos repères de communication sont-ils clairs ?", "Are your communication foundations clear?"],
    ["Une IA ne remplace pas une ligne éditoriale, une voix de marque ou des objectifs encore flous.", "AI cannot replace an unclear editorial direction, brand voice or objective."],
    [["solid", "Oui, ils sont documentés", "Yes, they are documented"], ["partial", "En partie", "Partly"], ["missing", "Non, ils restent à définir", "No, they still need defining"], unsure]),
  sensitivity: one("aiSensitivity", ["Manipulez-vous des informations sensibles ?", "Do you handle sensitive information?"],
    ["Ne citez aucune donnée, personne ou organisation. Je veux seulement connaître le niveau de vigilance nécessaire.", "Do not name any data, person or organisation. I only need the level of caution required."],
    [["none", "Rarement ou jamais", "Rarely or never"], ["sometimes", "Parfois", "Sometimes"], ["often", "Souvent", "Often"], unsure]),
  rules: one("aiRules", ["Avez-vous déjà des règles communes ?", "Do you already have shared rules?"],
    ["Je pourrai m’appuyer sur l’existant ou proposer un cadre simple à faire valider.", "I can build on what exists or propose a simple framework for approval."],
    [["none", "Aucune règle", "No rules"], ["informal", "Des habitudes informelles", "Informal habits"], ["written", "Des règles écrites", "Written rules"], unsure]),
  outcome: many("aiOutcome", ["Qu’aimeriez-vous obtenir ?", "What would you like to receive?"],
    ["Choisissez les deux résultats les plus utiles. La proposition finale restera ajustable.", "Choose the two most useful outcomes. The final proposal can still be adjusted."],
    [["method", "Une méthode de travail", "A working method"], ["assessment", "Un diagnostic priorisé", "A prioritised assessment"], ["workflow", "Un workflow et des exemples", "A workflow and examples"], ["rules", "Des règles d’usage", "Usage guidelines"], ["checklist", "Une checklist qualité", "A quality checklist"], ["roadmap", "Une feuille de route", "A roadmap"], unsure], 2),
} satisfies Record<string, Question>;

export type AiRecommendation = {
  kind: "ai" | "other" | "none" | "incomplete";
  modality?: "advice" | "assessment" | "tailored";
  other?: "strategie-editoriale" | "creation-contenus";
  title: Copy;
  reason: Copy;
};

const recommendation = {
  advice: {
    kind: "ai", modality: "advice",
    title: ["Conseil personnalisé en IA", "Personalised AI advice"],
    reason: ["Votre besoin est ciblé. Je vous propose de travailler sur une tâche de communication, de tester les consignes à donner à l’IA et de définir les points à vérifier.", "You have a specific need. I suggest picking one communication task, testing instructions for AI and deciding what to check."],
  },
  assessment: {
    kind: "ai", modality: "assessment",
    title: ["Audit des usages de l’IA", "AI use assessment"],
    reason: ["Pour déterminer par où commencer, je vous propose d’examiner vos pratiques et de classer les usages de l’IA à conserver, à ajuster ou à écarter.", "To decide where to start, I suggest reviewing your current AI practices and identifying what to keep, change or stop."],
  },
  tailored: {
    kind: "ai", modality: "tailored",
    title: ["Accompagnement au changement", "Change management support"],
    reason: ["Votre situation demande des règles d’usage claires. Je vous propose de les définir ensemble, puis de les tester sur une publication ou une campagne.", "Your situation calls for clear guidelines. I suggest defining them together, then testing them on a post or campaign."],
  },
} as const satisfies Record<string, AiRecommendation>;

export const aiModalityChoices: Choice[] = Object.values(recommendation).map(
  ({ modality, title }) => [modality, title[0], title[1]],
);

export function recommendAiAdvisory(answers: Answers): AiRecommendation {
  const scope = answers.aiScope?.[0];
  const help = answers.aiHelp?.[0];
  if (![answers.aiSetting?.[0], scope, help].every(Boolean)) return {
    kind: "incomplete", title: ["Quelques repères manquent", "A few details are missing"],
    reason: ["Complétez le cadre, le périmètre et le type d’aide recherché pour obtenir une recommandation. Vous pouvez aussi continuer avec une demande de devis directe.", "Complete your context, scope and the type of help you need to receive a recommendation. You can also continue with a direct quote request."],
  };
  if (scope === "operations") return {
    kind: "none", title: ["Ce besoin sort de mon périmètre", "This sits outside my scope"],
    reason: ["J’interviens sur les usages de l’IA appliqués à la communication, pas sur l’automatisation métier ou le développement technique.", "I advise on AI use in communications, not business automation or technical development."],
  };
  if (help === "training") return {
    kind: "none", title: ["Une formation n’est pas la bonne prestation ici", "Training is not the right offer here"],
    reason: ["Je ne propose pas actuellement de programme de formation. Je peux toutefois cadrer les usages et les règles avant une future formation réalisée par un prestataire adapté.", "I do not currently offer training programmes. I can still frame practices and guidelines before training is delivered by a suitable provider."],
  };
  if (help === "production") return {
    kind: "other", other: "creation-contenus", title: ["Création de contenus", "Content creation"],
    reason: ["Votre priorité est d’obtenir des contenus prêts à utiliser. La création de contenus correspond mieux à ce besoin qu’un accompagnement de méthode IA.", "Your priority is ready-to-use content. Content creation fits better than an AI working-method engagement."],
  };
  if (answers.aiFoundations?.[0] === "missing" && ["generic", "voice"].some(item => answers.aiBlockers?.includes(item))) return {
    kind: "other", other: "strategie-editoriale", title: ["Stratégie éditoriale, puis accompagnement IA", "Editorial strategy, then AI advisory"],
    reason: ["Le principal manque concerne la ligne éditoriale ou la voix. Je vous conseille de poser cette base avant de structurer les usages de l’IA.", "The main gap is editorial direction or brand voice. I recommend establishing that foundation before structuring AI use."],
  };
  const collective = ["team", "organisation"].includes(answers.aiSetting?.[0] ?? "");
  const sensitive = ["sometimes", "often"].includes(answers.aiSensitivity?.[0] ?? "");
  const rulesMissing = ["none", "informal"].includes(answers.aiRules?.[0] ?? "");
  if (collective && (sensitive || rulesMissing || help === "team-support")) return recommendation.tailored;
  if (collective || answers.aiMaturity?.[0] === "mixed-team" || help === "assessment") return recommendation.assessment;
  return recommendation.advice;
}

export function aiDiagnosticPlan(answers: Answers) {
  const q = aiDiagnosticQuestions;
  const early = ["operations"].includes(answers.aiScope?.[0] ?? "")
    || ["production", "training"].includes(answers.aiHelp?.[0] ?? "");
  const collective = ["team", "organisation"].includes(answers.aiSetting?.[0] ?? "");
  const sections = [
    { id: "start", title: ["Votre besoin", "Your need"] as Copy, fields: [q.setting, q.scope, q.help] },
    ...(!early ? [
      { id: "uses", title: ["Vos usages", "Your current use"] as Copy, fields: [q.maturity, q.activities, q.blockers] },
      { id: "context", title: ["Vos repères", "Your safeguards"] as Copy, fields: [q.foundations, q.sensitivity, ...(collective ? [q.rules] : [])] },
      { id: "outcome", title: ["Votre priorité", "Your priority"] as Copy, fields: [q.outcome] },
    ] : []),
    { id: "recommendation", title: ["Ma recommandation", "My recommendation"] as Copy, fields: [] },
  ];
  return {
    sections: sections.map(section => ({ ...section, fields: section.fields.map(field => {
      const values = answers[field.key] ?? [];
      return { field, values, filled: answered(field, values) };
    }) })),
    recommendation: recommendAiAdvisory(answers),
  };
}
