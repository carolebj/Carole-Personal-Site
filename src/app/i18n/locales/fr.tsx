import type { WorkCopy, WorkProject } from "../../portfolioWork";

const aiSupport = [
  {
    title: "Conseil personnalisé en IA",
    need: "Comment rédiger avec l’IA sans perdre le ton qui vous distingue ?",
    method: "Je compare un texte de référence avec un brouillon généré par l’IA. Ensemble, nous repérons les mots et les tournures à garder, puis nous testons de nouvelles consignes sur une publication LinkedIn ou une newsletter.",
    result: "Vous repartirez avec un modèle de prompt adapté au ton recherché et une grille de relecture pour vos prochains textes.",
  },
  {
    title: "Audit des usages de l’IA",
    need: "Vous utilisez déjà l’IA. Pour quelles tâches vous aide-t-elle vraiment ?",
    method: "J’examine comment vous préparez, adaptez et validez vos contenus. Je repère les tâches où l’IA vous aide, celles qui demandent trop de corrections et les étapes où une vérification humaine manque.",
    result: "Vous recevrez un diagnostic des usages à conserver, à ajuster ou à écarter, avec une liste d’actions classées par priorité.",
  },
  {
    title: "Accompagnement au changement",
    need: "Comment intégrer l’IA à votre travail quotidien, en autonomie ou en équipe ?",
    method: "Je vous aide à définir des règles d’utilisation responsable de l’IA. Nous les testons sur une campagne ou une newsletter : quelles tâches confier à l’IA, quelles sources vérifier et comment valider le contenu avant publication ?",
    result: "Vous disposerez d’une méthode de travail et d’un plan de mise en œuvre. Si vous travaillez à plusieurs, une charte IA précisera aussi les responsabilités de chacun.",
  },
];

