# Visibilité des pages publiques

**Contexte.** Sur 28 pages, 6 seulement proposaient du contenu dans la réponse HTML. Les 7 articles étaient absents du sitemap. Une URL servait deux langues selon le navigateur. Le P0 a traité la grille, les fausses absences et l’exclusion de la Preview.

**Objectif.** Un lien partageable par traduction, la même information avant et après JavaScript, un lien explicite entre Carole, son travail et les articles. Un retrait du dashboard doit valoir aussi pour les moteurs.

**Hors périmètre.** Ni révision des prix, ni collecte de prospects, ni création de profils, de pages géographiques ou de témoignages. Pas de changement des autorisations d’entraînement. La suite du P0 se valide localement avant tout feu vert distinct de diffusion.

**Principes.** Conserver les URL françaises. Préfixer les traductions par /en. Réutiliser les composants, les métadonnées et les instantanés publiés. Ne jamais lire les tables privées. Une panne ne signifie pas un retrait.

| Problème | Intervention et surface | Preuve attendue |
| --- | --- | --- |
| Langue volatile | Routage public, sélecteur et partage | Une URL canonique par langue, relations réciproques, retour et saisies conservés |
| Contenu réservé au JS | Rendu React, réponse HTTP et lecture du CMS public | 28 pages FR et traductions disponibles, un H1, corps lisible sans JS, mêmes titres et contenu après chargement |
| Index périmés | Générer HTML, sitemap et guide de liens sur le même inventaire | Publication, renommage et retrait sur une fixture ; pas de formulaire ou de brouillon, vraie absence 404, panne 503 |
| Attribution faible | Auteur, dates, liens de contexte et graphe JSON-LD | Profils, 5 services, 7 articles et 7 projets vérifiables sans inventer de références |
| Une source externe fait perdre la page courante | Une règle de navigation commune aux sources, crédits, profils et textes du dashboard | Un nouvel onglet isolé pour les sites tiers, même sans JavaScript. Navigation, ancres, téléphone, e-mail et téléchargements internes inchangés |
| Visibilité non mesurée | Comparer les signaux techniques aux observations publiques et aux données propriétaires disponibles | État initial, limites et contrôles reproductibles, aucune promesse de classement |

## Livraison et reprise

- Les URL historiques restent françaises. L’anglais utilise `/en`. Une paire n’est annoncée que si les deux textes sont disponibles. Le français est la destination par défaut de la paire. Les alias connus redirigent vers la fiche correspondante.
- `npm run build` assemble les composants publics dans `output/public-render`. Hors Vercel, les HTML générés dans `dist` servent à la recette locale. Un build Vercel exige les paramètres **publics** de Supabase et n’expose que les ressources et la coque des parcours interactifs en statique.
- En environnement hébergé, `api/public-document.js` ne lit que les collections autorisées de `cms_public_documents`. Le HTML, `sitemap.xml` et `llms.txt` suivent l’état publié sans mutation ni reconstruction manuelle. Consultation sans session, sans cookie utilisateur, sans cache partagé. Ce choix privilégie le retrait immédiat. Surveiller la latence du premier octet, les erreurs 503 et le volume de lectures.
- Une traduction absente redirige temporairement vers la version disponible. Un retrait confirmé donne 404 et noindex. Une lecture échouée ou tronquée renvoie 503 et Retry-After. Le client conserve le dernier contenu valide de la réponse en cas d’échec de sa relecture.
- La fonction ne traite pas les devis, briefs, diagnostics ou le dashboard. Ni dossiers, ni coordonnées de prospects, ni prix dans le HTML public. Les sources web externes passent par `SiteLink` ; le contrôle du HTML vérifie l’onglet, l’isolation et l’indication traduite.

## Avant diffusion

1. Typecheck, tests, build, scan des fichiers modifiés et revue du diff. Comparer les deux versions du HTML avec et sans JavaScript. Rejouer `scripts/verify-ai-service.mjs` sur un build de démonstration si la fiche change.
2. Après accord, tester sur la Preview **déployée** : présence des fichiers du lecteur, entête noindex de la Preview, absence d’index statique prioritaire, URL en direct et en navigation, alternances, sources externes, liens de devis, accessibilité et stabilité mobile. Vérifier les ressources et API historiques. Aucune soumission de formulaire.
3. Reprise sélective depuis main si la recette est concluante. Contrôler la réponse brute et le rendu sur le domaine canonique. Si échec, revenir au déploiement validé précédent sans modifier le CMS ; pendant ce retour la publication des Services exige à nouveau un build.
4. Avec les accès autorisés, contrôler les URL dans Search Console, soumettre le sitemap, comparer requêtes, clics et demandes à 28 et 90 jours. Ne pas confondre autorisation des robots, indexation, visibilité et citations observées.
