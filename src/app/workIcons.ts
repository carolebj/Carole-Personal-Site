import {
  CalendarDaysIcon, CameraIcon, ChartBarIcon, GlobeAltIcon, MegaphoneIcon,
  MicrophoneIcon, NewspaperIcon, PencilSquareIcon, SparklesIcon, VideoCameraIcon,
} from "@heroicons/react/24/outline";

export const workIcons = [
  { value: "forum-metiers-communication", label: "Micro", Icon: MicrophoneIcon, terms: "radio forum podcast événementielle interview conférences" },
  { value: "fellowship-open-dev-local", label: "Globe", Icon: GlobeAltIcon, terms: "web digital digitale fellowship international internet" },
  { value: "women-it", label: "Vidéo", Icon: VideoCameraIcon, terms: "film tournage caméra video" },
  { value: "investir-au-benin", label: "Graphique", Icon: ChartBarIcon, terms: "analyse résultats données investir statistiques performance" },
  { value: "slingshot", label: "Crayon", Icon: PencilSquareIcon, terms: "design logo illustration graphisme slingshot" },
  { value: "wegal-space", label: "Calendrier", Icon: CalendarDaysIcon, terms: "planning coordination organisation wegal" },
  { value: "pawpy", label: "Étoiles", Icon: SparklesIcon, terms: "identité visuelle branding pawpy" },
  { value: "camera", label: "Photo", Icon: CameraIcon, terms: "photographie portrait photos" },
  { value: "press", label: "Journal", Icon: NewspaperIcon, terms: "article rédaction blog presse newsletter" },
  { value: "campaign", label: "Mégaphone", Icon: MegaphoneIcon, terms: "campagne publicité réseaux sociaux promotion" },
];

export function normaliseTerms(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function suggestWorkIcon(text: string) {
  const words = normaliseTerms(text).split(/[^a-z0-9]+/).filter(word => word.length >= 3);
  return workIcons.map(item => {
    const terms = normaliseTerms(item.label + " " + item.terms).split(" ");
    return { item, score: words.filter(word => terms.includes(word)).length };
  }).filter(match => match.score).sort((a, b) => b.score - a.score)[0]?.item;
}
