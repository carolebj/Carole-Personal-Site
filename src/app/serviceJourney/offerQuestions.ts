import type { Choice, Copy, Question, OfferSlug } from "./offerModel.ts";

export const unsure = ["unknown", "À préciser ensemble", "Let’s decide together"] as const;
const one = (key: string, label: Copy, help: Copy, options: readonly Choice[]): Question =>
  ({ key, label, help, kind: "single", options });
const many = (key: string, label: Copy, help: Copy, options: readonly Choice[], limit?: number): Question =>
  ({ key, label, help, kind: "multi", options, limit });
const write = (key: string, label: Copy, help: Copy, example: Copy, optional = false, kind: "line" | "text" = "line"): Question =>
  ({ key, label, help, kind, example, optional });

export const name = write("projectName", ["Nom du projet", "Project name"],
  ["Un nom provisoire me suffit pour identifier votre projet.", "A working name helps me identify your project."],
  ["Ex. Atelier Orée", "E.g. Orée Studio"], true);
export const description = write("description", ["Quel est votre projet ?", "What’s your project?"],
  ["Dites-moi ce que vous attendez de moi. Vous pourrez préciser les détails ensuite.", "Tell me what you need from me. We can work out the details later."],
  ["Ex. Nous ouvrons un atelier en mai et souhaitons faire connaître nos cours.", "E.g. Our studio opens in May and we want people to discover our classes."], false, "text");
export const timeline = one("timeline", ["Quand souhaitez-vous commencer ?", "When would you like to start?"],
  ["Ce délai m’aide à vérifier ma disponibilité avant de vous proposer un calendrier.", "This helps me check my availability before proposing a timeline."],
  [["soon", "Dès que possible", "As soon as possible"], ["month", "Dans le mois", "Within a month"], ["later", "Plus tard", "Later"], ["fixed", "À une date précise", "On a specific date"], unsure]);
export const startDate = write("startDate", ["Quelle date avez-vous en tête ?", "What date do you have in mind?"],
  ["Je tiendrai compte de cette date pour organiser le travail.", "I’ll plan the work around that date."],
  ["Ex. La semaine du 12 mai", "E.g. The week of 12 May"]);
export const contactName = write("contactName", ["Votre nom", "Your name"],
  ["Je saurai à qui adresser ma réponse.", "I’ll know who to address my reply to."], ["Ex. Alex Mensah", "E.g. Alex Mensah"]);

