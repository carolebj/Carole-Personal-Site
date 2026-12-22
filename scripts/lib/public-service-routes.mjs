export const publicServiceSlugs = [
  "strategie-editoriale",
  "communication-digitale",
  "creation-contenus",
  "identite-visuelle",
  "conseil-accompagnement-ia",
];

export const publicServiceAliases = {
  "editorial-strategy": "strategie-editoriale",
  "digital-communication": "communication-digitale",
  "direction-social-media": "communication-digitale",
  "social-media-direction": "communication-digitale",
  "creation-contenu": "creation-contenus",
  "content-creation": "creation-contenus",
  "graphic-design": "identite-visuelle",
  "visual-identity": "identite-visuelle",
  "design-graphique": "identite-visuelle",
  "ai-advisory": "conseil-accompagnement-ia",
  "ai-advisory-for-communications": "conseil-accompagnement-ia",
};

export function normalizePublicServiceSlug(slug) {
  return publicServiceAliases[slug] ?? slug;
}
