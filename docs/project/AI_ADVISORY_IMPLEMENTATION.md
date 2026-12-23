# Conseil et accompagnement IA — spécification locale

Last reviewed: 2026-12-22

## Contexte

Le site présente quatre offres publiques et un parcours unique de demande de devis avec brief facultatif. La cinquième offre doit rester centrée sur les usages de l’IA générative appliqués à la communication.

## Objectif

Ajouter l’offre bilingue « Conseil et accompagnement IA » / « AI Advisory for Communications », son diagnostic facultatif et ses surfaces SEO/GEO, sans prix ni appel à un service d’IA.

## Non-objectifs

- formation, développement technique, automatisation métier ou production audiovisuelle ;
- promesse de gain, tarification ou modification de l’estimateur ;
- publication CMS, envoi réel ou déploiement pendant cette passe.

## Principes

- Le devis direct reste possible sans diagnostic.
- Le diagnostic explique ses règles et peut recommander l’offre IA, une autre offre, ou aucune prestation.
- Les trois modalités sont le conseil personnalisé en IA, l’audit des usages de l’IA et l’accompagnement au changement. Elles s’adressent aux particuliers, aux indépendants et aux organisations, y compris pour communiquer au nom de clients.
- Aucune question ne demande de contenu confidentiel, de nom d’outil ou de donnée personnelle tierce.
- Le CMS publié reste la frontière de visibilité en production ; le code local ne publie pas un brouillon.
- Le build Vercel exige les paramètres publics du CMS. La version statique nécessite un nouveau build après publication ou retrait. Avec le [lecteur public dynamique](PUBLIC_SEARCH.md), le catalogue, les fiches et les index lisent le même ensemble de publications à la requête. Vérifier le déploiement du lecteur avant de lever la règle de rebuild.

## Chantiers

1. Catalogue et fiche de service FR/EN.
2. Diagnostic adaptatif, résumé et contrat de devis/dashboard.
3. Métadonnées, données structurées, maillage, sitemap, `llms.txt` et HTML initial des routes Services.
4. Tests de décision, non-régression des quatre offres, build et recette navigateur locale.

## Critères d’acceptation

- Les huit scénarios de décision aboutissent au résultat documenté et explicable.
- Le diagnostic est facultatif, adaptatif et repris dans le devis sans ressaisie.
- Les demandes `ai-advisory` sont validées et lisibles dans la boîte « Devis et briefs ».
- Les pages Services ont un titre, une description, un canonical, un H1 et un contenu cohérents dans le HTML initial et après JavaScript.
- Les contrôles typecheck, tests, build, sécurité et diff passent sans publication.

## Recette visuelle de la fiche

L’illustration IA doit être distincte de l’ancien audit et commune à la fiche et au catalogue. Conserver les mots entiers dans le titre, deux actions côte à côte en tête (devis, diagnostic), puis deux en fin de page (devis, question). Ne pas afficher de rubrique de réalisations vide. Contrôler en FR/EN de 320 à 1 494 px, sans modifier les règles du diagnostic ni les autres offres.

La fiche IA remplace les listes génériques par trois situations : conseil individuel, audit des usages, accompagnement au changement. Chaque situation relie le besoin à l’intervention et à son résultat. Le pré-rendu et la fiche interactive doivent présenter le même contenu FR. Ne pas faire de la confidentialité un argument de vente ; conserver les précautions de saisie du diagnostic.

Sur la page Services, espacer l’introduction, le choix des offres, l’aperçu et les deux actions finales. Chaque intitulé doit garder une marge suffisante sur une ou deux lignes. Conserver l’ordre des offres, le survol et la navigation clavier. Contrôler les cinq sélections sur ordinateur, tablette et mobile en français et en anglais.

## Préparation du contenu

Dans le document bilingue du service, garder le même ordre dans les quatre listes : intitulés (`bullets`), situations (`targetAudience`), interventions (`whatIsIncluded`) et résultats au futur (`concreteApplications`). L’association en trois rubriques exige trois lignes renseignées par liste. Vérifier leur ordre dans chaque langue avant publication. En cas de liste incomplète, la fiche affiche les interventions seules sans reconstituer de promesse.

Recette locale : après le build de démonstration, lancer `node scripts/verify-ai-service.mjs http://127.0.0.1:5205` contre un serveur Vite Preview. Le script compare le HTML initial au rendu interactif sur les deux URL de la fiche puis ouvre le diagnostic au clavier, sans envoi. `OFFLINE_FONTS=1` vérifie les polices de secours. Ce test ne remplace pas une recette de la fonction sur la Preview Vercel.

<details>
<summary>Visuel de la fiche et du catalogue : source et prompt</summary>

Illustration produite avec l’outil intégré image_gen à partir d’une planche des quatre visuels de services, exportée en WebP 1 200 × 800 : `src/assets/folio-conseil-ia.webp`.

Use case: photorealistic-natural. Input image 1: style reference contact sheet of four separate existing service photographs, NOT the output layout. Create ONE full bleed 3:2 landscape editorial still life photograph for a fifth service, AI advisory for communications. Match these exact tactile, warm, tightly framed art-directed macro paper photographs and strong low sunlight from upper left casting slanted window shadows. Fresh composition: two overlapping dimensional cut-paper speech bubbles with clearly cut speech tails pointing in opposite directions, resting on deckled sheets of dusty rose, apricot and deep wine-red cotton paper. Upper left speech bubble in rich burgundy card bears three small raised cream paper dots in a horizontal row, like a conversation in progress. The second larger ivory speech bubble in the foreground at lower right bears a precise dark burgundy letterpress diagram of a tiny neural network: 3 columns of connected small solid round dots, fine intersecting lines fanning out and converging. A single confident hand-drawn red pencil check mark at the right of that diagram suggests human review. A sharpened oxblood wooden pencil enters diagonally from the bottom right edge, tip next to check mark. Make the two speech shapes large, sculptural, beautifully simple, optically centered and legible at thumbnail size. Organic imperfections, matte visible paper fibers, dimensional shadows, tactile and real, warm color grading like reference. No words or letters, no logos, no watermark, no hands, no magnifying glass, no sparkle, no robots, no screens or gradients, no UI, no borders, no panels, no collage of photos. Single photograph only.

</details>
