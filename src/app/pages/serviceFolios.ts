import { normalizeSlug, SERVICE_SLUG_ALIASES } from "../routing/resolveBySlug";

type Note = {
  benefit: string;
  examples: { label: string; title: string; body: string; link?: [string,string] }[];
  outcomes: [string, string][];
};

type Folio = { image: string; fr: Note; en: Note };

const wegal = "https://fr.linkedin.com/posts/wegal-space_wegalspace-coworkingbenin-networking-activity-7367239433928073216-TATX";
const profile = "https://womenintech.bj/membre/tonoukouen-medessoua-carole/";
const invitation = "https://fr.linkedin.com/posts/investir-au-b%C3%A9nin_%C3%AAtes-vous-entrepreneur-ou-souhaitez-vous-activity-7214348639916224512-Fkpn";
const banner = "https://www.behance.net/gallery/168908205/Banniere-Facebook-Divine-shoes";
const thumbnail = "https://www.behance.net/gallery/192011713/Miniature-youtube";
const slingshot = "https://www.behance.net/gallery/189934439/Slingshot-logo";
const museard = "https://www.behance.net/gallery/168907447/Logo-Museard";

// Companion editorial spreads, never a substitute for the CMS catalogue.
// Only resolved, visible services get a spread. Images illustrate the discipline,
// not a client's original artwork. Links lead to the actual work or context.
const folios: Record<string, Folio> = {
  "strategie-editoriale": {
    image: "strategie",
    fr: {
      benefit: "Vous avez beaucoup à dire. Je vous aide à choisir les sujets qui méritent une place dans votre calendrier et le ton juste pour en parler.",
      examples: [
        { label: "Wegal Space", title: "Calendrier éditorial", body: "Chez Wegal Space, je préparais les sujets pour Facebook, LinkedIn, le blog et la newsletter.", link: ["Voir la publication", wegal] },
        { label: "Exemple de méthode", title: "Un petit déjeuner entre coworkers", body: "Sur LinkedIn, je raconterais la rencontre. Dans la newsletter, je retiendrais un conseil utile aux personnes qui n’ont pas pu venir." },
      ],
      outcomes: [
        ["Vos sujets", "Une sélection de thèmes tirés des questions que vos clients vous posent vraiment."],
        ["Votre voix", "Des exemples de formulations pour que toute l’équipe puisse écrire dans le même esprit."],
        ["Votre calendrier", "Un fil conducteur qui relie chaque sujet à un public, un format et un moment."],
      ],
    },
    en: {
      benefit: "You have plenty to say. I help you decide what deserves a place in your calendar and find the right voice for it.",
      examples: [
        { label: "Wegal Space", title: "Editorial calendar", body: "At Wegal Space I planned content for Facebook, LinkedIn, the blog and the newsletter.", link: ["View the post", wegal] },
        { label: "Illustrative example", title: "A coworking breakfast", body: "On LinkedIn I’d tell the story of the gathering. In the newsletter I’d share a tip for people who missed it." },
      ],
      outcomes: [
        ["Topics", "A set of themes drawn from questions your customers actually ask."],
        ["Voice", "Writing samples that help everyone on the team sound like the same brand."],
        ["Calendar", "A plan that matches each topic with its audience, format and timing."],
      ],
    },
  },
  "communication-digitale": {
    image: "communication",
    fr: {
      benefit: "Du premier message à la dernière relance, je coordonne vos publications et les échanges avec votre communauté pour que chacun sache comment participer.",
      examples: [
        { label: "Investir au Bénin", title: "Vendredi de l’Entrepreneur", body: "J’ai animé les réseaux et créé des visuels pour Investir au Bénin. Cette invitation présente les intervenantes et les sujets abordés avant de proposer une inscription.", link: ["Voir l’invitation", invitation] },
        { label: "Wegal Space", title: "La vie du coworking", body: "Je coordonnais les publications sur plusieurs canaux. Ce retour sur un petit déjeuner montre comment faire découvrir le lieu à travers ses membres.", link: ["Lire le compte rendu", wegal] },
      ],
      outcomes: [
        ["Avant", "Un calendrier partagé qui précise ce qu’il faut annoncer, à qui et sur quel canal."],
        ["Pendant", "Des publications coordonnées et des réponses aux questions qui reviennent dans les échanges."],
        ["Après", "Un bilan de campagne pour décider des messages à reprendre et des formats à revoir."],
      ],
    },
    en: {
      benefit: "From the first announcement to the final reminder, I coordinate posts and community conversations so people know how to take part.",
      examples: [
        { label: "Investir au Bénin", title: "Vendredi de l’Entrepreneur", body: "I managed social channels and designed graphics for Investir au Bénin. This invitation introduces the speakers and topics before asking people to register.", link: ["View the invitation", invitation] },
        { label: "Wegal Space", title: "Life at a coworking space", body: "I coordinated posts across channels. This breakfast recap introduces the space through the people who use it.", link: ["Read the recap", wegal] },
      ],
      outcomes: [
        ["Before", "A shared calendar of announcements, audiences and channels."],
        ["During", "Coordinated posts and answers to the questions your community keeps asking."],
        ["After", "A campaign review to decide which messages to keep and which formats to rethink."],
      ],
    },
  },
  "creation-contenus": {
    image: "contenus",
    fr: {
      benefit: "Vous m’apportez un entretien, une idée ou des notes en vrac. J’en tire un article, un visuel ou un script qui donne envie de s’arrêter.",
      examples: [
        { label: "Divine Shoes", title: "Bannière Facebook", body: "Sur une couverture de page, la composition doit laisser de la place à la photo de profil et rester lisible sur mobile.", link: ["Voir la bannière", banner] },
        { label: "YouTube", title: "Miniature vidéo", body: "La miniature doit annoncer le sujet en un coup d’œil, même au milieu des autres vidéos suggérées.", link: ["Voir la miniature", thumbnail] },
      ],
      outcomes: [
        ["L’angle", "Le point de départ de l’article ou la première phrase qui donne envie de faire défiler le carrousel."],
        ["Le contenu", "Un texte rédigé, un script à tourner ou une composition graphique, selon le projet."],
        ["Les variantes", "Des accroches, des légendes et des formats adaptés à chaque canal retenu."],
      ],
    },
    en: {
      benefit: "Bring me an interview, a rough idea or a page of notes. I’ll turn it into an article, visual or script worth stopping for.",
      examples: [
        { label: "Divine Shoes", title: "Facebook cover", body: "A cover needs room for the profile picture and a composition that reads well on mobile.", link: ["See the cover", banner] },
        { label: "YouTube", title: "Video thumbnail", body: "The image needs to convey the subject at a glance among other suggested videos.", link: ["See the thumbnail", thumbnail] },
      ],
      outcomes: [
        ["The angle", "An opening for your article or a line that draws people into a carousel."],
        ["The piece", "Finished copy, a script ready to shoot or a graphic, depending on the project."],
        ["Adaptations", "Headlines, captions and formats tailored to the channels you choose."],
      ],
    },
  },
  "audit-consulting": {
    image: "audit",
    fr: {
      benefit: "Vous publiez régulièrement, mais les demandes se font rares. Je regarde le chemin entre vos contenus et la prise de contact pour repérer ce qui mérite de changer en premier.",
      examples: [
        { label: "Investir au Bénin", title: "Suivi des campagnes", body: "Je suivais les performances des campagnes pour déterminer quelles publications ajuster.", link: ["Voir mon parcours", profile] },
        { label: "Exemple de diagnostic", title: "Des clics, peu d’inscriptions", body: "Avant de changer le visuel, je vérifierais sur téléphone si la date, le lieu et le formulaire sont faciles à trouver." },
      ],
      outcomes: [
        ["Les constats", "Une lecture commentée de vos profils, de vos publications et du parcours qui suit le clic."],
        ["Les priorités", "Des corrections classées selon leur effet attendu et l’effort qu’elles demandent."],
        ["Le suivi", "Pour chaque changement important, un signe à surveiller pour savoir s’il est utile."],
      ],
    },
    en: {
      benefit: "You post regularly, but enquiries are few and far between. I follow the path from your content to your contact form and help you decide what to fix first.",
      examples: [
        { label: "Investir au Bénin", title: "Campaign monitoring", body: "I tracked campaign performance to decide which posts to adjust.", link: ["View my background", profile] },
        { label: "Illustrative example", title: "Clicks but few registrations", body: "Before changing the artwork I’d check how easy it is to find the date, venue and form on a phone." },
      ],
      outcomes: [
        ["Findings", "An annotated review of your profiles, posts and the steps that follow a click."],
        ["Priorities", "Changes ranked by likely impact and how much work they take."],
        ["Follow-up", "A way to tell whether each major change is helping."],
      ],
    },
  },
  "identite-visuelle": {
    image: "identite",
    fr: {
      benefit: "Votre marque doit rester reconnaissable sur une enseigne comme dans un tout petit avatar. Je dessine le signe et les repères qui relient vos supports.",
      examples: [
        { label: "Portfolio · Logotype", title: "Slingshot", body: "Un logo à observer en petit format : quelle silhouette reconnaît-on encore dans un avatar ?", link: ["Voir sur Behance", slingshot] },
        { label: "Portfolio · Logotype", title: "Museard", body: "Un autre regard sur le mot-symbole : quel rôle jouent la forme et l’espacement des lettres dans la reconnaissance du nom ?", link: ["Voir sur Behance", museard] },
      ],
      outcomes: [
        ["Le signe", "Un logo et les variantes dont vous avez besoin pour les petits et les grands formats."],
        ["L’univers visuel", "Des couleurs et des typographies à associer sur vos supports imprimés et numériques."],
        ["Le guide", "Des règles simples et des exemples pour garder le même fil d’un support à l’autre."],
      ],
    },
    en: {
      benefit: "Your brand should feel familiar on a shopfront and in a tiny avatar. I design the mark and the visual cues that connect the two.",
      examples: [
        { label: "Portfolio · Logo", title: "Slingshot", body: "Look at the mark at avatar size. Which shapes are still recognisable?", link: ["View on Behance", slingshot] },
        { label: "Portfolio · Logo", title: "Museard", body: "How do letter shapes and spacing help us recognise a name?", link: ["View on Behance", museard] },
      ],
      outcomes: [
        ["The mark", "A logo and the variations you need at different sizes."],
        ["The visual language", "Colours and typefaces that work together in print and on screen."],
        ["The guide", "Clear rules and examples to help you keep each application consistent."],
      ],
    },
  },
};

export function serviceFolio(slug: string, language: string) {
  const key = normalizeSlug(slug, SERVICE_SLUG_ALIASES);
  if (!key || !Object.prototype.hasOwnProperty.call(folios, key)) return undefined;
  const folio = folios[key];
  return { ...folio[language.startsWith("en") ? "en" : "fr"], image: folio.image };
}
