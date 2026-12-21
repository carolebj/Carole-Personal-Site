import { answered, type Answers, type Copy, type Question, type WritingSlug } from "./offerModel.ts";
import { common, editorial, content, communication, startingQuestions, cadence, openScope } from "./offerQuestions.ts";

type Suggestion = { items: string[]; why: Copy };
type Section = { id: string; title: Copy; fields: Question[] };
export type ManualScope = { items: string[]; suggested: string[] };

function suggest(slug: WritingSlug, answers: Answers): Suggestion {
  const start = answers[startingQuestions[slug].key]?.[0];
  const unsure: Suggestion = { items: [], why: [
    "Il me manque un repère pour vous conseiller. Choisissez ce qui vous serait utile ou laissez ce point ouvert.",
    "I need a little more context to make a recommendation. Choose what sounds useful or leave this open.",
  ] };
  if (slug === "strategie-editoriale") {
    const goal = answers.businessObjective?.[0];
    if (goal === "regularity") return { items: ["content-pillars", "calendar-template"], why: [
      "Pour publier régulièrement, je vous propose des thèmes récurrents et un mois type à adapter.",
      "To publish consistently, I suggest recurring topics and a sample month you can adapt.",
    ] };
    if (start === "revision" || start === "multiple-to-merge") return { items: ["editorial-charter", "angle-bank"], why: [
      "Vous avez des pratiques à harmoniser. Je vous propose un guide commun et des exemples pour l’appliquer.",
      "You have existing practices to align. I suggest shared guidelines and examples of how to use them.",
    ] };
    if (start === "documented") return { items: ["content-pillars", "angle-bank"], why: [
      "Votre guide existe déjà. Je vous propose de le traduire en idées de sujets et en exemples concrets.",
      "You already have guidelines. I suggest turning them into topics and practical examples.",
    ] };
    if (start === "none" || start === "informal" || goal === "clarity") return { items: ["editorial-charter", "content-pillars"], why: [
      "Pour clarifier votre message, je vous propose de définir votre ton et les sujets à traiter en priorité.",
      "To clarify your message, I suggest defining your tone and priority topics.",
    ] };
    return unsure;
  }
  if (slug === "communication-digitale") {
    if (start === "event") return { items: ["event", "social"], why: [
      "Pour votre événement, je vous propose de préparer les annonces puis de couvrir les temps forts.",
      "For your event, I suggest planning the announcements and covering the highlights.",
    ] };
    if (start === "launch" || start === "campaign") return { items: ["campaign", "social"], why: [
      "Pour coordonner les prises de parole, je vous propose un calendrier commun et la programmation des publications.",
      "To coordinate your messages, I suggest a shared campaign calendar and scheduled posts.",
    ] };
    if (start === "ongoing") return { items: ["social", "community"], why: [
      "Pour rester en contact avec votre public, je vous propose de programmer les publications et de suivre les messages.",
      "To stay in touch with your audience, I suggest scheduling posts and managing incoming messages.",
    ] };
    return unsure;
  }
  const purpose = answers.contentPurpose?.[0];
  const channels = answers.channels ?? [];
  if (purpose === "show" || channels.length === 1 && ["youtube", "tiktok"].includes(channels[0])) {
    return { items: ["short-video-script"], why: [
      "Je vous propose un script court pour montrer le geste ou le sujet en quelques plans. Le tournage reste à organiser.",
      "I suggest a short script to show your process or subject in a few shots. Filming is separate.",
    ] };
  }
  if (purpose === "announce") return { items: ["short-post", "static-visual"], why: [
    "Pour annoncer une nouveauté, je vous propose un texte bref accompagné d’un visuel facile à relayer.",
    "For an announcement, I suggest a short post with a shareable graphic.",
  ] };
  if (channels.includes("blog") || channels.includes("newsletter")) return { items: ["article"], why: [
    "Votre site ou votre newsletter vous laisse la place de développer le sujet. Je vous propose un article structuré.",
    "Your website or newsletter gives you room to explore a subject. I suggest a structured article.",
  ] };
  if (purpose === "explain" || purpose === "tell") return { items: ["carousel"], why: [
    "Je vous propose un carrousel pour dérouler votre sujet, une idée par écran.",
    "I suggest a carousel to walk through your topic, one idea per slide.",
  ] };
  return unsure;
}

