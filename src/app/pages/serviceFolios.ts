import type { OfferSlug } from "../serviceJourney/offerModel";

type Example = { label: string; title: string; body: string; url?: string };
type Folio = { benefit: string; actions: string[]; deliveries: string[]; examples: Example[] };

// Illustrations represent the discipline. Client work is credited in the examples.
const illustrations: Record<OfferSlug, string> = {
  "strategie-editoriale": "strategie",
  "communication-digitale": "communication",
  "creation-contenus": "contenus",
  "identite-visuelle": "identite",
  "conseil-accompagnement-ia": "conseil-ia",
};

// Supporting images for a service are not portfolio pages or home selections.
export const identityExamples = [
  {
    id: "fedhouse",
    title: "Fed’s House Event",
    source: "https://www.behance.net/gallery/238190315/Identit-visuelle-FedHouse",
    discipline: {fr: "Papeterie événementielle", en: "Event stationery"},
    summary: {fr: "Sur la carte, une fleur accompagne le nom. À l’intérieur de l’enveloppe, elle se répète jusqu’à former un motif.", en: "A flower sits above the name on the card. Inside the envelope, the same flower becomes a repeating pattern."},
    coverImage: {url: "/cms/work/fedhouse.webp", alt: {fr: "Pile de cartes violettes Fed’s House Event posée sur des cartes framboise.", en: "A stack of purple Fed’s House Event cards on a field of raspberry cards."}},
    detailImage: {url: "/cms/work/fedhouse-detail.webp", alt: {fr: "Enveloppe violette ouverte sur une doublure à motif floral, avec les cartons assortis.", en: "An open purple envelope with a floral lining alongside matching invitation cards."}},
  },
  {
    id: "kares",
    title: "Kare’s Couture et Tricot",
    source: "https://www.behance.net/gallery/196622537/Kares-Couture-et-Tricot",
    discipline: {fr: "Logotype et textile", en: "Lettering and textiles"},
    summary: {fr: "Une aiguille dessine le K de Kare’s. Le fil poursuit le geste jusqu’au reste du nom.", en: "A needle forms the K in Kare’s. A strand of thread carries the stroke into the rest of the name."},
    coverImage: {url: "/cms/work/kares.webp", alt: {fr: "Signature noire de Kare’s sur un pull en maille crème, sur fond framboise.", en: "Black Kare’s lettering on a cream knit sweater against a raspberry background."}},
    detailImage: {url: "/cms/work/kares-detail.webp", alt: {fr: "Trois pelotes de laine pastel entourées d’étiquettes portant la signature Kare’s.", en: "Three pastel skeins of yarn with paper labels featuring the Kare’s wordmark."}},
  },
  {
    id: "mhdjr",
    title: "MHDJR Group",
    source: "https://www.behance.net/gallery/238175703/MHDJR-GROUP-Brand-guideline",
    discipline: {fr: "Système de marque", en: "Brand system"},
    summary: {fr: "Sur le bleu du textile, le logo passe au blanc. La flèche qui traverse le carré reste son point de repère.", en: "The logo turns white on blue fabric. The arrow crossing the square is what makes the mark recognisable."},
    coverImage: {url: "/cms/work/mhdjr.webp", alt: {fr: "Logo blanc de MHDJR Group sur la poitrine d’un tee-shirt bleu.", en: "White MHDJR Group logo on the chest of a blue T-shirt."}},
    detailImage: {url: "/cms/work/mhdjr-detail.webp", alt: {fr: "Cinq versions du logo MHDJR Group sur fonds blanc, bleu, jaune et noir.", en: "Five versions of the MHDJR Group logo on white, blue, yellow and black."}},
  },
  {
    id: "rachel-ursula",
    title: "Coach Rachel Ursula",
    source: "https://www.behance.net/gallery/238191485/Charte-graphique-Coach-Rachel-Ursula",
    discipline: {fr: "Charte graphique", en: "Brand guidelines"},
    summary: {fr: "Trois cœurs bleus forment une fleur autour d’un centre orange. Le signe change d’échelle d’un support à l’autre.", en: "Three blue hearts form a flower around an orange centre. The symbol changes scale from one piece of stationery to the next."},
    coverImage: {url: "/cms/work/rachel-ursula.webp", alt: {fr: "Papier à en-tête, enveloppe et carte orange de Coach Rachel Ursula sur un bureau rose poudré.", en: "Coach Rachel Ursula letterhead, envelope and orange business card on a blush desk."}},
    detailImage: {url: "/cms/work/rachel-ursula-detail.webp", alt: {fr: "Planche de la charte présentant la fleur bleue et orange et le nom Coach Rachel Ursula.", en: "A page of the guidelines showing the blue and orange flower beside the name Coach Rachel Ursula."}},
  },
];

