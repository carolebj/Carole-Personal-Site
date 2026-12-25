// Schema-driven content model for the custom admin dashboard.
//
// This file is the single source of truth for what an editor can manage.
// Forms in the dashboard are generated from these definitions, so extending
// the CMS means editing this file, not building new screens.
//
// Field types are intentionally close to the existing `src/cms/types.ts`
// shapes so the same view-model adapters keep working once the data source
// moves from mock storage to a real backend.

export type FieldType =
  | "text"
  | "slug"
  | "boolean"
  | "date"
  | "url"
  | "email"
  | "select"
  | "tags"
  | "localizedString"
  | "localizedText"
  | "localizedRichText"
  | "localizedList"
  | "image"
  | "group";

export type SelectOption = { value: string; label: string };

export type FieldDef = {
  name: string;
  label: string;
  type: FieldType;
  blogTools?: boolean;
  help?: string;
  placeholder?: string;
  options?: SelectOption[];
  /** Non-empty selection used when an older document omits this field. */
  defaultOption?: string;
  fields?: FieldDef[];
  required?: boolean;
  validation?: "slug" | "url" | "email" | "date";
};

export type IconKey =
  | "home"
  | "about"
  | "services"
  | "blog"
  | "testimonial"
  | "resource"
  | "community"
  | "book"
  | "reference"
  | "cv"
  | "settings";

export type ContentType = {
  name: string;
  kind: "collection" | "singleton";
  label: string;
  labelSingular: string;
  description: string;
  icon: IconKey;
  group: "content" | "settings";
  /** Optional sub-section header rendered in the sidebar above this type. */
  section?: string;
  titleField: string;
  subtitleField?: string;
  publishLocales: "bilingual" | "fr";
  preview: "page" | "context";
  fields: FieldDef[];
};

const localizedString = (name: string, label: string, extra: Partial<FieldDef> = {}): FieldDef => ({
  name,
  label,
  type: "localizedString",
  ...extra,
});

const requiredLocalizedString = (
  name: string,
  label: string,
  extra: Partial<FieldDef> = {},
): FieldDef => localizedString(name, label, { required: true, ...extra });

const seoPage = (name: string, label: string): FieldDef => ({
  name,
  label,
  type: "group",
  fields: [
    localizedString("title", "Titre"),
    { name: "description", label: "Description", type: "localizedText" },
  ],
});

const proseBlock = (name: string, label: string): FieldDef => ({
  name,
  label,
  type: "group",
  fields: [
    localizedString("label", "Sur-titre"),
    { name: "paragraphs", label: "Paragraphes", type: "localizedList" },
  ],
});