export const common = {
  activity: write("activity", ["Que proposez-vous ?", "What do you offer?"],
    ["Un exemple concret m’aide à comprendre votre activité.", "One example helps me understand what you do."],
    ["Ex. Des cours de céramique à Cotonou", "E.g. Pottery classes in Cotonou"]),
  stage: one("projectStage", ["À quel stade en est votre activité ?", "What stage is your business at?"],
    ["Je ne présente pas un lancement comme une activité déjà connue.", "I approach a launch differently from an established business."],
    [["idea", "Idée en cours", "Early idea"], ["launch", "Lancement", "Launch"], ["established", "Activité établie", "Established"], ["repositioning", "Repositionnement", "Repositioning"], unsure]),
  audience: write("primaryAudience", ["Qui voulez-vous toucher en priorité ?", "Who do you most want to reach?"],
    ["Pensez à un groupe précis. Je pourrai choisir les mots et les exemples qui lui parlent.", "A specific group helps me choose words and examples that resonate."],
    ["Ex. Les parents qui cherchent une activité le samedi", "E.g. Parents looking for a Saturday activity"]),
  channels: many("channels", ["Où souhaitez-vous communiquer ?", "Where do you want to reach them?"],
    ["Je pourrai adapter les formats aux habitudes de votre public.", "I’ll match the formats to your audience’s habits."],
    [["instagram", "Instagram", "Instagram"], ["linkedin", "LinkedIn", "LinkedIn"], ["facebook", "Facebook", "Facebook"], ["tiktok", "TikTok", "TikTok"], ["youtube", "YouTube", "YouTube"], ["blog", "Site ou blog", "Website or blog"], ["newsletter", "Newsletter", "Newsletter"], ["other", "Autre canal", "Other channel"], unsure], 3),
  otherChannel: write("otherChannel", ["Quel autre canal ?", "Which other channel?"],
    ["Je vérifierai les contraintes de ce canal.", "I’ll check its requirements."], ["Ex. WhatsApp ou radio locale", "E.g. WhatsApp or local radio"]),
  language: one("languages", ["Dans quelle langue ?", "Which language do you need?"],
    ["J’adapte les formulations au lectorat de chaque version.", "I adapt the wording for each audience."],
    [["fr", "Français", "French"], ["en", "Anglais", "English"], ["both", "Français et anglais", "French and English"], unsure]),
  approval: one("finalDecisionMaker", ["Qui donnera le feu vert ?", "Who will give final approval?"],
    ["Je prévois le temps de relecture et le bon nombre d’interlocuteurs.", "I’ll plan for the right reviewers and turnaround time."],
    [["self", "Moi", "I will"], ["lead", "Une autre personne", "Someone else"], ["team", "Plusieurs personnes", "Several people"], unsure]),
  lead: write("projectLead", ["Qui coordonnera les retours ?", "Who will collect feedback?"],
    ["Un rôle suffit. Inutile de partager les coordonnées d’un tiers.", "A role is enough. No need to share anyone’s contact details."],
    ["Ex. La responsable communication", "E.g. Our communications lead"]),
  success: one("successCriteria", ["Quel signe vous dira que le projet réussit ?", "What would success look like?"],
    ["Je pourrai vous proposer un premier critère de suivi.", "I’ll use this to suggest a way to track progress."],
    [["requests", "Plus de demandes", "More enquiries"], ["interaction", "Plus de réactions", "More engagement"], ["consistent", "Des publications régulières", "Regular publishing"], ["time", "Du temps gagné", "Time saved"], unsure]),
  restrictions: write("outOfScope", ["Quelque chose à éviter ?", "Anything to avoid?"],
    ["Indiquez-moi les sujets sensibles ou les limites à respecter.", "Tell me about sensitive topics or boundaries."],
    ["Ex. Ne pas montrer les visages des participants", "E.g. Don’t show participants’ faces"], true, "text"),
};

// Identical wording and option keys at orientation and in the corresponding brief.
export const startingQuestions: Record<OfferSlug, Question> = {
  "strategie-editoriale": one("currentState", ["Comment choisissez-vous vos sujets aujourd’hui ?", "How do you pick your topics today?"],
    ["Je saurai si l’on part de zéro ou si je peux m’appuyer sur vos habitudes.", "I’ll know whether to start from scratch or build on your process."],
    [["none", "Pas encore de méthode", "No process yet"], ["informal", "Au fil des idées", "As ideas come up"], ["documented", "Avec un guide écrit", "We use a guide"], ["revision", "Notre guide est à revoir", "Our guide needs updating"], ["multiple-to-merge", "Chaque équipe a sa méthode", "Each team works differently"], unsure]),
  "communication-digitale": one("engagementType", ["Que faut-il organiser en priorité ?", "What needs organising first?"],
    ["Je peux prévoir un suivi régulier ou concentrer les efforts autour d’un temps fort.", "I can plan ongoing support or focus on a key moment."],
    [["ongoing", "Une présence régulière", "Ongoing communication"], ["launch", "Un lancement", "A launch"], ["campaign", "Une campagne", "A campaign"], ["event", "Un événement", "An event"], unsure]),
  "creation-contenus": one("sourceMaterial", ["De quoi disposez-vous déjà ?", "What material do you already have?"],
    ["Je saurai si je dois organiser vos sources, les compléter ou préparer un entretien.", "This tells me whether to organise your sources, fill gaps or arrange an interview."],
    [["ready", "Des documents prêts", "Ready-to-use material"], ["partial", "Des notes ou des photos", "Notes or photos"], ["ideas-only", "Une idée", "An idea"], ["interviews", "Des personnes à interroger", "People to interview"], ["research", "Tout est à rechercher", "Research needed"], unsure]),
  "identite-visuelle": one("goal", ["Quel résultat souhaitez-vous obtenir ?", "What outcome are you looking for?"],
    ["Je pourrai distinguer une création, une évolution ou une déclinaison de ce que vous avez déjà.", "I can tell whether you need a new design, an update or adaptations."],
    [["launch", "Lancer ma marque", "Launch my brand"], ["clarify", "Clarifier mon image", "Clarify my image"], ["refresh", "Moderniser mon logo", "Refresh my logo"], ["adapt", "Harmoniser mes supports", "Unify my materials"], unsure]),
  "conseil-accompagnement-ia": one("aiStartingPoint", ["Que souhaitez-vous améliorer avec l’IA ?", "What would you like to improve with AI?"],
    ["Je m’en sers comme premier repère. Le diagnostic facultatif peut ensuite préciser la méthode, les risques ou l’organisation de l’équipe.", "This is a starting point. The optional assessment can then clarify methods, risks or team practices."],
    [["quality", "La qualité de mes contenus", "Content quality"], ["method", "Ma méthode de travail", "My working method"], ["rules", "Les règles de mon équipe", "Team guidelines"], ["choices", "Le choix des usages utiles", "Choosing useful applications"], unsure]),
};