type IllustratedFolios = Record<Exclude<OfferSlug, "conseil-accompagnement-ia">, Folio>;
const french: IllustratedFolios = {
  "strategie-editoriale": {
    benefit: "Je vous aide à choisir les sujets, les mots et les formats qui répondent aux questions de vos clients. Votre équipe sait ensuite quoi publier et pourquoi.",

    actions: [
      "Examiner les contenus existants et les questions reçues par l’équipe.",
      "Choisir les publics prioritaires, les messages et les angles. Définir le ton en français et, si nécessaire, en anglais.",
      "Choisir les canaux et une fréquence réaliste. Tester les choix sur un mois type."
    ],
    deliveries: [
      "Diagnostic commenté : quoi garder, arrêter ou essayer.",
      "Guide éditorial : public, message, preuve, ton et exemples de formulations pour chaque axe.",
      "Calendrier type sur quatre semaines avec sujet, format, canal et objectif. Exemple : une FAQ sur les critères avant un portrait de participante."
    ],
    examples: [
      {
        label: "Investir au Bénin",
        title: "Construire la ligne éditoriale",
        body: "J’ai contribué à la stratégie éditoriale d’Investir au Bénin et à sa mise en œuvre.",
        url: "https://womenintech.bj/membre/tonoukouen-medessoua-carole/"
      },
      {
        label: "Wegal Space",
        title: "Choisir les sujets du calendrier",
        body: "Chez Wegal, j’ai participé à la planification des contenus du blog et des réseaux sociaux."
      }
    ]
  },
  "communication-digitale": {
    benefit: "Je gère vos réseaux sociaux et coordonne la communication de vos campagnes et événements. Avec votre équipe, je précise qui prépare quoi, qui valide et quand publier.",

    actions: [
      "Réseaux sociaux : programmer et publier selon le mandat, suivre les réactions et organiser les réponses.",
      "Campagne : établir le calendrier, préparer les consignes pour chaque intervenant et suivre les validations.",
      "Événement : coordonner les annonces, la couverture et le bilan avec les équipes sur place ou à distance."
    ],
    deliveries: [
      "Planning opérationnel partagé avec responsables, échéances, canaux et statuts.",
      "Selon la mission : file de publications programmées, kit de diffusion pour les partenaires ou feuille de route avant, pendant et après l’événement.",
      "Bilan daté : actions réalisées, résultats disponibles par canal et ajustements proposés."
    ],
    examples: [
      {
        label: "Wegal Space",
        title: "Coordonner les prises de parole",
        body: "Je coordonnais la communication des programmes et supervisais les supports visuels avec l’équipe."
      },
      {
        label: "Exemple de mission",
        title: "Ouvrir les inscriptions à un événement",
        body: "Je prépare les annonces, répartis les validations et donne aux partenaires les textes et visuels à relayer. Après la rencontre, je rassemble les temps forts."
      }
    ]
  },
  "creation-contenus": {
    benefit: "Je transforme vos ressources en articles, publications, carrousels ou scripts courts, prêts à utiliser sur les canaux que vous avez choisis.",

    actions: [
      "Recueillir les informations, vérifier les sources fournies et choisir un angle.",
      "Rédiger et adapter le texte au support. Concevoir les visuels dans l’identité existante si demandé.",
      "Adapter les versions française et anglaise au lectorat, puis préparer les fichiers pour diffusion."
    ],
    deliveries: [
      "Article : titre, introduction, texte structuré et proposition de description pour le référencement.",
      "Carrousel : déroulé, visuels exportés par écran, légende et texte alternatif.",
      "Vidéo courte : accroche, script, indications de plans et textes à l’écran. Choisir les formats à la commande."
    ],
    examples: [
      {
        label: "Women’It",
        title: "Présenter le programme en vidéo",
        body: "J’ai présenté la deuxième phase du programme de Je Veux Briller dans sa vidéo d’appel à candidatures.",
        url: "https://womenit.jvb.bj/inscriptions-phase-2-lancees"
      },
      {
        label: "Light Innovation",
        title: "Écrire pour le web",
        body: "J’ai rédigé des articles optimisés pour la recherche et mis à jour des contenus du site."
      }
    ]
  },
  "identite-visuelle": {
    benefit: "Je conçois les signes, les couleurs et les règles graphiques qui rendent votre marque reconnaissable sur les supports que vous utilisez vraiment.",

    actions: [
      "Clarifier la personnalité de la marque et examiner ce qui existe déjà.",
      "Composer une planche de direction visuelle, puis travailler le signe si nécessaire, les couleurs, les caractères et le style des images.",
      "Tester le système sur les supports prioritaires et expliquer comment le réutiliser."
    ],
    deliveries: [
      "Si logo : versions couleur, monochrome et petit format, exports SVG, PNG et PDF selon usage.",
      "Si identité complète : palette écran et impression selon besoin, typographies et licences à prévoir, règles de composition et guide illustré.",
      "Applications à choisir : avatar, modèle de publication, couverture de dossier ou autre support défini au devis."
    ],
    examples: [],
  },
};