export function planBrief(slug: WritingSlug, free: boolean, answers: Answers, manual?: ManualScope) {
  const strategy = slug === "strategie-editoriale";
  const comms = slug === "communication-digitale";
  const group = strategy ? editorial : comms ? communication : content;
  const suggestion = suggest(slug, answers);
  const scope = manual?.items ?? (free ? [] : suggestion.items);
  const has = (key: string, value: string) => !!answers[key]?.includes(value);
  const steps: Section[] = [];
  const add = (id: string, title: Copy, ...fields: Question[]) => {
    if (fields.length) steps.push({ id, title, fields });
  };
  const channels = [common.channels, ...(has("channels", "other") ? [common.otherChannel] : [])];
  const approval = [common.approval, ...(has("finalDecisionMaker", "team") ? [common.lead] : [])];
  const choices = { ...group.scope, optional: !free };
  const scopeQuestions = [choices, ...(!scope.length && !free ? [openScope] : [])];
  const startFields = free ? [choices] : [group.objective];
  add("start", ["Point de départ", "Starting point"], ...startFields);
  add("project", ["Contexte", "Context"],
    ...(free ? [] : [strategy || comms ? common.activity : content.subject]),
    ...(strategy ? [
      common.stage,
      ...(["revision", "multiple-to-merge"].includes(answers.currentState?.[0] ?? "") ? [editorial.issues] : []),
    ] : []),
    ...(!strategy ? channels : []));
  if (!free) add("scope", ["Ma recommandation", "My recommendation"], ...scopeQuestions);
  if (strategy) {
    add("audiences", ["Vos publics", "Your audience"], common.audience, editorial.needs, ...channels,
      ...(["documented", "revision", "informal", "multiple-to-merge"].includes(answers.currentState?.[0] ?? "") ? [editorial.example] : []));
    add("voice", ["Sujets et ton", "Topics and tone"],
      ...(scope.some(k => ["content-pillars", "calendar-template", "angle-bank"].includes(k)) ? [editorial.pillars] : []),
      ...(scope.some(k => ["editorial-charter", "angle-bank"].includes(k)) ? [editorial.voice] : []));
    add("delivery", ["Transmission", "Handover"], ...(scope.includes("calendar-template") ? [cadence] : []),
      common.language, ...(scope.length ? [editorial.handoff] : []));
    add("reviewers", ["Validation", "Approval"], common.success, ...approval, common.restrictions);
  } else if (comms) {
    add("public", ["Public et message", "Audience and message"], common.audience, common.language, communication.message);
    add("organisation", ["Diffusion", "Publishing"],
      ...(scope.includes("social") ? [cadence] : []),
      ...(scope.includes("community") ? [communication.moderation] : []),
      ...(scope.includes("campaign") ? [communication.campaign] : []));
    if (scope.includes("event")) add("event", ["L’événement", "The event"], communication.eventDate, communication.coverage,
      ...(has("coverage", "onsite") || has("coverage", "both") ? [communication.location] : []));
    add("approval", ["Organisation", "Coordination"], ...approval, common.restrictions);
  } else {
    add("formats", ["Les formats", "Formats"],
      ...(scope.length ? [content.volume] : []),
      ...(scope.includes("article") ? [content.article] : []),
      ...(scope.includes("carousel") || scope.includes("static-visual") ? [content.visual] : []),
      ...(scope.includes("short-video-script") ? [content.video] : []));
    add("production", ["La préparation", "Preparation"], common.audience, common.language,
      ...(has("sourceMaterial", "interviews") ? [content.interview] : []), content.rights);
    add("approval", ["Livraison et validation", "Delivery and approval"], ...approval, common.restrictions);
  }

  // Only the currently rendered fields contribute to the counters and review.
  const active: Answers = { ...answers, [group.scope.key]: scope };
  const sections = steps.map(step => ({
    ...step,
    fields: step.fields.map(field => {
      const values = active[field.key] ?? [];
      return { field, values, filled: answered(field, values) };
    }),
  }));
  return {
    sections, suggestion, scopeKey: group.scope.key,
    changed: !free && !!manual && manual.suggested.join() !== suggestion.items.join(),
  };
}