export const editorial = {
  objective: one("businessObjective", ["Quel est votre objectif prioritaire ?", "What is your main goal?"],
    ["Je m’en servirai pour choisir les sujets qui méritent une place dans votre calendrier.", "I’ll use this to prioritise topics in your calendar."],
    [["visibility", "Gagner en visibilité", "Build awareness"], ["clarity", "Expliquer mon offre", "Explain my offer"], ["engagement", "Faire réagir", "Encourage interaction"], ["conversion", "Générer des demandes", "Generate enquiries"], ["regularity", "Publier régulièrement", "Publish regularly"], unsure]),
  issues: many("existingStrategyIssues", ["Que faut-il améliorer ?", "What needs improving?"],
    ["Je ciblerai les parties du guide à retravailler.", "I’ll focus on the parts of your guide that need revising."],
    [["tone", "Le ton", "Tone"], ["topics", "Les thèmes", "Topics"], ["cadence", "Le rythme", "Frequency"], ["consistency", "La cohérence entre équipes", "Consistency across teams"], unsure], 2),
  needs: many("audienceNeeds", ["Que cherche votre public ?", "What does your audience need?"],
    ["Je peux partir de ses questions pour construire vos rubriques.", "I can turn their questions into content themes."],
    [["learn", "Apprendre", "To learn"], ["compare", "Comparer", "To compare"], ["trust", "Se rassurer", "Reassurance"], ["act", "Passer à l’action", "To take action"], unsure], 2),
  example: write("representativeContent", ["Un contenu qui vous représente ?", "A good example of your work?"],
    ["Un titre ou un lien m’aidera à comprendre ce qui vous ressemble.", "A title or link helps me see what feels right for you."],
    ["Ex. Notre portrait de l’artisane du mois", "E.g. Our maker of the month feature"], true),
  scope: many("deliverables", ["Que souhaitez-vous recevoir ?", "What would you like to receive?"],
    ["Je peux poser la ligne éditoriale ou vous aider à la mettre en pratique.", "I can define your editorial direction or help you put it into practice."],
    [["editorial-charter", "Guide éditorial", "Editorial guidelines"], ["content-pillars", "Thèmes et idées", "Topics and ideas"], ["calendar-template", "Calendrier type", "Sample calendar"], ["angle-bank", "Exemples commentés", "Annotated examples"]]),
  pillars: many("contentPillars", ["Quels sujets vous ressemblent ?", "Which topics feel right for you?"],
    ["Je transformerai ces pistes en rendez-vous éditoriaux.", "I’ll turn these ideas into recurring themes."],
    [["expertise", "Conseils pratiques", "Practical advice"], ["stories", "Portraits", "Profiles"], ["process", "Coulisses", "Behind the scenes"], ["news", "Actualités", "News"], ["proof", "Cas clients", "Case studies"], unsure], 3),
  voice: many("voice", ["Quel ton souhaitez-vous ?", "What tone feels right?"],
    ["J’adapterai mes exemples de formulations à votre façon de parler.", "I’ll tailor my examples to the way you speak."],
    [["warm", "Chaleureux", "Warm"], ["expert", "Expert", "Expert"], ["direct", "Direct", "Direct"], ["educational", "Pédagogique", "Educational"], ["playful", "Enjoué", "Playful"], unsure], 2),
  handoff: one("handoffSupport", ["Quel accompagnement après la livraison ?", "What support would help after delivery?"],
    ["Je pourrai vous expliquer comment utiliser les documents au quotidien.", "I can show you how to use the documents day to day."],
    [["autonomous", "Aucun", "None"], ["handoff", "Une prise en main", "A walkthrough"], ["review", "Relire les premières publications", "Review the first posts"], unsure]),
};