const identityEn = {
  benefit: "I design a recognisable mark and a visual system that work on the materials you actually use.",

  actions: ["Clarify what your brand should convey and review what you already have.", "Explore the visual direction, then develop the mark, colours, typography and image style as needed.", "Test the system on your priority materials and show you how to use it again."],
  deliveries: ["For a logo: colour, monochrome and small-size variants, with SVG, PNG and PDF exports as needed.", "For a full identity: colours for screen and print, typography, any licences needed, layout rules and an illustrated guide.", "Agreed applications, such as an avatar, a post template or a document cover."],
  examples: [],
};

const english: IllustratedFolios = {
  "strategie-editoriale": {
    benefit: "I help you choose topics, language and formats that answer your customers’ questions. Your team knows what to publish and why.",

    actions: [
      "Review your current content and the questions your team receives.",
      "Choose audiences, key messages and angles. Set the tone in English and French as needed.",
      "Choose the right channels and test a realistic publishing schedule over a sample month.",
    ],
    deliveries: [
      "An annotated review of what to keep, stop or try.",
      "Editorial guidelines with audiences, messages, evidence, tone and sample wording for each theme.",
      "A four-week calendar with a topic, format, channel and objective for each piece.",
    ],
    examples: [
      { ...french["strategie-editoriale"].examples[0], title: "Defining an editorial direction", body: "I contributed to Investir au Bénin’s editorial strategy and helped put it into practice." },
      { label: "Wegal Space", title: "Choosing topics for the calendar", body: "At Wegal, I helped plan blog posts and social content." },
    ],
  },
  "communication-digitale": {
    benefit: "I manage your social channels and coordinate communication for campaigns and events. Together we agree on responsibilities, approvals and timing.",

    actions: [
      "Schedule and publish agreed posts, monitor reactions and coordinate replies.",
      "Plan the campaign, brief each contributor and track approvals.",
      "Coordinate announcements, coverage and follow-up with your event team on site or remotely.",
    ],
    deliveries: [
      "A shared schedule with owners, deadlines, channels and status.",
      "Scheduled posts, a partner kit or a roadmap covering each stage of the event, depending on the assignment.",
      "A dated report covering actions, available results by channel and suggested changes.",
    ],
    examples: [
      { label: "Wegal Space", title: "Coordinating communications", body: "I coordinated programme communications and supervised visual materials with the team." },
      { label: "Sample assignment", title: "Opening event registration", body: "I prepare announcements, organise approvals and give partners copy and visuals to share. After the event, I collect the highlights." },
    ],
  },
  "creation-contenus": {
    benefit: "I turn your material into articles, posts, carousels or short scripts ready for your chosen channels.",

    actions: [
      "Gather information, review the sources you provide and choose an angle.",
      "Adapt the writing to each format and create visuals using your existing identity if needed.",
      "Adapt the English and French versions to their audiences and prepare files for publication.",
    ],
    deliveries: [
      "Article: headline, introduction, structured copy and suggested search description.",
      "Carousel: sequence, exported slides, caption and alternative text.",
      "Short video: hook, script, shot suggestions and on-screen text. We agree on formats before starting.",
    ],
    examples: [
      { ...french["creation-contenus"].examples[0], title: "Introducing a programme on video", body: "I presented the second phase of Je Veux Briller in its call for applications video." },
      { label: "Light Innovation", title: "Writing for the web", body: "I wrote search-friendly articles and updated website content." },
    ],
  },
  "identite-visuelle": identityEn,
};

export function serviceFolio(slug: OfferSlug, language: string) {
  const en = language.startsWith("en");
  // AI advisory carries its complete editorial content in the service document.
  const entry: Folio = slug === "conseil-accompagnement-ia"
    ? { benefit: "", actions: [], deliveries: [], examples: [] }
    : (en ? english : french)[slug];
  return {
    ...entry,
    image: illustrations[slug],
    examples: entry.examples.map(({ url, ...example }) => ({
      ...example,
      link: url ? [en ? "View source" : "Voir la source", url] as const : undefined,
    })),
  };
}

// Stable document IDs, not public slugs. Resolve titles and current URLs only
// from published content: a renamed or retired article cannot leave an old URL.
export const readingByService: Partial<Record<OfferSlug, { article: string; work: string }>> = {
  "strategie-editoriale": { article: "calendrier-editorial-campagne-lancement", work: "investir-au-benin" },
  "communication-digitale": { article: "cas-client-coworking-cotonou", work: "wegal-space" },
  "creation-contenus": { article: "audit-linkedin-instagram-message", work: "women-it" },
  "identite-visuelle": { article: "brief-identite-visuelle-logo-charte", work: "slingshot" },
};