export const contentTypes: ContentType[] = [
  {
    name: "homePage",
    kind: "singleton",
    label: "Page d'accueil",
    labelSingular: "Page d'accueil",
    description: "Hero, manifeste, à propos et titres des sections services, témoignages et contact.",
    icon: "home",
    group: "content",
    titleField: "hero.title",
    publishLocales: "bilingual",
    preview: "page",
    fields: [
      {
        name: "hero",
        label: "Hero",
        type: "group",
        fields: [
          localizedString("eyebrow", "Sur-titre"),
          requiredLocalizedString("title", "Titre"),
          localizedString("accent", "Mot accentué"),
          localizedString("titleEnd", "Fin du titre"),
          { name: "description", label: "Description", type: "localizedText" },
          localizedString("primaryCta", "Bouton principal"),
          localizedString("secondaryCta", "Bouton secondaire"),
          { name: "portrait", label: "Portrait", type: "image" },
        ],
      },
      {
        name: "manifesto",
        label: "Manifeste",
        type: "group",
        fields: [
          localizedString("title", "Titre"),
          localizedString("accent", "Mot accentué"),
          { name: "body", label: "Texte", type: "localizedRichText" },
        ],
      },
      {
        name: "about",
        label: "À propos",
        type: "group",
        fields: [
          localizedString("title", "Titre"),
          localizedString("accent", "Mot accentué"),
          { name: "body", label: "Texte", type: "localizedRichText" },
          { name: "image", label: "Image", type: "image" },
        ],
      },
      {
        name: "servicesSection",
        label: "Section services (accueil)",
        type: "group",
        fields: [
          localizedString("titleAccent", "Titre — mot accentué"),
          localizedString("titleRest", "Titre — suite"),
          { name: "subtitle", label: "Sous-titre", type: "localizedText" },
        ],
      },
      {
        name: "testimonialsSection",
        label: "Section témoignages (accueil)",
        type: "group",
        fields: [
          localizedString("eyebrow", "Sur-titre"),
          localizedString("titleStart", "Titre — début"),
          localizedString("titleAccent", "Titre — mot accentué"),
        ],
      },
      {
        name: "contactSection",
        label: "Section contact (accueil)",
        type: "group",
        fields: [
          localizedString("eyebrow", "Sur-titre"),
          localizedString("titleStart", "Titre — début"),
          localizedString("titleAccent", "Titre — mot accentué"),
          { name: "description", label: "Description", type: "localizedText" },
          localizedString("meetingLink", "Lien rendez-vous"),
        ],
      },
    ],
  },
  {
    name: "aboutPage",
    kind: "singleton",
    label: "Page À propos",
    labelSingular: "Page À propos",
    description: "Contenu éditorial de la page /about.",
    icon: "about",
    group: "content",
    titleField: "hero.title",
    publishLocales: "bilingual",
    preview: "page",
    fields: [
      {
        name: "hero",
        label: "En-tête",
        type: "group",
        fields: [
          requiredLocalizedString("title", "Titre"),
          { name: "subtitle", label: "Sous-titre", type: "localizedText" },
        ],
      },
      { name: "image", label: "Photo", type: "image" },
      localizedString("imageAlt", "Texte alternatif de la photo"),
      {
        name: "identity",
        label: "Qui je suis",
        type: "group",
        fields: [
          localizedString("label", "Sur-titre"),
          localizedString("greeting", "Accroche"),
          localizedString("role", "Rôle"),
          { name: "paragraphs", label: "Paragraphes", type: "localizedList" },
        ],
      },
      proseBlock("support", "Comment je vous accompagne"),
      proseBlock("value", "Ce que cela change pour vous"),
      {
        name: "closing",
        label: "Conclusion",
        type: "group",
        fields: [{ name: "paragraphs", label: "Paragraphes", type: "localizedList" }],
      },
      {
        name: "ctaBand",
        label: "Bandeau d'appel à l'action",
        type: "group",
        fields: [
          localizedString("title", "Titre"),
          { name: "subtitle", label: "Sous-titre", type: "localizedText" },
          localizedString("ctaPrimary", "Bouton principal"),
          localizedString("ctaSecondary", "Bouton secondaire"),
        ],
      },
    ],
  },
  {
    name: "service",
    kind: "collection",
    label: "Services",
    labelSingular: "Service",
    description: "Les prestations présentées sur le site.",
    icon: "services",
    group: "content",
    section: "Services",
    titleField: "title",
    subtitleField: "accent",
    publishLocales: "bilingual",
    preview: "page",
    fields: [
      {
        name: "slug",
        label: "Identifiant URL",
        type: "slug",
        help: "Utilisé dans l'adresse /services/…",
        required: true,
        validation: "slug",
      },
      {
        name: "featured",
        label: "Offre en vogue",
        type: "boolean",
        help: "Une seule offre peut être mise en vogue. Elle bénéficie d'un bloc éditorial renforcé sur la page Services.",
      },
      requiredLocalizedString("title", "Titre"),
      localizedString("accent", "Accroche courte"),
      { name: "description", label: "Description", type: "localizedText" },
      { name: "detailIntro", label: "Intro de la page détail", type: "localizedText" },
      { name: "presentation", label: "Présentation", type: "localizedRichText" },
      { name: "metricValue", label: "Chiffre clé", type: "text", placeholder: "+120%" },
      localizedString("metricLabel", "Légende du chiffre"),
      { name: "bullets", label: "Points clés", type: "localizedList" },
      { name: "whatIsIncluded", label: "Ce qui est inclus", type: "localizedList" },
      { name: "targetAudience", label: "Pour qui", type: "localizedList" },
      { name: "concreteApplications", label: "Applications concrètes", type: "localizedList" },
      {
        name: "caseStudy",
        label: "Étude de cas",
        type: "group",
        fields: [
          localizedString("title", "Titre"),
          { name: "description", label: "Description", type: "localizedText" },
        ],
      },
    ],
  },
  {
    name: "blogPost",
    kind: "collection",
    label: "Articles du blog",
    labelSingular: "Article",
    description: "Les articles éditoriaux.",
    icon: "blog",
    group: "content",
    titleField: "title",
    subtitleField: "category",
    publishLocales: "bilingual",
    preview: "page",
    fields: [
      { name: "slug", label: "Identifiant URL", type: "slug", required: true, validation: "slug" },
      requiredLocalizedString("title", "Titre"),
      { name: "excerpt", label: "Extrait", type: "localizedText", required: true },
      localizedString("category", "Catégorie", {
        help: "Libellé affiché sur l'article et dans les filtres du blog (ex. Stratégie, Organisation).",
      }),
      { name: "publishedAt", label: "Date de publication", type: "date" },
      { name: "originDate", label: "Date d’origine", type: "date", help: "Date du sujet ou du texte initial. Sans cette date, le blog affiche la date de publication." },
      { name: "revisionDate", label: "Dernière mise à jour éditoriale", type: "date", help: "À renseigner après une révision du contenu." },
      localizedString("readingTime", "Temps de lecture", { placeholder: "5 min" }),
      { name: "featured", label: "Mettre en avant", type: "boolean" },
      { name: "coverImage", label: "Image de couverture", type: "image" },
      { name: "body", label: "Contenu", blogTools: true, type: "localizedRichText", required: true },
      { name: "takeaways", label: "À retenir", type: "localizedList" },
    ],
  },
  {
    name: "testimonial",
    kind: "collection",
    label: "Témoignages",
    labelSingular: "Témoignage",
    description: "Les avis clients affichés sur le site.",
    icon: "testimonial",
    group: "content",
    titleField: "name",
    subtitleField: "role",
    publishLocales: "fr",
    preview: "context",
    fields: [
      { name: "name", label: "Nom", type: "text", required: true },
      localizedString("role", "Rôle / entreprise"),
      { name: "quote", label: "Citation", type: "localizedText", required: true },
      { name: "portrait", label: "Portrait", type: "image" },
    ],
  },
  // Carnet · Ressources & communautés — deux types distincts.
  // Le type est implicite selon le menu : inutile de le choisir.
  {
    name: "resource",
    kind: "collection",
    label: "Ressources",
    labelSingular: "Ressource",
    description: "Plateformes et outils éditoriaux référencés dans le carnet.",
    icon: "resource",
    group: "content",
    section: "Ressources & communautés",
    titleField: "title",
    publishLocales: "fr",
    preview: "context",
    fields: [
      requiredLocalizedString("title", "Titre"),
      {
        name: "categories",
        label: "Filtres thématiques",
        type: "tags",
        help: "Sélectionne un ou plusieurs filtres visibles sur la page.",
        options: [
          { value: "Veille & inspiration", label: "Veille & inspiration" },
          { value: "Social media", label: "Social media" },
          { value: "Femmes & numérique", label: "Femmes & numérique" },
        ],
      },
      { name: "description", label: "Description", type: "localizedText" },
      { name: "url", label: "Lien", type: "url", validation: "url" },
      { name: "image", label: "Visuel", type: "image" },
    ],
  },
  {
    name: "community",
    kind: "collection",
    label: "Communautés",
    labelSingular: "Communauté",
    description: "Communautés africaines référencées dans le carnet.",
    icon: "community",
    group: "content",
    section: "Ressources & communautés",
    titleField: "title",
    publishLocales: "fr",
    preview: "context",
    fields: [
      requiredLocalizedString("title", "Titre"),
      {
        name: "categories",
        label: "Filtres thématiques",
        type: "tags",
        help: "Sélectionne un ou plusieurs filtres visibles sur la page.",
        options: [
          { value: "Veille & inspiration", label: "Veille & inspiration" },
          { value: "Social media", label: "Social media" },
          { value: "Femmes & numérique", label: "Femmes & numérique" },
        ],
      },
      { name: "description", label: "Description", type: "localizedText" },
      { name: "url", label: "Lien", type: "url", validation: "url" },
      { name: "image", label: "Visuel", type: "image" },
    ],
  },
  // Carnet · Lectures & références — deux types distincts.
  {
    name: "book",
    kind: "collection",
    label: "Ouvrages recommandés",
    labelSingular: "Ouvrage",
    description: "Livres repères cités dans la page Lectures & références.",
    icon: "book",
    group: "content",
    section: "Lectures & références",
    titleField: "title",
    subtitleField: "author",
    publishLocales: "fr",
    preview: "context",
    fields: [
      requiredLocalizedString("title", "Titre"),
      { name: "author", label: "Auteur", type: "text", required: true },
      { name: "date", label: "Année", type: "text", placeholder: "2024" },
      { name: "description", label: "Description", type: "localizedText" },
      { name: "url", label: "Lien Google Books", type: "url", validation: "url" },
      { name: "image", label: "Couverture", type: "image" },
    ],
  },
  {
    name: "reference",
    kind: "collection",
    label: "Articles & newsletters",
    labelSingular: "Référence",
    description: "Newsletters et articles cités dans la page Lectures & références.",
    icon: "reference",
    group: "content",
    section: "Lectures & références",
    titleField: "title",
    subtitleField: "author",
    publishLocales: "fr",
    preview: "context",
    fields: [
      requiredLocalizedString("title", "Titre"),
      { name: "author", label: "Auteur / source", type: "text", required: true },
      localizedString("typeLabel", "Type affiché", { placeholder: "Newsletter" }),
      {
        name: "cardStyle",
        label: "Style de carte",
        type: "select",
        options: [
          { value: "standard", label: "Carte standard" },
          { value: "pinned", label: "Note épinglée" },
        ],
      },
      { name: "description", label: "Description", type: "localizedText" },
      { name: "url", label: "Lien", type: "url", validation: "url" },
    ],
  },
  {
    name: "cvPage",
    kind: "singleton",
    label: "En-tête CV",
    labelSingular: "En-tête CV",
    description: "Sur-titre, nom, rôle et introduction du curriculum vitæ.",
    icon: "cv",
    group: "content",
    section: "CV",
    titleField: "lastName",
    publishLocales: "bilingual",
    preview: "page",
    fields: [
      localizedString("eyebrow", "Sur-titre"),
      { name: "firstName", label: "Prénom", type: "text", placeholder: "Carole", required: true },
      { name: "lastName", label: "Nom", type: "text", placeholder: "Tonoukouen", required: true },
      localizedString("role", "Titre / rôle"),
      { name: "summary", label: "Introduction", type: "localizedText", required: true },
      {
        name: "contacts",
        label: "Coordonnées",
        type: "group",
        fields: [
          { name: "email", label: "Email", type: "email", validation: "email" },
          { name: "phone", label: "Téléphone", type: "text" },
          localizedString("location", "Localisation"),
          localizedString("portfolioLabel", "Libellé Behance"),
          { name: "portfolioUrl", label: "Lien Behance", type: "url", validation: "url" },
        ],
      },
    ],
  },
  {
    name: "workProject",
    kind: "collection",
    label: "Réalisations",
    labelSingular: "Réalisation",
    description: "Réordonnez les fiches pour les classer dans chaque sélection. Les projets à la une précèdent la liste générale.",
    icon: "services",
    group: "content",
    section: "Portfolio",
    titleField: "title",
    subtitleField: "discipline",
    publishLocales: "bilingual",
    preview: "context",
    fields: [
      requiredLocalizedString("title", "Projet"),
      { name: "slug", label: "Identifiant URL", type: "slug", required: true, validation: "slug" },
      { name: "headline", label: "À la une des réalisations", type: "boolean", help: "Désactivez pour replacer la fiche dans la liste générale." },
      { name: "featured", label: "Afficher sur l’accueil", type: "boolean" },
      { name: "tone", label: "Couleur de la une et du motif", type: "select", options: [
        { value: "rose", label: "Rose" }, { value: "peach", label: "Pêche" },
      ] },
      { name: "bricks", label: "Afficher le motif de briques", type: "boolean" },
      { name: "icon", label: "Illustration", type: "text" },
      requiredLocalizedString("discipline", "Domaine"),
      { name: "summary", label: "Résumé de la carte", type: "localizedText", required: true },
      { name: "context", label: "Contexte", type: "localizedText", required: true },
      { name: "contribution", label: "Mon rôle", type: "localizedText", required: true },
      ...[1, 2, 3].map((i): FieldDef => ({
        name: `phase${i}`, label: `Section complémentaire ${i}`, type: "group",
        fields: [localizedString("title", "Titre"), { name: "paragraphs", label: "Paragraphes", type: "localizedList" }],
      })),
      { name: "actions", label: "Actions", type: "localizedList" },
      { name: "source", label: "Lien de référence", type: "url", validation: "url" },
      localizedString("sourceLabel", "Libellé du lien"),
    ],
  },
  {
    name: "cvSection",
    kind: "collection",
    label: "Rubriques du CV",
    labelSingular: "Élément du CV",
    description: "Le site et les PDF utilisent les mêmes fiches publiées. Classez les éléments dans chaque rubrique.",
    icon: "cv",
    group: "content",
    section: "CV",
    titleField: "title",
    subtitleField: "organization",
    publishLocales: "bilingual",
    preview: "context",
    fields: [
      { name: "category", label: "Rubrique", type: "select", required: true, options: [
        { value: "experience", label: "Expérience" }, { value: "education", label: "Formation" },
        { value: "skill", label: "Groupe de compétences" }, { value: "language", label: "Langue et niveau" },
        { value: "award", label: "Distinction" }, { value: "volunteer", label: "Bénévolat" },
      ] },
      requiredLocalizedString("title", "Intitulé"),
      { name: "organization", label: "Organisation", type: "text" },
      localizedString("school", "Établissement"),
      localizedString("period", "Période ou année"),
      { name: "highlights", label: "Missions ou compétences", type: "localizedList" },
      localizedString("campaign", "Campagne"),
      { name: "description", label: "Description ou organisme qui décerne la distinction", type: "localizedText" },
      { name: "metrics", label: "Résultats", type: "localizedList", help: "Une mesure par ligne, par exemple 40 | inscriptions en un mois" },
      { name: "workSlug", label: "Identifiant du projet associé", type: "text" },
      localizedString("region", "Région et classement"),
      localizedString("support", "Soutiens"),
      { name: "certificate", label: "Lien de la photo du certificat", type: "text", help: "Adresse HTTPS ou chemin /certificates/" },
      { name: "href", label: "Site de l’association", type: "url", validation: "url" },
    ],
  },
  {
    name: "cvEntry",
    kind: "collection",
    label: "Archives CV (hors ligne)",
    labelSingular: "Entrée de CV",
    description: "Anciennes fiches conservées pour référence. Utilisez Rubriques du CV pour modifier le site et les PDF.",
    icon: "cv",
    group: "content",
    section: "CV",
    titleField: "title",
    subtitleField: "organization",
    publishLocales: "fr",
    preview: "context",
    fields: [
      requiredLocalizedString("title", "Intitulé"),
      {
        name: "category",
        label: "Catégorie",
        type: "select",
        required: true,
        options: [
          { value: "experience", label: "Expérience" },
          { value: "education", label: "Formation" },
          { value: "skill", label: "Compétence" },
          { value: "language", label: "Langue" },
          { value: "achievement", label: "Réalisation" },
        ],
      },
      { name: "organization", label: "Organisation", type: "text" },
      localizedString("period", "Période", { placeholder: "2022 – 2024" }),
      { name: "description", label: "Description", type: "localizedText" },
      { name: "highlights", label: "Points forts", type: "localizedList" },
    ],
  },
  {
    name: "siteSettings",
    kind: "singleton",
    label: "Réglages du site",
    labelSingular: "Réglages du site",
    description: "Nom, SEO global, métadonnées par page, email et réseaux sociaux.",
    icon: "settings",
    group: "settings",
    titleField: "title",
    publishLocales: "bilingual",
    preview: "page",
    fields: [
      requiredLocalizedString("title", "Nom du site"),
      {
        name: "seasonalFooter",
        label: "Second volet du pied de page",
        type: "group",
        fields: [
          {
            name: "mode",
            type: "select",
            label: "Décor",
            defaultOption: "auto",
            options: [
              { value: "auto", label: "Automatique" },
              { value: "christmas", label: "Cotonou sous la neige" },
              { value: "standard", label: "Vagues habituelles" },
            ],
            help: "Ce choix s’applique au second volet du pied de page et aux décorations du site. En mode automatique, Noël apparaît du 15 décembre au 1er janvier inclus, à l’heure de Cotonou.",
          },
          localizedString("line1", "Message de Noël : première ligne", { placeholder: "Un peu de magie." }),
          localizedString("line2", "Message de Noël : suite", {
            placeholder: "Beaucoup de belles choses à venir.",
            help: "Privilégiez deux phrases courtes. Une ligne vide reprend le texte par défaut dans la langue de la page.",
          }),
        ],
      },
      { name: "description", label: "Description par défaut (SEO)", type: "localizedText" },
      {
        name: "siteUrl",
        label: "URL du site",
        type: "url",
        help: "Base pour le canonical et le partage social (ex. https://www.carolebj.com).",
        placeholder: "https://www.carolebj.com",
        validation: "url",
      },
      { name: "ogImage", label: "Image de prévisualisation des liens", type: "image" },
      {
        name: "seoPages",
        label: "SEO par page",
        type: "group",
        fields: [
          seoPage("home", "Accueil"),
          seoPage("about", "À propos"),
          seoPage("services", "Services"),
          seoPage("blog", "Blog"),
          seoPage("contact", "Contact"),
          seoPage("cv", "CV"),
          seoPage("carnetResources", "Carnet · Ressources & communautés"),
          seoPage("carnetReadings", "Carnet · Lectures & références"),
        ],
      },
      { name: "contactEmail", label: "Email de contact", type: "email", validation: "email" },
      { name: "behance", label: "Behance (URL)", type: "url", validation: "url" },
      { name: "linkedin", label: "LinkedIn (URL)", type: "url", validation: "url" },
    ],
  },
];

export function getContentType(name: string): ContentType | undefined {
  return contentTypes.find((type) => type.name === name);
}