export const communication = {
  objective: one("primaryGoal", ["Quelle action attendez-vous du public ?", "What should your audience do?"],
    ["J’adapterai les messages et le suivi à cette priorité.", "I’ll tailor the messages and reporting to this priority."],
    [["register", "S’inscrire", "Sign up"], ["visit", "Visiter une page", "Visit a page"], ["react", "Interagir", "Engage"], ["enquire", "Nous contacter", "Get in touch"], unsure]),
  scope: many("operationalTasks", ["Que souhaitez-vous me confier ?", "What would you like me to handle?"],
    ["Je pourrai distinguer ce que je prends en charge de ce qui reste à votre équipe.", "I’ll separate my responsibilities from your team’s."],
    [["social", "Planifier et publier", "Schedule and publish"], ["community", "Suivre les messages", "Manage messages"], ["campaign", "Coordonner une campagne", "Coordinate a campaign"], ["event", "Couvrir un événement", "Cover an event"]]),
  message: write("message", ["Quel message doit rester ?", "What should people remember?"],
    ["Une phrase me suffit pour garder le même fil sur chaque canal.", "One sentence helps me keep messages consistent across channels."],
    ["Ex. Les inscriptions sont ouvertes jusqu’au 5 juin.", "E.g. Registration closes on 5 June."], true),
  campaign: many("campaigns", ["Quelles phases préparer ?", "Which phases should we plan?"],
    ["Je pourrai placer les validations et les relais au bon moment.", "I’ll schedule approvals and partner communication at the right time."],
    [["announcement", "Annonce", "Announcement"], ["reminders", "Relances", "Reminders"], ["partners", "Relais partenaires", "Partner outreach"], ["report", "Bilan", "Wrap-up"], unsure]),
  eventDate: write("eventDate", ["Quand a lieu l’événement ?", "When is the event?"],
    ["Je vérifierai ma disponibilité pour la couverture.", "I’ll check when I can cover it."],
    ["Ex. 15 juin, ou date à confirmer", "E.g. 15 June, or date to be confirmed"]),
  coverage: one("coverage", ["Où faut-il assurer la couverture ?", "Where do you need coverage?"],
    ["Je saurai s’il faut prévoir un déplacement.", "This tells me whether travel is needed."],
    [["onsite", "Sur place", "On site"], ["remote", "À distance", "Remotely"], ["both", "Les deux", "Both"], unsure]),
  location: write("eventLocation", ["Où aura lieu l’événement ?", "Where will the event take place?"],
    ["La ville me suffit pour anticiper la logistique.", "A city is enough to plan the logistics."], ["Ex. Porto-Novo", "E.g. Porto-Novo"]),
  moderation: one("communityManagementLevel", ["Comment traiter les messages reçus ?", "How should incoming messages be handled?"],
    ["Je dois savoir quand répondre et quand passer la main.", "I need to know when to reply or escalate."],
    [["forward", "Les transmettre", "Forward them"], ["reply", "Répondre aux questions courantes", "Reply to common questions"], ["moderate", "Répondre et modérer", "Reply and moderate"], unsure]),
};