const fr = {
  a11y: {
    skipToContent: "Aller au contenu principal",
  },

  homeEditorial: {
    viewCv: "Consulter mon CV",
    seeWork: "Voir les réalisations",
    recommendations: "Recommandations",
    selectRecommendation: "Afficher cette recommandation · {{name}}",
    teaserExamples: [
      {
        role: "Responsable de campagne",
        quote: "Carole a mis de l’ordre dans nos contenus de campagne. On savait quoi publier, sur quel canal et à quel moment.",
      },
      {
        role: "Directrice de la communication",
        quote: "Les textes en français et en anglais avaient le même ton. Chaque version se lisait naturellement.",
      },

      { role: "Responsable éditoriale", quote: "Carole a trouvé les mots justes pour nos messages et nous a aidés à structurer les contenus de la prochaine saison." },
      { role: "Coordinateur de programme", quote: "Les échanges étaient clairs du début à la fin. Nous avions une ligne commune et des supports faciles à partager." },
    ],
    teaserRecommendation: "Aperçu flouté",
    pauseRecommendations: "Mettre le carrousel en pause",
    resumeRecommendations: "Relancer le carrousel",
    latestArticles: "Derniers articles du blog",
    allArticles: "Voir tous les articles",
  },

  work: {
    intro: "Des projets de communication digitale et de création graphique, avec le contexte et ma contribution à chacun.",
    seeAll: "Voir tous les travaux",
    viewProject: "Voir le projet",
    back: "Tous les travaux",
    context: "Le contexte",
    contribution: "Mon rôle",
    actions: "Ce que j’ai fait",
    reference: "Publication liée",
    projects: {
      "forum-metiers-communication": {
        title: "Forum des métiers de la communication",
        discipline: "Coordination événementielle",
        summary: "Des visites dans les écoles à la couverture en direct des panels, j’ai coordonné le Forum avec Les Pros de la Comm du Bénin.",
        context: "En décembre 2026, Les Pros de la Comm du Bénin ont réuni à Cotonou des professionnels et des jeunes curieux de découvrir les métiers de la communication. Le Forum a ouvert ses portes le 11 décembre à la CCI Bénin.",
        contribution: "Cheffe de projet bénévole, j’ai coordonné l’organisation de l’événement et sa communication. Je faisais le lien entre les équipes et les responsables de l’association, avec qui je discutais des propositions et des décisions à prendre.",
        phases: [
          {
            title: "Avant le Forum · À la rencontre des élèves",
            paragraphs: [
              "J’ai repéré les établissements à visiter et pris rendez-vous avec les équipes pédagogiques. Sur place, nous avons présenté les métiers de la communication digitale et invité les élèves à venir échanger avec les professionnels au Forum.",
              "En parallèle, j’ai organisé la communication de l’événement avec l’équipe. Quand les délais se resserraient, je prenais en charge la création de certaines affiches pour épauler le graphiste.",
            ],
          },
          {
            title: "Pendant le Forum · Faire vivre les panels à distance",
            paragraphs: [
              "Avec le créateur de contenu, nous avons défini comment couvrir chaque séance. Il captait les images et préparait les photos et les vidéos. De mon côté, je suivais les échanges pour en retenir les idées fortes et les citations.",
              "Du premier au dernier jour, j’ai rédigé et publié ces résumés au fil des panels, en les associant aux images de la séance. Les personnes qui ne pouvaient pas se rendre à Cotonou pouvaient ainsi suivre les discussions en direct.",
            ],
          },
        ],
        sourceLabel: "Voir la publication d’ouverture du Forum",
      },
      "fellowship-open-dev-local": {
        title: "Fellowship Open Dev Local",
        discipline: "Communication digitale · AfriCitizen",
        summary: "Chez AfriCitizen, j’ai fait connaître le Fellowship sur LinkedIn et Facebook en racontant le travail des facilitateurs dans les communes du Bénin.",
        context: "AfriCitizen travaille au Bénin en partenariat avec l’Open Government Partnership (OGP). Dans ce cadre, la campagne du Fellowship Open Dev Local a donné la parole aux facilitateurs et relayé les besoins exprimés par les habitants.",
        contribution: "J’ai assuré la communication du Fellowship sur les réseaux sociaux, principalement sur LinkedIn et Facebook. J’ai aussi publié quelques contenus sur Instagram. Mon bilan couvre les 16 publications LinkedIn et les 14 publications Facebook du 20 mai au 7 septembre 2026.",
        phases: [
          {
            title: "Expliquer le programme sur LinkedIn",
            paragraphs: [
              "Dans deux carrousels, j’ai expliqué comment les facilitateurs se déployaient dans les communes et ce qu’on entend par « donnée locale ».",
              "La présentation du Fellowship, le 20 mai, a obtenu le plus d’impressions (1 562). C’est le carrousel du 25 mai sur le déploiement des facilitateurs qui a suscité le plus d’engagements (280), dont 259 clics.",
            ],
          },
          {
            title: "Raconter le travail de terrain sur Facebook",
            paragraphs: [
              "J’ai relayé les témoignages des facilitateurs, les enquêtes à Djougou et les besoins exprimés par les habitants de Ganvié. Le récit de Péhunco a été le plus vu de la campagne sur Facebook, avec 4 226 vues et 10 partages.",
              "Juin a concentré 58,4 % des vues Facebook. Le 30 juin, la publication des résultats du challenge a enregistré 3 205 vues et 142 clics. En juillet, c’est la sélection des facilitateurs qui a suscité le plus de commentaires de la campagne (14).",
            ],
          },
          {
            title: "Ce que je retiens de la campagne",
            paragraphs: [
              "Sur LinkedIn, les deux carrousels ont généré 437 des 744 clics, soit près de six clics sur dix pour seulement deux publications sur seize. C’est le format que je privilégierais pour expliquer une nouvelle étape du programme.",
              "Facebook a recueilli 53 commentaires contre 20 sur LinkedIn, avec deux publications de moins. Pour ouvrir la discussion, je donnerais davantage de place aux récits des communes et aux questions concrètes sur la façon de rejoindre le programme.",
            ],
          },
        ],
        sourceLabel: "Découvrir AfriCitizen",
      },
      "women-it": {
        title: "Women’It",
        discipline: "Présentation vidéo",
        summary: "Présentation de la vidéo d’ouverture des inscriptions à la phase 2 du programme Women’It.",
        context: "En mars 2021, l’ONG Je Veux Briller a annoncé les inscriptions à la deuxième phase de Women’It, son programme de formation au marketing digital.",
        contribution: "J’ai présenté la vidéo d’annonce. Par la suite, en tant qu’assistante communication de l’ONG, j’ai contribué au déroulement du programme.",
        actions: [
          "Présenter la vidéo d’annonce pour Je Veux Briller.",
          "Appuyer la création de contenus éducatifs destinés aux réseaux sociaux.",
          "Aider à la logistique et au suivi des participantes pendant le programme.",
        ],
        sourceLabel: "Voir l’annonce de Je Veux Briller",
      },
      "investir-au-benin": {
        title: "Investir au Bénin",
        discipline: "Communication digitale",
        summary: "Contribution à la stratégie éditoriale, rédaction d’articles et animation des plateformes du projet.",
        context: "Investir au Bénin informe sur les opportunités d’investissement dans le pays à travers des contenus en ligne et des événements.",
        contribution: "Comme chargée de communication digitale, j’ai participé à la définition et au déploiement de la stratégie de communication.",
        actions: [
          "Rédiger des articles sur les opportunités d’investissement au Bénin.",
          "Gérer et animer les plateformes du projet.",
          "Aider à coordonner des événements et des actions de visibilité.",
        ],
        sourceLabel: "Voir ma publication sur Instagram",
      },
      "slingshot": {
        title: "Slingshot",
        discipline: "Création graphique",
        summary: "Un logotype publié dans mon portfolio Behance.",
        context: "Slingshot fait partie des travaux d’identité visuelle présentés dans mon portfolio graphique.",
        contribution: "J’ai publié le logotype sous le titre « Slingshot logo ». La fiche Behance montre la création telle que je l’ai présentée.",
        sourceLabel: "Voir la publication sur Behance",
      },
      "wegal-space": {
        title: "Wegal Space / Wegal Connect",
        discipline: "Coordination éditoriale",
        summary: "Planification des contenus et coordination de la communication autour des programmes.",
        context: "Les programmes de Wegal mobilisaient plusieurs supports, dont le blog, les réseaux sociaux et des supports visuels.",
        contribution: "Comme chargée de communication digitale, j’ai contribué au calendrier éditorial et coordonné les actions de communication liées aux programmes.",
        actions: [
          "Planifier et produire du contenu pour les réseaux sociaux et le blog.",
          "Participer à la structuration du calendrier éditorial.",
          "Suivre la production des supports visuels et contribuer à la communication interne et externe.",
        ],
        sourceLabel: "Lire mon parcours sur Women in Tech Bénin",
      },
      "pawpy": {
        title: "Pawpy",
        discipline: "Exercice d’identité visuelle",
        summary: "Un exercice de logotype qui associe une laisse, une main et un cercle.",
        context: "J’ai partagé Pawpy dans le cadre de #1day1Design, un défi de création graphique.",
        contribution: "J’ai exploré un signe pour Pawpy et présenté le raisonnement graphique dans un carrousel.",
        actions: [
          "Construire un signe en associant la laisse, la main et le cercle.",
          "Présenter le logotype et une mise en situation dans le carrousel.",
        ],
        sourceLabel: "Voir le carrousel sur Instagram",
      },
    } satisfies Record<WorkProject["slug"], WorkCopy>,
  },

  nav: {
    aboutHint: "Mon parcours et ma façon de travailler",
    workHint: "Campagnes, événements et création graphique",
    cvHint: "Expériences, formations et distinctions",
    profile: "Parcours",
    work: "Travaux sélectionnés",
    home: "Accueil",
    services: "Services",
    manifesto: "Manifesto",
    about: "À propos",
    carnet: "Carnet",
    carnetMenuTitle: "Carnet de recommandations",
    blog: "Blog",
    toolsAndInspirations: "Ressources & communautés",
    readingsAndReferences: "Lectures & références",
    contact: "Contact",
    language: "Choisir la langue",
    theme: "Choisir le thème",
    openTheme: "Ouvrir le choix du thème",
    closeTheme: "Fermer le choix du thème",
    systemTheme: "Suivre le thème du système",
    darkTheme: "Passer au thème sombre",
    lightTheme: "Passer au thème clair",
    systemThemeDescription: "Adapte automatiquement le site aux préférences de votre appareil.",
    lightThemeDescription: "Garde une lecture claire et lumineuse, idéale en journée.",
    darkThemeDescription: "Réduit la luminosité et met les accents éditoriaux en douceur.",
    menu: "Ouvrir le menu",
    openHeader: "Afficher le menu complet",
    cv: "Curriculum Vitæ - CV",
    preview: "Aperçu",
    openService: "Ouvrir le service",
    ourServices: "Nos services",
    allServices: "Voir tous les services",
    findService: "Trouver mon service",
    serviceHelp: "Vous hésitez entre plusieurs services ?",
    serviceHelpAction: "Trouvez celui qui correspond à votre besoin",
    serviceCategoryStrategy: "Stratégie & cadrage",
    serviceCategoryContent: "Contenus & activation",
    serviceCategoryBrand: "Marque & design",
    serviceCategoryOther: "Autres services",
    serviceDescriptionEditorial: "Définir votre cap éditorial.",
    serviceDescriptionAudit: "Identifier vos priorités d'action.",
    serviceDescriptionCommunication: "Piloter votre présence en ligne.",
    serviceDescriptionContent: "Transformer vos idées en contenus.",
    serviceDescriptionIdentity: "Construire une image cohérente.",
    serviceDescriptionAiAdvisory: "Encadrer l’usage de l’IA en communication.",
    serviceDescriptionOther: "Découvrir cet accompagnement.",
    projectEstimator: "Estimer mon projet",
    comingSoon: "Bientôt",
    highlight: "À la une",
    readCaseStudy: "Lire l'étude de cas",
    readArticle: "Lire l'article",
    caseStudies: "Études de cas",
    caseStudyTitle: "Relancer la visibilité d'un coworking à Cotonou",
    caseStudyMeta: "Article · 7 min",
  },

  hero: {
    eyebrow: "Chargée de communication digitale",
    titleStart: "Construire une communication",
    titleAccent: "claire & engageante.",
    titleEnd: "",
    description:
      "Je coordonne vos contenus, vos campagnes et vos actions de visibilité, en français comme en anglais, pour que votre marque parle d’une seule voix.",
    primaryCta: "Discutons-en",
    secondaryCta: "Découvrir mes services",
    badgeTop: "Carole Tonoukouen",
    badgeBottom: "Faiseuse de waouh",
    wowHint: "Clique longuement pour déclencher le waouh.",
    imageAlt: "Portrait de Carole Tonoukouen",
  },

  manifesto: {
    titleTop: "Publier sans stratégie",
    titleAccent: "ne suffit plus.",
    p1: "Dans un environnement digital saturé, l'attention est la ressource la plus rare. Une communication réussie ne repose pas sur le volume, mais sur la pertinence, la clarté et la cohérence de votre message.",
    p2: "Il est temps de passer d'une communication réactive à une organisation éditoriale intentionnelle.",
  },

  about: {
    titleTop: "Enchantée,",
    titleAccent: "moi c'est Carole",
    p1: "J'accompagne les marques qui veulent mieux organiser leur prise de parole sans perdre ce qui les rend singulières.",
    p2: "Mon rôle mêle coordination éditoriale, rédaction et suivi de production, avec une façon de travailler fondée sur l'écoute, la clarté et le dialogue.",
    cta: "Découvrir mon approche",
    imageAlt: "Portrait de Carole Tonoukouen",
    traits: [
      { label: "Rédactrice" },
      { label: "Stratège" },
      { label: "Coffee lover" },
    ],
  },

  services: {
    strategy: {
      title: "Stratégie",
      accent: "éditoriale",
      description: "Je clarifie votre ligne éditoriale, vos publics, votre voix et les sujets qui guideront vos prises de parole.",
    },
    visibility: {
      title: "Communication",
      accent: "et visibilité",
      description: "Je coordonne vos campagnes et vos prises de parole, des réseaux sociaux aux événements, pour faire connaître vos projets.",
    },
    identity: {
      title: "Identité",
      accent: "visuelle",
      description: "Je conçois votre logo, votre palette et votre charte graphique, puis je les décline sur vos supports imprimés et numériques.",
    },
    content: {
      title: "Création de",
      accent: "contenus",
      description: "Je transforme vos idées et vos ressources en textes, visuels, carrousels ou scripts adaptés à vos canaux.",
    },
    aiAdvisory: {
      title: "Conseil et",
      accent: "accompagnement IA",
      description: "Conseil en IA générative pour votre communication, audit des usages et accompagnement au changement.",
      formatsHeading: "Quel accompagnement IA choisir ?",
    },
    titleAccent: "Mes",
    titleRest: "Services",
    subtitle:
      "Des solutions sur mesure pour structurer vos contenus et vos actions de communication.",
    pageEyebrow: "Services",
    pageTitleStart: "Des services pour structurer",
    pageTitleAccent: "votre présence digitale",
    pageDescription:
      "Chaque accompagnement relie stratégie, organisation éditoriale et création de contenus pour rendre votre communication plus claire, plus régulière et plus utile pour votre audience.",
    pageSignalOne: "Stratégie avant publication",
    pageSignalTwo: "Organisation avant dispersion",
    includedPreview: "Aperçu de l'accompagnement",
    featuredOffer: "Offre en vogue",
    pageCtaEyebrow: "Choisir le bon cadre",
    pageCtaTitle: "Vous ne savez pas encore quel accompagnement correspond à votre besoin ?",
    pageCtaDescription:
      "Expliquez-moi votre contexte, vos canaux et vos priorités. Je vous aiderai à identifier la forme d'accompagnement la plus juste avant de démarrer.",
    pageCta: "Parler de mon besoin",
    openService: "Voir l'accompagnement",
    serviceMap: "Carte des offres",
    designBridgeEyebrow: "Identité visuelle",
    designBriefCta: "Remplir le brief design",
    designBridgeDescription:
      "Ce brief sert à cadrer les besoins graphiques avant la création : logo, charte, direction visuelle, supports et contraintes d'usage.",
    items: [
      {
        slug: "strategie-editoriale",
        title: "Stratégie",
        accent: "Éditoriale",
        description:
          "Définition de votre ligne éditoriale, de vos piliers de contenu et de votre positionnement unique sur les réseaux sociaux.",
        menuDescription: "Clarifier votre ligne éditoriale.",
        detailIntro:
          "Une fondation claire pour transformer vos idées en ligne éditoriale durable, lisible et cohérente sur chaque canal.",
        metricValue: "3 à 5",
        metricLabel: "piliers de contenu structurés pour guider les publications",
        projectTitle: "Clarifier l'autorité d'une fondatrice",
        projectDescription:
          "Organisation des angles LinkedIn, hiérarchisation des sujets experts et préparation d'un calendrier éditorial mensuel.",
        bullets: ["Audit du positionnement", "Piliers de contenu", "Calendrier éditorial"],
        presentation: "Beaucoup de marques publient aujourd'hui par simple habitude, sans direction stratégique claire. Cela mène à une dispersion des efforts et à un message flou pour l'audience. Une stratégie éditoriale rigoureuse permet de recentrer vos prises de parole sur ce qui compte vraiment, en définissant des thématiques d'autorité et un ton unique.",
        whatIsIncluded: [
          "Audit approfondi de votre positionnement éditorial existant",
          "Définition de vos 3 à 5 piliers de contenu stratégiques",
          "Création de votre charte éditoriale (ton, style, règles de rédaction)",
          "Mise en place d'un modèle de calendrier de contenu pérenne",
          "Recherche d'angles éditoriaux uniques pour vos réseaux"
        ],
        targetAudience: [
          "Entrepreneurs souhaitant clarifier leur autorité sur LinkedIn",
          "Entreprises voulant structurer leurs contenus de manière cohérente",
          "Marques en plein pivot ou lancement de produit"
        ],
        concreteApplications: [
          "Lignes éditoriales LinkedIn et chartes de marque formalisées",
          "Modèles de calendriers éditoriaux Notion prêts à l'usage",
          "Grilles de sujets d'expertise prêtes pour la rédaction"
        ]
      },
      {
        slug: "communication-digitale",
        title: "Communication",
        accent: "Digitale",
        description:
          "Pilotage de votre présence en ligne, coordination des calendriers éditoriaux et appui aux campagnes digitales pour maximiser votre visibilité.",
        menuDescription: "Piloter vos prises de parole.",
        detailIntro:
          "Un accompagnement continu pour garder un cap créatif, publier avec intention et relier les contenus aux objectifs business.",
        metricValue: "+4",
        metricLabel: "semaines de visibilité éditoriale préparées en avance",
        projectTitle: "Installer un rythme de prise de parole",
        projectDescription:
          "Mise en place d'une cadence de publication, coordination des contenus et suivi des thèmes qui génèrent le plus d'échanges.",
        bullets: ["Planning éditorial", "Coordination créative", "Suivi des performances"],
        presentation: "Gérer sa présence digitale au quotidien demande un temps précieux et un rythme constant. Mon accompagnement consiste à piloter vos canaux de communication de manière globale, en coordonnant les différents contenus avec vos lancements, vos événements et vos objectifs de visibilité.",
        whatIsIncluded: [
          "Pilotage complet de votre présence en ligne au quotidien",
          "Coordination de vos plannings de publication mensuels",
          "Organisation des temps forts et campagnes de visibilité",
          "Suivi de la production créative et des supports visuels",
          "Reporting mensuel des performances et ajustements d'angles"
        ],
        targetAudience: [
          "Organisations et projets ayant besoin d'un relais de communication fiable",
          "Marques recherchant une régularité et une cohérence opérationnelle",
          "Porteurs de projets lors de lancements stratégiques"
        ],
        concreteApplications: [
          "Plannings éditoriaux de campagne structurés de bout en bout",
          "Suivi de publications et de lancements coordonnés avec succès",
          "Rapports de performance analytiques simples et actionnables"
        ]
      },
      {
        slug: "creation-contenus",
        title: "Création de",
        accent: "Contenu",
        description:
          "Rédaction de posts à forte valeur ajoutée, conception de visuels percutants et production de formats adaptés aux exigences de chaque plateforme.",
        menuDescription: "Créer des contenus réguliers.",
        detailIntro:
          "Des contenus pensés pour porter la voix de la marque, faciliter la régularité et créer une relation plus naturelle avec l'audience.",
        metricValue: "12+",
        metricLabel: "formats éditoriaux adaptables d'un mois à l'autre",
        projectTitle: "Transformer l'expertise en contenus",
        projectDescription:
          "Déclinaison d'idées longues en posts, carrousels et scripts courts pour maintenir une présence claire sans repartir de zéro.",
        bullets: ["Rédaction de posts", "Angles de carrousels", "Scripts courts"],
        presentation: "La création de contenu ne s'improvise pas. Chaque publication doit allier un texte soigné, accrocheur et une mise en page fluide. Je traduis vos idées et votre expertise en formats engageants — posts longs, carrousels visuels, scripts de vidéos courtes — adaptés aux codes de chaque plateforme.",
        whatIsIncluded: [
          "Rédaction de posts à forte valeur ajoutée (LinkedIn, réseaux sociaux)",
          "Conception de concepts et angles pour vos carrousels",
          "Écriture de scripts pour vos vidéos courtes (TikTok, Reels)",
          "Mise en forme graphique de vos visuels clés",
          "Production de formats recyclables d'un canal à un autre"
        ],
        targetAudience: [
          "Professionnels souhaitant déléguer l'écriture de leurs posts experts",
          "Marques ayant besoin de supports de communication réguliers",
          "Créateurs cherchant à décliner des contenus longs en formats courts"
        ],
        concreteApplications: [
          "Posts LinkedIn rédigés et optimisés pour le partage",
          "Gabarits visuels et structures de carrousels prêts à l'emploi",
          "Scripts de vidéos courtes structurés avec accroches percutantes"
        ]
      },
      {
        slug: "audit-conseil",
        title: "Audit &",
        accent: "Conseil",
        description:
          "Analyse approfondie de l'existant et recommandations stratégiques pour optimiser vos performances.",
        menuDescription: "Identifier les priorités d'action.",
        detailIntro:
          "Une lecture franche de votre présence actuelle pour identifier ce qui freine la compréhension, l'engagement ou la conversion.",
        metricValue: "48h",
        metricLabel: "pour recevoir une première synthèse actionnable",
        projectTitle: "Repérer les écarts entre image et message",
        projectDescription:
          "Analyse des contenus existants, des bio/profils, des messages récurrents et des opportunités éditoriales prioritaires.",
        bullets: ["Diagnostic de profil", "Lecture des contenus", "Plan d'action priorisé"],
        presentation: "Avant d'agir, il est indispensable de faire un état des lieux lucide. L'audit de votre présence digitale permet de détecter précisément ce qui freine la compréhension de votre message, de repérer les opportunités éditoriales manquées et de poser un plan d'action hiérarchisé pour optimiser vos performances.",
        whatIsIncluded: [
          "Diagnostic complet de vos profils et pages de réseaux sociaux",
          "Analyse sémantique et graphique de vos publications récentes",
          "Identification des blocages de conversion ou d'engagement",
          "Synthèse de vos forces, faiblesses et opportunités éditoriales",
          "Plan d'action priorisé sous 48 heures pour relancer votre dynamique"
        ],
        targetAudience: [
          "Entreprises constatant une baisse d'engagement sur leurs canaux",
          "Projets voulant valider leur message avant un investissement important",
          "Marques souhaitant repartir sur des bases éditoriales saines"
        ],
        concreteApplications: [
          "Rapports d'audits sémantiques complets et faciles à lire",
          "Recommandations d'optimisations immédiates pour vos profils",
          "Roadmaps éditoriales priorisées prêtes à être exécutées"
        ]
      },
      {
        slug: "identite-visuelle",
        featured: true,
        title: "Identité",
        accent: "Visuelle",
        description:
          "Création ou clarification de votre univers graphique : logo, charte, direction artistique et supports de marque.",
        menuDescription: "Structurer votre image de marque.",
        detailIntro:
          "Un cadre visuel cohérent pour rendre votre marque reconnaissable, lisible et facile à décliner sur vos supports digitaux.",
        metricValue: "5+",
        metricLabel: "supports de marque alignés autour d'une même direction visuelle",
        projectTitle: "Passer d'une idée de marque à un système visuel",
        projectDescription:
          "Clarification de l'univers graphique, cadrage du logo, palette, typographies, usages sociaux et premières déclinaisons.",
        bullets: ["Logo & signes", "Charte graphique", "Déclinaisons digitales"],
        presentation:
          "Une identité visuelle ne se limite pas à un joli logo. Elle définit une cohérence graphique capable de soutenir votre message, vos contenus et vos lancements. L'accompagnement pose les bases utiles : direction artistique, règles d'usage, palette, typographies, éléments graphiques et formats prêts à vivre en ligne.",
        whatIsIncluded: [
          "Cadrage du besoin graphique et de la personnalité de marque",
          "Direction artistique : inspirations, ambiance, références et limites",
          "Création ou amélioration du logo et des signes de reconnaissance",
          "Charte graphique simple : couleurs, typographies, règles d'usage",
          "Déclinaisons pour profils sociaux, publications et supports digitaux"
        ],
        targetAudience: [
          "Marques ou indépendants qui lancent une nouvelle activité",
          "Projets dont l'image actuelle ne reflète plus le niveau de l'offre",
          "Entreprises qui veulent harmoniser leurs supports avant une campagne"
        ],
        concreteApplications: [
          "Brief design rempli avant création pour éviter les zones floues",
          "Mini-charte graphique exploitable par l'équipe ou les prestataires",
          "Kit de démarrage visuel pour réseaux sociaux, présentation et site"
        ]
      },
      {
        slug: "conseil-accompagnement-ia",
        title: "Conseil et",
        accent: "Accompagnement IA",
        description: "Conseil en IA générative pour votre communication, audit des usages et accompagnement au changement.",
        menuDescription: "Encadrer l’usage de l’IA en communication.",
        detailIntro: "Je vous aide à intégrer l’IA générative à votre communication : choisir les bons usages, garder votre ton et vérifier vos contenus avant publication.",
        metricValue: "3",
        metricLabel: "formes d’accompagnement en communication",
        projectTitle: "",
        projectDescription: "",
        presentation: "J’accompagne les particuliers, les indépendants, les entreprises, les associations et les institutions.",
        bullets: aiSupport.map(item => item.title),
        targetAudience: aiSupport.map(item => item.need),
        whatIsIncluded: aiSupport.map(item => item.method),
        concreteApplications: aiSupport.map(item => item.result),
      },
    ],
  },

  testimonials: {
    eyebrow: "Témoignages",
    titleStart: "Mots doux de",
    titleAccent: "mes clients",
    previous: "Témoignage précédent",
    next: "Témoignage suivant",
    items: [
      {
        quote:
          "J’ai collaboré avec Carole sur plusieurs projets et j’ai particulièrement apprécié sa créativité et sa capacité à comprendre rapidement les besoins de ses clients. Je recommande son accompagnement sans hésitation.",
        name: "Bachiratou ISSIAKO TOURE",
        role: "Directrice générale, Wegal Space",
      },
      {
        quote:
          "Carole comprend ma marque, ce qu'elle représente, et génère un contenu qui est véritablement aligné avec ma vision. Elle fait un travail magnifique pour capturer ma voix unique.",
        name: "Cynthia S.",
        role: "Hôte de podcast",
      },
      {
        quote:
          "Elle nous a appris comment utiliser efficacement chaque plateforme et rester au top de ce qui est pertinent aujourd'hui. Je recommande définitivement l'investissement.",
        name: "Julian F.",
        role: "Directeur conseil",
      },
    ],
  },

  footer: {
    muteSound: "Couper le son",
    enableSound: "Activer le son",
    role: "Chargée de communication digitale",
    tagline:
      "J'aide les marques à clarifier leur message et à structurer des contenus qui comptent.",
    navTitle: "Navigation",
    servicesTitle: "Services",
    carnetTitle: "Carnet",
    socialTitle: "Suivre / Contact",
    contactEmail: "Contact / Email",
    copyright: "Communication digitale.",
    backToTop: "Retour en haut",
    overscrollLine1: "Des idées claires.",
    overscrollLine2: "Des messages qui résonnent.",
    christmasLine1: "Un peu de magie.",
    christmasLine2: "Beaucoup de belles choses à venir.",
    visitSnow: "Découvrir Cotonou sous la neige",
    playSnow: "Entrée : étoile filante. Maintenez la barre d’espace pour intensifier la neige. Échap pour arrêter.",
    holdForSnow: "Maintenez le clic pour intensifier la neige",
    touchSnow: "Appuyez longuement pour faire neiger",
    shootStar: "Lancer une étoile filante",
    greetRider: "Saluer le zem",
    greetWalker: "Faire un signe",
    holdToAccelerate: "Maintenir pour accélérer",
    behance: "Behance",
    linkedin: "LinkedIn",
    contact: "Contact",
    language: "Langue",
  },

  contactSection: {
    eyebrow: "Entrer en contact",
    titleStart: "Parlez-moi de",
    titleAccent: "votre besoin",
    description:
      "Partagez quelques informations sur votre marque, vos canaux ou l'accompagnement recherché. Je vous répondrai avec une prochaine étape claire.",
    name: "Nom",
    email: "Email",
    subject: "Sujet",
    message: "Message",
    submit: "Envoyer le message",
    submitting: "Envoi en cours…",
    success: "Merci, votre message a bien été envoyé à Carole.",
    sendError: "Le message n’a pas pu être envoyé. Réessayez dans quelques instants.",
    meetingLink: "Ou opter pour un rendez-vous",
    errors: {
      nameRequired: "Indiquez votre nom.",
      emailRequired: "Indiquez votre adresse e-mail.",
      emailInvalid: "L’adresse e-mail n’est pas valide.",
      messageRequired: "Rédigez votre message.",
      formSummary: "Certains champs demandent votre attention. Consultez les messages ci-dessous.",
    },
  },

  blog: {
    eyebrow: "Journal éditorial",
    title: "Blog",
    subtitle:
      "J'y partage mes réflexions, méthodes et retours d'expérience sur la communication digitale, les réseaux sociaux et la création de contenu.",
    cmsNote: "Source locale avant CMS",
    categoryLabel: "Communication digitale",
    featured: "Article à la une",
    latestEyebrow: "Dernières notes",
    latestTitle: "À lire maintenant",
    readArticle: "Lire l'article",
    readArticleLabel: "Lire l'article : {{title}}",
    backToBlog: "Retour au blog",
    takeawaysTitle: "À retenir",
    allCategories: "Tous",
    searchLabel: "Rechercher un article",
    searchPlaceholder: "Rechercher par titre, sujet ou catégorie",
    emptyState: "Aucun article ne correspond à cette recherche.",
    posts: [
      {
        slug: "cas-client-coworking-cotonou",
        featured: true,
        title: "Cas client : relancer la visibilité d'un espace de coworking à Cotonou",
        excerpt:
          "Comment une communication plus claire, un calendrier réaliste et des preuves locales ont relancé les demandes qualifiées d'un lieu de travail partagé.",
        category: "Étude de cas",
        date: "14 juin 2026",
        readingTime: "7 min",
        takeaways: [
          "Une étude de cas utile part d'un contexte concret, puis montre les arbitrages et les résultats.",
          "La visibilité locale dépend autant de la preuve sociale que de la fréquence de publication.",
          "Un calendrier éditorial peut servir de système commercial quand il relie offre, événements et témoignages.",
        ],
        sections: [
          {
            title: "Le contexte",
            body: [
              "Le client, anonymisé ici, est un espace de coworking installé à Cotonou. Le lieu avait une communauté active sur place, mais sa présence digitale ne reflétait pas vraiment l'énergie des événements, des résidents et des offres mensuelles.",
              "Les publications arrivaient surtout quand il y avait une urgence : annoncer un atelier, remplir une salle, relayer une photo d'événement. Résultat : les visiteurs comprenaient le lieu, mais pas toujours pourquoi réserver maintenant.",
            ],
          },
          {
            title: "Le problème à traiter",
            body: [
              "L'audit a montré trois écarts : une offre peu lisible dans la bio, des visuels qui changeaient trop souvent de style, et peu de contenus de preuve comme avis clients, coulisses, avant-après d'événements ou retours de participants.",
              "La priorité n'était donc pas de publier davantage. Il fallait rendre le message plus stable : qui vient travailler ici, pour quel besoin, et quelle prochaine action doit faire la personne intéressée.",
            ],
          },
          {
            title: "La méthode mise en place",
            body: [
              "Nous avons construit une grille de quatre piliers : espaces et offres, communauté, événements, preuves. Chaque pilier avait des formats simples à produire : visite courte, mini-interview, recap photo, annonce d'atelier et post d'explication.",
              "Le calendrier a été pensé sur six semaines. Les contenus chauds servaient les événements proches, tandis que les contenus froids expliquaient l'offre de location, les abonnements et les usages possibles pour freelances, petites équipes et formateurs.",
            ],
          },
          {
            title: "Les résultats observés",
            body: [
              "Après six semaines, les visites de profil ont augmenté de 38 %, les messages entrants qualifiés sont passés de quelques demandes dispersées à 11 demandes suivies, et deux ateliers ont atteint leur seuil d'inscription plus tôt que d'habitude.",
              "Ces chiffres restent modestes, mais ils racontent quelque chose d'important : quand le message est clair et répété sous plusieurs angles, les personnes comprennent plus vite ce qu'elles peuvent faire avec la marque.",
            ],
          },
        ],
      },
      {
        slug: "calendrier-editorial-campagne-lancement",
        title: "Construire un calendrier éditorial autour d'un lancement",
        excerpt:
          "Une méthode en quatre temps pour préparer, annoncer, prouver et relancer une nouvelle offre sans improviser chaque publication.",
        category: "Organisation",
        date: "22 avril 2026",
        readingTime: "6 min",
        takeaways: [
          "Un lancement se prépare avant le jour J avec des contenus qui installent le problème.",
          "Chaque semaine doit avoir un rôle : préparation, annonce, preuve, relance.",
          "Le calendrier doit rester assez simple pour être réellement produit.",
        ],
        sections: [
          {
            title: "Commencer par la date utile",
            body: [
              "Le calendrier ne commence pas avec la première publication. Il commence avec la date où l'audience doit comprendre l'offre et savoir quoi faire : réserver, demander un devis, s'inscrire ou partager l'information.",
              "À partir de cette date, on remonte le fil : quels contenus doivent préparer la demande, répondre aux objections et donner confiance avant l'annonce principale ?",
            ],
          },
          {
            title: "Découper la campagne en quatre moments",
            body: [
              "La première semaine pose le problème. La deuxième présente l'offre. La troisième apporte des preuves : coulisses, exemples, témoignages, détails pratiques. La quatrième relance avec les questions fréquentes et les derniers rappels.",
              "Ce découpage évite de tout dire dans un seul post. Il donne aussi une logique aux formats : un reel pour montrer, un carrousel pour expliquer, une story pour répondre, un post court pour rappeler.",
            ],
          },
          {
            title: "Prévoir les ressources avant les textes",
            body: [
              "Un calendrier échoue souvent parce que les visuels, les photos et les informations pratiques arrivent trop tard. Avant de rédiger, il faut lister ce qui existe déjà et ce qui doit être produit.",
              "Cette étape rend le planning plus honnête. Si l'équipe n'a pas de photos clients, mieux vaut planifier un contenu coulisses qu'un témoignage impossible à obtenir dans les délais.",
            ],
          },
        ],
      },
      {
        slug: "audit-linkedin-instagram-message",
        title: "Auditer son message entre LinkedIn et Instagram",
        excerpt:
          "Neuf signaux simples pour repérer les écarts entre ce que votre marque veut dire et ce que vos profils font réellement comprendre.",
        category: "Audit",
        date: "7 mars 2026",
        readingTime: "5 min",
        takeaways: [
          "Un audit utile compare le message, les preuves et les appels à l'action.",
          "LinkedIn et Instagram peuvent porter le même fond avec des rythmes très différents.",
          "La priorité est de corriger ce qui bloque la compréhension avant de produire plus.",
        ],
        sections: [
          {
            title: "Lire les profils comme un nouvel arrivant",
            body: [
              "La première question est brutale mais efficace : une personne qui découvre la marque comprend-elle en dix secondes qui est aidé, comment, et pourquoi continuer ?",
              "On observe la bio, la bannière, les trois derniers contenus, les liens et les appels à l'action. Si chaque élément raconte une histoire différente, l'audience devra faire l'effort de relier les points elle-même.",
            ],
          },
          {
            title: "Comparer les preuves disponibles",
            body: [
              "Un bon message a besoin d'éléments qui le soutiennent : résultats, exemples de réalisations, captures, retours clients, photos d'événements ou explications de méthode.",
              "Sur Instagram, ces preuves peuvent être visuelles et rapides. Sur LinkedIn, elles peuvent être plus argumentées. Dans les deux cas, elles doivent rendre la promesse crédible.",
            ],
          },
          {
            title: "Prioriser trois corrections",
            body: [
              "L'audit ne doit pas se terminer par une liste interminable. Je préfère sortir trois priorités : clarifier la promesse, renforcer la preuve, simplifier le prochain geste demandé.",
              "Cette hiérarchie permet de corriger vite ce qui gêne vraiment, puis de bâtir un calendrier plus cohérent sur les semaines suivantes.",
            ],
          },
        ],
      },
      {
        slug: "brief-identite-visuelle-logo-charte",
        title: "Ce qu'il faut clarifier avant de créer un logo ou une charte graphique",
        excerpt:
          "Les questions de fond à poser avant de produire une identité visuelle, pour éviter les pistes jolies mais difficiles à utiliser.",
        category: "Identité visuelle",
        date: "18 janvier 2026",
        readingTime: "6 min",
        takeaways: [
          "Un brief design doit décrire le rôle de la marque avant de parler couleurs.",
          "Les usages concrets évitent de créer une identité impossible à décliner.",
          "Le logo n'est qu'une partie du système : ton, visuels, règles et supports comptent aussi.",
        ],
        sections: [
          {
            title: "Partir de l'usage réel",
            body: [
              "Une identité visuelle ne vit pas seulement sur un mockup. Elle doit fonctionner sur un profil Instagram, une proposition commerciale, une affiche d'événement, une story, une signature email ou une présentation.",
              "Avant de parler style, il faut donc lister les supports qui seront utilisés le plus souvent. Ce sont eux qui donnent les contraintes : lisibilité, formats, contraste, niveau de détail.",
            ],
          },
          {
            title: "Nommer la personnalité de marque",
            body: [
              "Dire qu'une marque doit être moderne ne suffit pas. Moderne peut vouloir dire institutionnel, chaleureux, minimal, audacieux ou premium selon le contexte.",
              "Le brief doit choisir des mots précis, mais aussi expliquer ce qu'ils excluent. Cette frontière aide le designer à éviter les pistes séduisantes qui ne servent pas la marque.",
            ],
          },
          {
            title: "Relier identité et communication",
            body: [
              "Une charte graphique devient vraiment utile quand elle aide l'équipe à publier plus facilement : modèles, règles de hiérarchie, choix de photos, exemples de posts et principes de ton.",
              "C'est aussi le pont naturel avec un brief design : on ne demande pas seulement un beau rendu, on clarifie le système dont l'équipe aura besoin pour communiquer au quotidien.",
            ],
          },
        ],
      },
    ],
  },

  cv: {
    eyebrow: "Curriculum vitæ",
    role: "Chargée de communication",
    summary: "Je coordonne des actions de communication digitale, de la planification éditoriale à la diffusion. Mon expérience couvre la rédaction web, la gestion des plateformes et l’adaptation de contenus en français et en anglais.",
    contacts: [
      { label: "Email", value: "caroletonoukouen@gmail.com", href: "mailto:caroletonoukouen@gmail.com" },
      { label: "Téléphone", value: "+229 01 95 93 44 54", href: "tel:+2290195934454" },
      { label: "Localisation", value: "Cotonou, Bénin" },
      { label: "Behance", value: "@caroletonoukouen", href: "https://www.behance.net/caroletonoukouen" },
    ],
    download: "Télécharger mon CV",
    distinction: "Distinctions",
    viewCertificate: "Voir le certificat",
    closeCertificate: "Fermer",
    fitCertificate: "Voir en entier",
    fullCertificate: "Ouvrir en grand",
    awards: [
      {
        certificate: "/certificates/femmes-tech-septentrion-2023-2x.jpg",
        year: "2023",
        title: "Certificat de distinction des Femmes Tech du Septentrion",
        region: "Top 10 · Nord du Bénin",
        issuer: "Décerné conjointement par Women Techmakers Parakou et Women in Tech Bénin",
        support: "Avec le soutien d’Enabel et de l’Union européenne",
      },
    ],
    volunteering: "Bénévolat",
    volunteerWork: [
      {
        name: "Les Pros de la Comm",
        href: "https://lesprosdelacomm.bj/",
        detail: "Avec l’équipe, je fais découvrir les métiers de la communication au public.",
      },
      { name: "Women in Tech Bénin", detail: "Affiches et bannières pour les événements de la communauté." },
      { name: "African Women Act", detail: "Création de visuels sur l’autonomisation des femmes africaines." },
      { name: "Paroisse Sainte-Trinité de Guêma", detail: "Supports imprimés et numériques pour les événements de la paroisse." },
    ],
    results: [
      {
        organization: "AfriCitizen",
        workSlug: "fellowship-open-dev-local",
        campaign: "Fellowship Open Dev Local · 20 mai – 7 septembre 2026",
        description: "Dans le cadre du partenariat entre AfriCitizen et l’Open Government Partnership (OGP) au Bénin, j’ai assuré la communication du Fellowship sur les réseaux sociaux, en particulier LinkedIn et Facebook.",
        metrics: [
          ["18 735", "vues sur 14 publications Facebook"],
          ["9 921", "impressions sur 16 publications LinkedIn"],
          ["1 300+", "clics sur les deux réseaux"]
        ]
      },
      {
        organization: "Investir au Bénin",
        metrics: [
          ["5 000+", "abonnés en moins de dix mois, contre 130 au départ"],
          ["+45 %", "de trafic organique"]
        ]
      },
      {
        organization: "Light Innovation",
        metrics: [
          ["+30 %", "de trafic organique grâce aux articles SEO"]
        ]
      },
      {
        organization: "ONG Je Veux Briller",
        metrics: [
          ["40", "inscriptions en un mois"]
        ]
      }
    ],
    languages: "Langues",
    languageLevels: ["Français · langue maternelle", "Anglais · B2, intermédiaire avancé"],
    education: "Formations et certifications",
    qualifications: [
      ["2026", "Growth marketing", "Digital Africa & Digital Valley"],
      ["2022", "Stratégie des médias sociaux", "ImpactHer"],
      ["2022", "Rédaction web SEO", "LFI"],
      ["2020", "Licence en littérature et civilisation américaines", "Université de Parakou"],
      ["2019", "Certification en design graphique", "EtriLabs"],
    ],
    skills: "Compétences",
    skillIntro: "Une sélection de mes savoir-faire et des outils que j’utilise régulièrement.",
    expertise: [
      {
        field: "Rédaction et traduction",
        tags: ["Rédaction SEO", "Communication institutionnelle", "Traduction FR/EN", "Adaptation éditoriale", "Storytelling", "ChatGPT", "Claude"],
      },
      {
        field: "Création et diffusion",
        tags: ["Création graphique", "Animation de communautés", "Canva", "Suite Adobe", "WordPress", "Figma", "FigJam", "Figma Buzz", "CapCut", "Midjourney"],
      },
      {
        field: "Coordination et analyse",
        tags: ["Organisation d’événements", "Suivi de projet", "Analyse de campagnes", "Meta Business Suite", "Trello", "Things", "Notion", "Microsoft 365"],
      },
    ],
    experienceTitle: "Expériences",
    experiences: [
      {
        organization: "Les Pros de la Comm du Bénin",
        title: "Cheffe de projet bénévole · Forum des métiers de la communication",
        period: "Cotonou · Décembre 2026",
        bullets: [
          "J’ai coordonné la préparation du forum et sa communication avec les équipes, en concertation avec les responsables de l’association.",
          "J’ai identifié les écoles à rencontrer, pris les rendez-vous et présenté les métiers de la communication digitale aux élèves pour les inviter au forum.",
          "Avec le créateur de contenu chargé des photos et vidéos, j’ai organisé la couverture en direct. Chaque jour, j’ai publié des résumés et des citations des panels pour permettre au public de suivre les échanges à distance.",
          "J’ai réalisé certaines affiches en renfort du graphiste pour respecter les délais.",
        ],
      },
      {
        organization: "AfriCitizen",
        title: "Chargée de communication digitale",
        period: "Depuis octobre 2024",
        bullets: [
          "Je crée des contenus sur la participation citoyenne et la gouvernance, j’anime les réseaux sociaux et je couvre les événements de l’association."
        ]
      },
      {
        title: "Chargée de communication digitale",
        organization: "Investir au Bénin",
        period: "Mai 2024 - Août 2025",
        bullets: [
          "Participation à l'élaboration et au déploiement de la stratégie de communication",
          "Rédaction d'articles sur les opportunités d'investissement au Bénin",
          "Gestion et animation des plateformes digitales",
          "Coordination des événements et activités de visibilité",
        ],
      },
      {
        title: "Chargée de communication digitale",
        organization: "Wegal Space / Wegal Connect",
        period: "Août 2024 - Août 2025",
        bullets: [
          "Contribution à la newsletter mensuelle de Wegal Space",
          "Planification et création de contenus pour les réseaux sociaux et le blog",
          "Contribution à la structuration du calendrier éditorial",
          "Coordination des actions de communication liées aux programmes",
          "Supervision de la production des supports visuels",
          "Participation à la communication interne et externe",
        ],
      },
      {
        organization: "Réseau Revia Afrique",
        title: "Designer graphique",
        period: "Janvier – août 2025",
        bullets: [
          "J’ai contribué au positionnement visuel du réseau et décliné son identité sur ses supports de communication."
        ]
      },
      {
        title: "Chargée de communication des services web",
        organization: "Light Innovation",
        period: "Août 2023 - Avril 2024",
        bullets: [
          "J’ai rédigé un peu plus d’une vingtaine d’articles optimisés pour le référencement naturel.",
          "J’ai publié et mis à jour les contenus du site sur WordPress.",
          "J’ai assuré le suivi des abonnements et des services d’hébergement web.",
        ],
      },
      {
        title: "Assistante communication",
        organization: "ONG Je Veux Briller",
        period: "Juin 2021 - Fév. 2023",
        bullets: [
          "Assistance à la création de contenus éducatifs pour les réseaux sociaux",
          "Organisation logistique du programme WomenIT",
          "Suivi des participantes et animation terrain",
          "Rédaction de comptes rendus d'activités",
        ],
      },
      {
        organization: "Urban FM · Parakou",
        title: "Stagiaire en animation radio",
        period: "Août – décembre 2018",
        bullets: [
          "J’ai créé et animé seule une émission sur la vie des femmes, du quotidien au foyer à la vie professionnelle.",
          "Je recueillais les avis de femmes et d’hommes en micro-trottoir. À l’antenne, je présentais le sujet, diffusais leurs témoignages et donnais la parole aux auditeurs.",
          "J’ai aussi animé la tranche de 13 h, parfois en autonomie à la régie, en alternant musique et prises de parole.",
          "À la Foire internationale de Parakou, j’ai démarché des exposants avec mon responsable, rédigé leurs messages publicitaires et présenté leurs produits en direct.",
        ]
      },
    ],
  },

  contactPage: {
    eyebrow: "Contact",
    titleStart: "Choisissez la façon",
    titleAccent: "d'échanger",
    description:
      "Pour présenter votre besoin, envoyez un message ou proposez un créneau de rendez-vous.",
    formOption: "Envoyer une demande",
    formOptionDescription: "Je vous répondrai avec une prochaine étape claire dans un délai pouvant aller jusqu'à 48 heures.",
    meetingOption: "Demander un rendez-vous",
    meetingOptionDescription: "Choisissez un créneau de 45 minutes pour échanger sur votre besoin. Carole examinera votre demande sous 24 heures et vous répondra par email.",
    formTitle: "Décrivez votre besoin",
    meetingTitle: "Réserver un créneau",
    meetingDescription: "Choisissez directement le créneau qui vous convient pour que nous puissions échanger.",
    meetingCta: "Réserver un rendez-vous",
    calendarTitle: "Calendrier de rendez-vous avec Carole",
    bookingSubmittedTitle: "Votre demande de rendez-vous a été envoyée.",
    bookingSubmittedDescription: "Carole examinera votre demande sous 24 heures. Vous recevrez un email pour vous informer de sa confirmation ou de son refus.",
  },

  serviceDetail: {
    eyebrow: "Service",
    metric: "Métrique utile",
    project: "Projet associé",
    includes: "Ce que cela peut inclure",
    audience: "Pour qui",
    audienceTitle: "Les profils qui se reconnaîtront dans cet accompagnement",
    applications: "Applications concrètes",
    applicationsTitle: "Ce que cette expertise peut produire",
    presentationBlockTitle: "Le cadre de travail",
    presentationBlockText:
      "Cette partie rassemble les livrables et les points d'appui qui permettent de comprendre exactement ce que l'accompagnement couvre.",
    caseStudy: "Étude de cas",
    caseStudyTitle: "Un exemple de mise en application",
    caseStudyIntro:
      "La partie projet montre comment le service peut se traduire en actions concrètes, supports livrables et décisions éditoriales.",
    caseStudyProblem: "Point de départ",
    caseStudyMethod: "Méthode",
    caseStudyOutput: "Livrable",
    back: "Retour aux services",
    cta: "Discutons de ce besoin",
    nextService: "Accompagnement suivant",
  },

  servicesConstruction: {
    eyebrow: "Services",
    titleStart: "Section",
    titleAccent: "en cours de construction",
    headline: "Les services prennent forme",
    tagline: "Une page plus claire arrive bientôt. En attendant, vous pouvez revenir à l'accueil ou me contacter directement.",
    description:
      "Les pages détaillées des services sont en préparation. En attendant, vous pouvez parcourir le reste du site ou me contacter pour en discuter.",
    note: "Cette section sera bientôt disponible avec une présentation complète de chaque offre.",
    seoTitle: "Services — en cours de construction | Carole Tonoukouen",
    backHome: "Retour à l'accueil",
    contact: "Me contacter",
  },

  errorPages: {
    notFound: {
      title: "Page introuvable",
      description:
        "La page que vous recherchez n'existe pas ou a été déplacée. Vérifiez l'adresse ou revenez à l'accueil.",
      backHome: "Retour à l'accueil",
      explore: "Explorer les services",
    },
    routeError: {
      title: "Une erreur est survenue",
      description:
        "Quelque chose s'est mal passé lors du chargement de cette page. Vous pouvez réessayer ou revenir à l'accueil.",
      retry: "Réessayer",
    },
    critical: {
      title: "Quelque chose s'est mal passé",
      description:
        "Une erreur inattendue est survenue. Veuillez réessayer ou revenir à l'accueil.",
    },
  },

  aboutEditorial: {
    journeyTitle: "Mon parcours",
    first: "« Tu as fait l’anglais.",
    second: "Qu’est-ce que tu fais en communication ? »",
    story: "Lire mon récit sur le blog",
    radio: "J’ai créé et animé une émission sur la vie des femmes au travail et à la maison. Après chaque micro-trottoir, je diffusais les témoignages à l’antenne et les auditeurs appelaient pour réagir.",
    women: "En 2020, j’enseignais l’anglais et je venais apprendre le graphisme. L’année suivante, j’ai rejoint l’équipe de Je Veux Briller pour organiser la formation et accompagner les participantes.",
    intro: "Pendant mes études d’anglais à Parakou, j’ai appris à mener une interview à la radio. Puis j’ai découvert le graphisme et la rédaction web. Aujourd’hui, j’écris en français et en anglais. C’est chez Wegal Space que j’ai vraiment trouvé ma voie dans la communication digitale.",
    wegalTitle: "Wegal Space, le déclic",
    wegal: "Chez Wegal Space et Wegal Connect, j’ai planifié les publications, supervisé les visuels et organisé des rencontres et des débats. J’ai aussi animé les réseaux sociaux d’Investir au Bénin et adapté l’identité visuelle du Réseau Revia Afrique à ses supports de communication.",
    afriCitizenTitle: "Aujourd’hui chez AfriCitizen",
    afriCitizen: "Je suis chargée de communication digitale chez AfriCitizen. J’anime les réseaux sociaux de l’association et je couvre ses événements autour de la participation citoyenne et de la gouvernance. L’un de mes projets récents, le Fellowship Open Dev Local, m’a amenée à raconter ce travail à l’échelle des communes.",
    workTitle: "Deux projets récents",
    forum: "J’ai coordonné le forum avec l’équipe des Pros de la Comm. Avant l’événement, je suis allée présenter les métiers de la communication dans les écoles. Pendant les panels, j’ai publié les citations et les résumés en direct.",
    fellowship: "Chez AfriCitizen, j’ai expliqué le programme en carrousels et raconté le travail des facilitateurs dans les communes. Les 14 publications Facebook ont cumulé 18 735 vues et les 16 publications LinkedIn, 9 921 impressions.",
  },
  aboutPage: {
    hero: {
      title: "À propos",
      subtitle:
        "Je vous présente ici mon parcours, le regard que je porte sur mon métier et la façon dont j'aime collaborer.",
    },
    imageAlt: "Portrait de Carole Tonoukouen",
    identity: {
      label: "Qui je suis",
      greeting: "Enchantée, moi c'est Carole Tonoukouen.",
      role: "Chargée de communication digitale, spécialisée en coordination éditoriale et en rédaction",
      paragraphs: [
        "Je suis basée à Cotonou et je travaille avec des entreprises, des organisations et des porteurs de projets qui souhaitent mieux organiser leur prise de parole et développer une présence en ligne fidèle à leur identité, sans se laisser emporter par le rythme des réseaux sociaux.",
        "Mes expériences en coordination éditoriale et en gestion de plateformes m'ont progressivement conduite à travailler auprès de marques qui veulent sortir d'une prise de parole réactive, menée au jour le jour, pour construire un rythme éditorial plus réfléchi et porteur de sens.",
        "Au fil du temps, une conviction s'est imposée. Une marque ne construit pas une relation durable avec son public en publiant davantage, mais en choisissant des messages justes, constants et ancrés dans sa réalité.",
      ],
    },
    support: {
      label: "Comment je vous accompagne",
      paragraphs: [
        "Pour moi, une collaboration commence par une écoute attentive. Il s'agit de comprendre ce qui caractérise votre marque, la manière dont elle s'exprime et ce que vous souhaitez faire évoluer, sans lui imposer une voix qui ne lui ressemble pas.",
        "Je tiens également à ce que les échanges restent simples et que chacun sache où l'on va. Les choix sont expliqués, les priorités restent visibles et les décisions se prennent avec vous, dans un dialogue direct.",
        "Chaque situation appelle une réponse différente. Je ne m'appuie donc pas sur une formule toute faite. Je préfère un cadre assez solide pour avancer sereinement et assez souple pour évoluer avec vos besoins.",
      ],
    },
    value: {
      label: "Ce que cela change pour vous",
      paragraphs: [
        "Vous gagnez une présence plus harmonieuse, dans laquelle les contenus se répondent et rendent votre message plus facile à reconnaître. Votre public comprend clairement ce qui vous distingue, tandis que les personnes impliquées disposent de repères communs.",
        "Vous allégez aussi la charge quotidienne liée à votre communication. Au lieu de repartir de zéro à chaque prise de parole, vous avancez avec un fil conducteur qui facilite les choix et aide à maintenir le cap dans le temps.",
      ],
    },
    closing: {
      paragraphs: [
        "Que votre besoin soit déjà bien défini ou encore en cours de réflexion, je serai ravie d'en discuter avec vous.",
      ],
    },
    ctaBand: {
      title: "Échangeons autour de votre projet",
      subtitle:
        "Parlez-moi de votre contexte, de vos priorités et de ce que vous avez en tête. Nous verrons ensemble quelle forme de collaboration répond le mieux à votre situation.",
      ctaPrimary: "Me contacter",
      ctaSecondary: "Voir mes services",
    },
  },

  carnetPage: {
    eyebrow: "Carnet",
    title: "Ressources & communautés utiles",
    subtitle: "Une sélection de bibliothèques, d'outils éditoriaux et de communautés africaines pour nourrir la veille, la stratégie de contenu et les parcours professionnels.",
    searchPlaceholder: "Rechercher une ressource, une communauté ou un sujet",
    emptyState: "Aucun élément ne correspond à cette recherche.",
    typeFilterLabel: "Type de contenu",
    typeFilters: ["Tous", "Ressource", "Communauté"],
    categories: ["Tous", "Veille & inspiration", "Social media", "Femmes & numérique"],
    items: [
      { title: "LE DÉPÔT", type: "Ressource", categories: ["Veille & inspiration", "Social media"], desc: "Une bibliothèque vivante de la communication africaine pour découvrir, déposer et référencer des campagnes d'Afrique francophone.", link: "https://ledepot.co/" },
      { title: "Social Media Room", type: "Communauté", categories: ["Social media"], desc: "Une communauté panafricaine et un cabinet d'accompagnement pour développer ses compétences en social media, accéder à des formations et échanger entre professionnels.", link: "https://socialmediaroom.africa/" },
      { title: "Les Pros de la Comm", type: "Communauté", categories: ["Social media"], desc: "Au Bénin, ce réseau réunit étudiants et professionnels de la communication autour du mentorat et du Forum des métiers de la communication.", link: "https://lesprosdelacomm.bj/" },
      { title: "LAVEIYE", type: "Ressource", categories: ["Veille & inspiration", "Social media"], desc: "Une plateforme de veille qui rassemble des campagnes marketing africaines pour analyser, benchmarker et nourrir des concepts plus solides.", link: "https://laveiye.com/" },
      { title: "WOMEN IN TECH BENIN", type: "Communauté", categories: ["Femmes & numérique"], desc: "Une plateforme pour connecter, former et inspirer les filles et femmes dans le numérique au Bénin, avec répertoire, mentors, fiches métiers et événements.", link: "https://womenintech.bj/" },
      { title: "Calendrier du CM 229", type: "Ressource", categories: ["Veille & inspiration", "Social media"], desc: "Un outil éditorial local mis à jour chaque année, avec dates importantes, inspirations de campagnes et conseils de professionnels du digital au Bénin.", link: "https://calendrierducm.bj/" },
      { title: "Women Techmakers Abomey-Calavi", type: "Communauté", categories: ["Femmes & numérique"], desc: "Une communauté de femmes passionnées par les technologies de programmation, portée par des sessions de renforcement de capacités, de networking et d'inspiration.", link: "https://www.linkedin.com/company/women-techmakers-abomey-calavi/" }
    ],
    discoverBook: "Voir sur Google Books",
    discoverBookLabel: "Consulter {{title}} sur Google Books (nouvel onglet)",
    readingsTitle: "Lectures & références",
    readingsSection1Desc: "Mes lectures repères pour affiner le regard, structurer les idées et nourrir la pratique.",
    readingsSection2Desc: "Newsletters et contenus courts, gardés comme des notes de veille utiles à consulter.",
    readingsSubtitle: "Les ouvrages, newsletters et contenus clés qui m'accompagnent dans mon évolution professionnelle et nourrissent ma culture métier.",
    readingsSections: [
      {
        title: "Ouvrages recommandés",
        items: [
          { title: "Everybody Writes", author: "Ann Handley", date: "2014", desc: "Je le trouve indispensable pour créer du contenu avec plus de clarté. Il aide à mieux structurer ses idées et à raconter simplement.", link: "https://books.google.com/books?id=QGtECQAAQBAJ" },
          { title: "Storybrand", author: "Donald Miller", date: "2017", desc: "J'aime sa manière très simple de ramener un message de marque à l'essentiel: le client, son problème et la promesse claire.", link: "https://books.google.com/books?id=b3xDDgAAQBAJ" },
          { title: "Le Bug Humain", author: "Sébastien Bohler", date: "2019", desc: "Je le garde comme repère pour comprendre nos réflexes d'attention, nos biais, et ce que le digital vient parfois amplifier.", link: "https://books.google.com/books?id=_yODDwAAQBAJ" }
        ]
      },
      {
        title: "Articles, newsletters & contenus cités",
        items: [
          { title: "Marketing Brew", author: "Brew Team", desc: "Une newsletter trihebdomadaire qui décrypte l'actualité des marques, les campagnes créatives et les mutations du secteur publicitaire." },
          { title: "Growth Letter", author: "Yann Leonardi", desc: "Des analyses concrètes des stratégies marketing, du positionnement produit et de la psychologie de l'attention." }
        ]
      }
    ]
  },
} as const;

export default fr;