export const content = {
  objective: one("contentPurpose", ["Quel rôle doit jouer le contenu ?", "What should this content do?"],
    ["J’adapterai l’angle et le format à ce que vous souhaitez faire comprendre.", "I’ll adapt the angle and format to what you want people to understand."],
    [["explain", "Expliquer un sujet", "Explain a topic"], ["announce", "Annoncer une nouveauté", "Announce news"], ["show", "Montrer un savoir-faire", "Demonstrate a skill"], ["tell", "Raconter une histoire", "Tell a story"], unsure]),
  scope: many("contentFormats", ["Quels formats souhaitez-vous ?", "Which formats do you need?"],
    ["Je prépare uniquement les formats retenus. Un script n’inclut pas le tournage.", "I prepare only the selected formats. A script doesn’t include filming."],
    [["article", "Article", "Article"], ["short-post", "Publication courte", "Short post"], ["carousel", "Carrousel", "Carousel"], ["static-visual", "Visuel", "Graphic"], ["short-video-script", "Script vidéo", "Video script"]]),
  subject: write("subject", ["De quel sujet s’agit-il ?", "What is the topic?"],
    ["Quelques mots me suffisent pour imaginer un premier angle.", "A few words are enough to suggest a first angle."],
    ["Ex. Les étapes de fabrication d’un bol", "E.g. How a bowl is made"]),
  volume: one("totalVolume", ["Combien de contenus au total ?", "How many pieces in total?"],
    ["Je pourrai organiser les livraisons. Un carrousel compte pour un contenu.", "This helps me plan deliveries. One carousel counts as one piece."],
    [["one-four", "1 à 4", "1 to 4"], ["five-ten", "5 à 10", "5 to 10"], ["eleven-twenty", "11 à 20", "11 to 20"], ["twenty-plus", "Plus de 20", "More than 20"], unsure]),
  article: one("writingDetails", ["Quelle longueur d’article ?", "How long should the article be?"],
    ["Je pourrai estimer le niveau de recherche nécessaire.", "I’ll plan the amount of research needed."],
    [["short", "Moins de 600 mots", "Under 600 words"], ["standard", "600 à 1 200 mots", "600 to 1,200 words"], ["long", "Plus de 1 200 mots", "Over 1,200 words"], unsure]),
  visual: one("visualTemplates", ["Quels repères graphiques avez-vous ?", "What visual guidance do you have?"],
    ["Je pourrai reprendre votre identité sans la réinventer.", "I’ll work within your visual identity rather than replace it."],
    [["available", "Modèles prêts", "Ready templates"], ["adapt", "Charte à appliquer", "Brand guidelines"], ["create-simple", "Logo et couleurs", "Logo and colours"], ["identity-needed", "Aucun repère", "None yet"], unsure]),
  video: one("videoDetails", ["Quelle durée pour la vidéo ?", "What’s the target video length?"],
    ["J’adapterai le rythme et la longueur du script.", "I’ll adjust the pace and script length."],
    [["short", "Moins de 30 s", "Under 30 s"], ["medium", "30 à 60 s", "30 to 60 s"], ["long", "Plus d’une minute", "Over a minute"], unsure]),
  interview: one("interview", ["Les entretiens sont-ils organisés ?", "Are the interviews arranged?"],
    ["Je pourrai planifier la collecte des témoignages.", "I’ll plan how to collect the interviews."],
    [["booked", "Oui", "Yes"], ["needed", "À organiser", "Not yet"], unsure]),
  rights: one("usageRights", ["Où seront diffusés les contenus ?", "How will the content be distributed?"],
    ["Je distinguerai vos propres publications d’une utilisation publicitaire ou par des tiers.", "I’ll distinguish your own posts from paid or third-party use."],
    [["owned", "Mes propres canaux", "My own channels"], ["paid", "Aussi en publicité", "Also in ads"], ["partners", "Aussi via des partenaires", "Also by partners"], unsure]),
};

export const cadence = one("channelCadence", ["Quel rythme vous semble réaliste ?", "What pace feels realistic?"],
  ["Je proposerai un rythme que votre équipe pourra tenir.", "I’ll suggest a pace your team can maintain."],
  [["weekly", "Une fois par semaine", "Once a week"], ["often", "Plusieurs fois par semaine", "Several times a week"], ["monthly", "Chaque mois", "Monthly"], unsure]);

export const openScope = write("openScope", ["Que souhaitez-vous éclaircir avec moi ?", "What should we work out together?"],
  ["Si aucun choix ne convient, décrivez simplement la situation.", "If none of these choices fit, just describe the situation."],
  ["Ex. J’ai des idées mais je ne sais pas par où commencer.", "E.g. I have ideas but don’t know where to start."], true, "text");
