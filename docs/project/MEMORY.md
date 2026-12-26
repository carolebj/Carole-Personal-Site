# MEMORY.md

## Purpose

This file is the project-level memory for the Carole Personal Site repo. Keep it short, current, and useful for future agents working on the site.

Last reviewed: 2026-12-25

## Project Control Center

- The exclusive control task is `🗼 Carole Personal Site — Centre de contrôle`
  (`019ff632-f77f-7a33-be83-d9723b32e8f6`). Its operating protocol and compact
  task register live in `docs/project/CONTROL_CENTER.md`.
- Every Carole task must synchronize material milestones, real blockers and its
  final report with that center. A secondary blocker is escalated while
  independent work continues; only the affected action is paused.
- Coordination stays lightweight and strictly limited to Carole Personal Site.
  The center does not govern other projects, and the project memory does not
  become an activity log.
- The canonical replacement for the public `SparklesIcon` is D3-A, the
  irregular editorial asterisk named “Équilibre éditorial”, with its validated
  current nucleus. Centralize and reuse that exact glyph on public surfaces;
  do not apply the replacement automatically to the admin icon map.

## Current Branch Workflow

- Main production history lives on `main`.
- Start isolated work on a dedicated task branch based on the current `dev`. Only the centre publishes with explicit approval, first to `dev`, then to `main` after testing the preview. Keep the estimator and pricing separate.
- Check with `npm run typecheck`, `npm run test:unit`, `npm run build`, `npm run security:scan`, and the relevant browser flows. Use an isolated database for `cms:verify`: it writes test data.
- Vercel build settings: framework `Vite`, build command `npm run build`, output directory `dist`.
- See [public delivery contract](PUBLIC_SEARCH.md). The public reader in this branch uses the published CMS for initial HTML, sitemap and discovery links. Dashboard and forms remain isolated, non-indexable app-shell routes. Until deployment is verified, the existing static Services snapshot still requires a rebuild.
- Vercel project `carole-personal-site` belongs to **Carole’s Team**. The canonical public domain is `https://www.carolebj.com`, with `https://carolebj.com` redirected to it; public documentation and links must use the canonical domain rather than a technical `.vercel.app` alias.
- Vercel GitHub integration is connected to `carolebj/Carole-Personal-Site`.
- When the GitHub repository is private, the Vercel Hobby workflow requires
  production releases to end with a commit created by Carole's GitHub account,
  which owns the linked Vercel team. This rule is currently suspended because
  the repository was made public on 2026-07-14. While it remains public,
  contributor-authored branch pushes and pull requests may use Vercel's free
  public-repository collaboration path; confirm this with the first deployment
  created after the visibility change. If the repository becomes private
  again, contributors must return to a dedicated branch and Carole must merge
  into `main` with **Create a merge commit** so the release ends with her commit.
- Use only `https://preview.carolebj.com` for review of `dev`. Verify remote SHA, Vercel status and the rendered pages separately.
- Vercel Authentication is disabled for the project; both production and `dev` preview URLs are publicly reachable without login.
- The Supabase Free project was restored from an inactivity pause on 2026-07-11. Production runs a secured daily Vercel Cron keepalive (`/api/supabase-keepalive`, 06:17 UTC) that performs three minimal public CMS reads; `CRON_SECRET` must remain configured only on Vercel Production.
- Vercel must define `VITE_SUPABASE_URL` and
  `VITE_SUPABASE_PUBLISHABLE_KEY` for both Preview and Production; otherwise
  `/dashboard` intentionally runs in local demo mode and public pages use i18n
  fallbacks. Redeploy after changing these build-time variables.
- The legacy `/admin` URL redirects to `/dashboard`.
- The Services page uses a CMS-controlled `featured` flag for the single “offre en vogue”. The featured service receives the large editorial spotlight but remains present in the complete offer list. Editors can switch the featured published service directly from the Services collection list in the dashboard.

## CMS Direction — Custom Dashboard + Supabase

Sanity Studio has been **replaced** by a fully custom admin dashboard backed by Supabase.

### Dashboard
- Lives at route `/dashboard` (lazy-loaded, outside the main `Layout`).
- All dashboard source code is in `src/admin/`.
- Schema-driven: content types and fields are defined in `src/admin/schema.ts`; forms are generated from that definition.
- Authentication: email + password via Supabase Auth. Only authenticated users can write.
- When `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` are absent, the dashboard falls back to a `localStorage` demo store (useful for local UI work without a real backend).

### Supabase Backend
- Project URL: `https://ztrcnlirfbmjnzcovpgj.supabase.co`
- `cms_documents` contient la copie de travail authentifiée (brouillon, ordre,
  métadonnées, corbeille).
- `cms_public_documents` contient uniquement le dernier snapshot publié et est
  la seule table de contenu lisible publiquement.
- `cms_revisions` conserve les 10 dernières sauvegardes par document.
- Migration additive : `supabase/migrations/20260610194517_editorial_workflow.sql`.
- RLS : lecture publique uniquement sur les snapshots publiés ; gestion des
  brouillons et révisions réservée aux comptes authentifiés.
- Media assets in a `media` Storage bucket (public read, authenticated write).
- Database schema and RLS policies: `supabase/schema.sql`.
- Seed: `npm run cms:seed` ajoute seulement les documents absents. La remise à
  zéro exige `npm run cms:reset -- --confirm=RESET_CMS` et crée d'abord un export.
- Agent verification: `npm run cms:verify` est non destructif et nettoie
  uniquement ses documents `__E2E__`. `--seed` initialise les contenus manquants.
- Use `VITE_SUPABASE_PUBLISHABLE_KEY` (new Supabase recommended key); `VITE_SUPABASE_ANON_KEY` is accepted as fallback for older setups.

### Content Types
Singletons (one doc per type): `homePage`, `aboutPage`, `cvPage`, `siteSettings`.
`homePage` groups: `hero`, `manifesto`, `about`, plus home section headings `servicesSection`, `testimonialsSection`, `contactSection` (titles/subtitles editable in dashboard; i18n fallback when CMS off or field empty).
Collections (multiple docs): `service`, `blogPost`, `testimonial`, `cvSection` (published CV), `cvEntry` (legacy archive).
The CV reads cvPage and cvSection. Downloads format the same rendered snapshot with pdf-lib. Before rollout follow docs/workflows/AGENT_DEV.md for the one-time seed and header review. Never merge legacy cvEntry records into the public model.
Blog : le champ texte bilingue accepte des blocs séparés par une ligne vide (intertitres ##, citations >, liens, images, carrousels :::galerie avec séparateur --- et tableaux à barres verticales). BlogBody assure le rendu partagé. Les couvertures distinguent texte alternatif, légende localisée et crédit source/licence. Le sélecteur Commons propose le sujet recherché comme légende modifiable et conserve une URL externe. Vérifier les droits sur la fiche avant diffusion. Le résumé FR facultatif passe par /api/translate et le Worker (tâche blogTakeaways). Les propositions ne sont ajoutées au brouillon que sur sélection.

Les champs facultatifs originDate et revisionDate distinguent l’origine éditoriale de la dernière révision. publishedAt reste la date de publication et sert de repli sans origine.

Blog categories: champ localisé `blogPost.category` (pas de collection séparée — les filtres du blog dérivent des libellés présents sur les articles publiés).
Carnet — Ressources & communautés: `resource` (plateformes/outils), `community` (communautés africaines).
Carnet — Lectures & références: `book` (ouvrages recommandés), `reference` (articles & newsletters).

The `resource` and `community` types are **distinct** — no "type" selector field. Same principle for `book` vs `reference`. The menu context determines the content type; no ambiguity for the editor.

### Dashboard UX (editor ergonomics)
- Carnet sidebar uses **exclusive accordions**: `Ressources & communautés` and `Lectures & références`. Opening one collapses the other; first click lands on the default child (`Ressources` / `Ouvrages recommandés`).
- Save affordances follow Nielsen-style visibility: **Enregistrer** disabled when nothing changed, active when dirty, spinner while saving, toast on success/error, `Modifications non enregistrées` label, confirm before leaving with unsaved edits.
- Initial content load uses skeleton placeholders instead of a blank wait state.
- Shared Carnet illustrations live once in `public/cms/resources/`. The public site, dashboard and Storage seed use the same files. Do not duplicate them as bundled imports. Book covers use Google Books image URLs.

### Workflow éditorial (2026-06-10)
- Migration appliquée au projet client `ztrcnlirfbmjnzcovpgj` : 30 documents
  préservés, 30 snapshots publics et 30 révisions initiales. Les migrations
  locales portent les mêmes versions que l'historique Supabase.
- `npm run cms:verify` passe sur le projet client : publication, mise à jour,
  restauration de révision, ordre public, dépublication, corbeille, fallback
  public et état d'erreur dashboard. Les documents `__E2E__` sont supprimés en
  `finally`.
- Tous les types, singletons compris, utilisent une copie de travail et une
  publication explicite. Enregistrer ne touche pas au snapshot public.
- Statuts visibles : publié, brouillon, modifications à publier, corbeille.
- Validation centralisée dans `src/admin/schema.ts` + `validation.ts` :
  Accueil/About/Services/Blog bilingues ; Témoignages/Carnet/CV français requis.
- Aperçu FR/EN pour chaque type, ordre manuel des collections, recherche,
  filtres statut/langue/date, historique restaurable et corbeille 30 jours.
- Les slugs sont uniques par type. Les médias orphelins sont nettoyés en différé
  avec `npm run cms:media:cleanup`.
- **Shared reader**: `src/app/pages/BlogArticleContent.tsx` renders the article identically for the public page (`BlogArticle`, `interactive`) and the dashboard preview (`BlogPreview`). It accepts a plain-text `body` (paragraphs split on blank lines via `bodyToParagraphs`), PortableText blocks (legacy), or `sections` (i18n fallback).
- **Bug fixed**: `body` is plain localized text, not PortableText. It was being passed to `<PortableText>` on the public blog page **and** the home `manifesto`/`about` sections (broken render). Types are now honest (`body?: LocalizedValue`); `Home.tsx` renders paragraphs via `bodyToParagraphs`.
- **Verification**: le script couvre brouillon invisible, aperçu FR/EN,
  publication et mise à jour, stabilité du snapshot public pendant l'édition,
  restauration de révision, ordre public, dépublication, corbeille/restauration
  et erreurs réseau avec fallback/réessai.
- **Bugs révélés par l'E2E** : l'égalité dirty est désormais indépendante de
  l'ordre des clés JSON ; l'horodatage technique utilise `publishedAtMeta` et
  n'écrase plus le champ éditorial `blogPost.publishedAt`.
- **Parité contenu et médias (2026-06-10)** : `npm run cms:backfill` simule une
  fusion récursive qui complète uniquement les valeurs vides ; `-- --apply`
  téléverse les médias, crée les révisions puis republie. La première passe a
  enrichi 14 documents sans écraser les ajustements existants. Les 30 documents
  actifs correspondent aux 30 snapshots publics, sans contenu requis incomplet.
- **Médias pilotés par le dashboard** : portraits accueil/À propos/témoignages,
  couvertures blog et image Open Graph sont dans Supabase Storage avec textes
  alternatifs FR/EN. Les 18 URL d'images publiées ont été vérifiées en HTTP.
- **CMS autoritaire** : dès qu'une lecture Supabase réussit, les pages utilisent
  ses champs et ses collections tels quels. Les dictionnaires i18n ne remplacent
  plus silencieusement un champ CMS vide ; ils restent le fallback global en cas
  d'erreur ou de configuration absente.

### Dashboard polish — delete flow & CMS parity (2026-06-10)
- **Delete safety**: les suppressions passent par une corbeille restaurable ;
  la suppression définitive efface aussi l'historique. Les écritures invalident
  le cache du lecteur public.
- **Empty collections**: `useCmsCollection` sets `usingCms: true` when Supabase fetch succeeds even if `[]` — prevents i18n resurrection after deleting all items.
- **Content parity fixes**: Footer reads `siteSettings` flat social fields + CMS services; Home uses the local optimized hero portrait and about image on the public page; Readings uses CMS book cover URLs. `CmsSiteSettings` typed with `instagram` / `linkedin`.
- **Admin UI**: collection rows `items-start`, editor toolbar wraps, localized list delete button alignment.

### Completed CMS foundation work (2026-06-10)

- ~~Home section headings via CMS~~ — `homePage.servicesSection`, `testimonialsSection`, `contactSection` (2026-06-10)
- ~~About page + CV header via CMS~~ — `aboutPage`, `cvPage` singletons (2026-06-10)
- ~~Orphan `category` collection~~ — supprimée (2026-06-10) ; taxonomie blog = `blogPost.category` localisé
- ~~SEO metadata from `siteSettings`~~ — `seoPages`, `siteUrl`, `ogImage` ; `src/app/components/Seo.tsx` + overrides articles/services (2026-06-10)

### Public Site Data Layer
- Hook file: `src/cms/cmsContent.ts` — exports `useCmsCollection(type, fallback)`, `useCmsSingleton(type, fallback)`, and `cmsImageUrl(image)`.
- The page URL dictates its language: French without prefix, English under `/en`. Locale changes keep search, hash and navigation state. Public links use the existing localized router or `SiteLink` for dynamic URLs. External web links open in a new tab with `noopener noreferrer` and an accessible hint. Keep internal routes in the same tab, and preserve native email, phone and download actions.
- Hooks revalidate published snapshots without erasing server content on temporary failure; a successful empty result is authoritative. Never embed private tables. Publication and language availability are checked before building discovery links.
- **All** public pages now read from Supabase: `Home`, `About`, `Services`, `ServiceDetail`, `Blog`, `BlogArticle`, `Cv` (header + entries), `Navbar`, `Footer`, `ToolsInspirations`, `ReadingsReferences`.
- Images are flat public URLs (`CmsImage = { url, alt }`); resolve with `cmsImageUrl()`.
- `i18n` locales (`fr.tsx`, `en.tsx`) are now **fallback only**, not the primary source of truth.

### Sanity — REMOVED (2026-06-10)
- Sanity is fully removed: packages (`sanity`, `@sanity/client`, `@sanity/image-url`), `src/cms/client.ts`, `queries.ts`, `useSanityQuery.ts`, `studio/`, `sanity.config.ts`, `sanity.cli.ts`, `scripts/embed-studio.mjs`, `scripts/dev.mjs`, `scripts/migrate-categories.mjs`, and all `VITE_SANITY_*` / `SANITY_STUDIO_*` env vars.
- `vite.config.ts` no longer has the Sanity vendor chunk or the `/admin` → Studio redirect.
- Do not reintroduce Sanity. Content changes go through the dashboard + `scripts/seed-supabase.mjs`.

## Active Redesign Direction

- The portfolio is being refactored from a classic community-manager portfolio into a digital communications officer portfolio for Carole T., with social media as one part of a broader communication role.
- Design source: Figma file `bHEzxP453lgz2LGEqWnOZl`, node `1:3`.
- The visual direction is warm editorial minimalism: cream surface, plum/rose accents, peach/terracotta support colors, large Newsreader headlines, compact Inter navigation and labels.
- Current page structure:
  - bilingual editorial hero linking to Services. CMS-selected work cards follow Services and lead to the portfolio index at `/realisations` or individual project pages at `/realisations/:slug`. The workProject collection feeds the index, detail pages and home selection. Dashboard order is preserved within each group. headline promotes a project on the index, featured independently selects it for Home. Tone, icon and brick motif belong to the project. Locales seed the seven original projects and supply offline defaults. Before rollout the control center must initialise the collection once with CMS_ONLY=workProject npm run cms:seed and verify both working and published copies. An empty published collection is intentionally empty. The About narrative and CV metrics remain separate.
  - manifesto
  - about/presentation, with a bilingual editorial band before the contact CTA. Local aboutEditorial copy connects the published English studies story to Urban FM, Women’It, Wegal Space, AfriCitizen and two project links (Fellowship and Forum).
  - Home groups all published canonical offers into pairs, with three in the
    last desktop row for an odd count above one. Style follows the service slug.
    Services, articles and work detail pages wait for the public CMS response
    before declaring a missing page. A network failure offers a retry instead.
  - Five CMS-backed offers at `/services` and `/services/:slug`: Stratégie
    éditoriale, Communication & visibilité, Création de contenus, Identité
    visuelle, and Conseil et accompagnement IA. The IA offer stays within
    communication work, does not sell training, and makes no automated gain
    promise. The orientation
    at `/services/orientation` carries the visitor's choices into one quote request
    at `/services/:slug/devis` (or `/services/orientation/devis` if undecided).
    The guided or free-form brief is optional. No pricing step or calculator link.
    The IA quote can start with an optional, explainable diagnostic before contact
    details. It can recommend one of three IA modalities, another existing offer,
    or no current service; visitors can modify or decline the recommendation and
    may always request a quote directly.
  - `/api/client-brief` saves `quote-v1` in `brief_submissions` before notifying
    Carole. Review in **Devis et briefs** alongside older submissions. Preserve
    idempotency on retry, use private signed images and verify email before sending
    an optional client copy. Preview and production share data: test writes and
    mail in isolation unless a live test is explicitly approved.
  - Legacy `/services/:slug/brief-client` composers and the price estimator
    remain separate on dev for compatibility. The public offer pages use /devis.
  - testimonials
  - contact/get-in-touch form section
  - `/cv` ties metrics to individual roles and campaigns, with separate recognition, volunteer work and qualifications. Keep Facebook views separate from LinkedIn impressions. After CV edits, regenerate the static FR/EN downloads with `node scripts/export-cv.mjs 5186` against local Vite (replace port as needed) and check A4 pagination. Exclude private references.
  - simplified footer with social/contact links and language switcher
  - blog at `/blog` and latest published blog posts on the Home/navigation lot
  - Carnet is a separate resource space at `/carnet/outils-inspirations` and `/carnet/lectures-references`
- Current design decisions:
  - a site-wide copywriting and UX-writing pass is planned across public pages
    and blog articles, starting with the About page. Challenge information
    hierarchy, repetition, paragraph length, CTA clarity, microcopy and FR/EN
    parity; preserve verified facts, review proposals before publication, and
    apply validated wording through the CMS-authoritative content workflow.
    Favor a fluid, pleasant reading rhythm over aggressive compression, use
    logical connectors when they genuinely advance the thought, and avoid
    disruptive colon-led turns in public-facing body copy. On the About page,
    describe the professional posture and quality of the collaboration without
    exposing a detailed methodology or turning the page into a service list.
    Before validation, reread the entire page as one continuous text so that
    adjacent sections do not recycle the same promises or vocabulary. The
    closing transition may welcome readers whose needs are still taking shape,
    while the final CTA separately explains what to share to begin the exchange
  - the About page copywriting pass was validated and published on 2026-07-14.
    Its CMS model now uses `support` for the single “Comment je vous accompagne”
    block. The former `work` and `approach` fields are removed from the active
    working document and public snapshot during targeted synchronization; CMS
    revisions may retain them as intentional editorial history. Track every
    remaining public-page copywriting pass as its own top-level TickTick task
    rather than as a subtask of About. Plan a separate site-wide cleanup to
    identify unused fields, orphaned content and CMS data no longer consumed by
    the public or dashboard applications
  - the homepage hero and About teaser were realigned with Figma node `94:2` on
    2026-07-17. The hero reads “Construire une communication claire &
    engageante.” and explains that Carole coordinates content, campaigns and
    visibility actions so the brand speaks with one clear voice. The About
    teaser emphasizes her role in organizing a brand's voice while preserving
    its singularity, with the CTA “Découvrir mon approche”. Its visual uses the
    local `carole-about-static.png` poster and `carole-about-motion.mp4` motion
    asset, plus rectangular rounded graphic forms rather than blob masks. The
    dev-only Visual tuning panel on the home page controls hero radius/crop and
    hero image width/height/zoom/position, plus about media crop,
    image/video-specific dimensions, mask width/height, radius, inset and
    rotation. It has a draggable header handle and persists its panel position
    in localStorage so it can be moved away from the visual being tuned; copy
    its values before baking final positioning into code. The about motion asset
    treats the static image only as a loading/error fallback: once the video can
    render, the video becomes the primary media and stays visible while paused
    or playing. On first stable viewport entry, wait briefly, play the video
    once, then reset it to the first frame and pause. On hover/focus, play from
    the first frame; if hover persists, restart when it ends; on exit, finish the
    current run and pause again. The motion asset is encoded as broadly
    compatible H.264/AVC rather than HEVC so Chrome on Linux can decode it. Keep
    its native `720 × 900` resolution: lower-bandwidth presets at `288 × 360` or
    `384 × 480` visibly degrade the image-like rendering on high-density
    displays. The file is about 6.2 MB; `preload="metadata"` and the static image
    fallback preserve the initial experience while it becomes playable.
    Reduced-motion mode suppresses automatic and hover playback but keeps the
    video available through an explicit play control. Both fallback image and
    video share the same subtle color filter.
    The hero portrait uses optimized theme-specific assets:
    `carole-home-portrait-light.webp` for light mode and
    `carole-home-portrait-dark.webp` for dark mode, both with their background
    already included, so the hero image frame should not add its own yellow
    background. Current baked visual tuning uses hero scale `1.24`, hero X `3`,
    hero Y `11`, about media scale `1.11`, about mask width `92`, and about
    video width `92.5`.
    Keep `homePage/homePage` synchronized with the FR/EN i18n fallback so CMS
    hydration never replaces the selected copy after first render. English copy
    must be transcreated rather than translated literally: preserve the idea,
    benefit and confidence level while using idiomatic English. The hero badge
    reads “Carole Tonoukouen / Faiseuse de waouh” in French and “Carole
    Tonoukouen / Making wow happen” in English; hovering the badge shows a hint
    inviting a long click/tap, then holding the badge fills a subtle progress
    layer and triggers full-screen confetti plus the lightweight
    `waouh-anime.mp3` Easter egg when audio haptics are enabled. Keyboard users
    can trigger the same Easter egg explicitly with Enter or Space. The current
    English hero begins “Build communication that’s clear & engaging.” and the
    teaser CTA is “Discover my approach”
  - the hero “wow” MP3 is primed silently on the first real pointer/key
    activation so the delayed hover Easter egg can play after browser audio
    unlock. If there has been no user activation yet, browsers may still block
    sound; keep the confetti as the guaranteed visual fallback
  - keep the globally reduced scale validated on a 13-inch MacBook: lower nav height, smaller max content width, lower hero title/image caps, tighter buttons, and reduced section padding
  - use the Figma-derived hero/about portraits and exported decorative arc
  - use local Liberation Serif Italic for manifesto accent text
  - keep hero and manifesto backgrounds visually continuous, with the about section on white
  - Home, Navbar and Footer use `usePublicOffers` to present Editorial strategy, Communications and visibility, Content creation and Visual identity in that order. The catalogue follows the same selection. Do not derive offers from pricing rules.
  - show service card color corners on hover only
  - keep motion purposeful: light section entry fades, service hover lifts, and
    hero visual levitation remain subtle. In the estimator, a short progressive
    blur with three sparse glints is reserved for the calculation reveal; it is
    not a reusable decorative sparkle pattern. Client Brief section transitions
    clarify progress and always respect `prefers-reduced-motion`
  - the desktop Home service cards use delayed mouse intent, cancel expansion on scroll and let browser text wrap follow the animated grid. Desktop rows reserve the height needed at each card’s narrowest hover width to keep the next sections fixed. Touch and reduced-motion layouts keep their natural height.
  - Parcours groups a portrait link to À propos with illustrated links to the portfolio index and CV. Desktop disclosure menus share one hover indicator and use the existing opening and closing cues after Web Audio activation.
  - the desktop header collapses on downward scroll into a centered logo pill, returns on upward scroll or when the pill is clicked
  - Home recommendations use a silent carousel with timed rotation and a manual pause control on a black section, with a raised charcoal card, light angled cards spread to the viewport edges, and rounded arrow controls. Side cards lift on hover and slide to the center when selected. Hover never pauses the eight-second timer. Manual pause persists through card changes; the timer also suspends off screen, in a hidden tab or while a side card has keyboard focus. Reduced motion starts with rotation off. When at least one recommendation is available, up to four grain-blurred placeholders complete the public carousel to five cards. Published recommendations take priority.
  - blog article links use continuity/view transitions from list cards to article pages
  - Carnet pages use a minimal document-like layout with search and interactive resource cards
  - Carnet resource cards keep imagery dominant at rest, anchor their title block 24px from the bottom, and reveal the “À propos” panel with a controlled slide/blur on hover or focus; touch layouts keep the description visible, and the entire card opens the external resource
  - Known book covers are losslessly optimized local JPEG assets; the public reading page prefers them over Google Books URLs and the 3D book texture uses CSS rather than a remote asset
  - Reading references use editorial object metaphors by type: newsletters render as ring-bound ruled notebooks, while cited content renders as taped sticky notes with a folded corner
  - The footer reveal keeps its elastic opening, hover hold and long-press effect. Upward scrolling stays native: do not consume reverse wheel deltas or restart a spring on every tick. If a short gesture leaves the panel partially visible, close the remaining gap after the gesture.
  - “Cotonou sous la neige”: one published `siteSettings.seasonalFooter.mode` controls paper trim (right branch only) and the second footer. Automatic from 15 December through 1 January inclusive in Cotonou. Recheck at midnight and when a tab resumes. The dashboard shortcut appears 1 December through 1 January and focuses the permanent Christmas setting, never publishes a draft. Show the public state separately from pending edits. An early start (`early-YYYY`) works only in that December and expires with the season; `standard` keeps the waves. Test date boundaries, the following year, and draft isolation. The signed-in dashboard shares the seasonal switch: static holly in the sidebar and a snowman by the overview greeting only. Keep forms, data, print, estimates and static HTML free of decorations. Optional bilingual lines override the greeting. The ornament links to `#noel` without leaving the page.
  - On both home pages, keep the branch and crystals on the right only. Leave the left margin of the headline clear. Other pages keep their corner branches.
  - Preserve the normal footer’s resistance on entry, timed return, and free upward scroll. Hover, focus and holds keep the scene open. Load artwork near the viewport, suspend it offscreen. Reduced motion freezes ambient movement, not intentional clicks and holds. No pause button. Hits use the cropped panorama’s coordinates. A sustained press builds a viewport snowstorm; release clears it, Escape cancels.
  - subtle audio haptics are enabled by default and can be toggled via the sound button next to the language selector in the footer
  - the former design brief is now the Visual Identity Client Brief. Its legacy
    `design_brief_submissions` remain readable, while the five new bilingual
    Client Briefs use adaptive service-specific questions, local persistence,
    review-before-submit, signed private asset uploads and the unified
    authenticated dashboard view “Briefs clients”
  - the project estimator is a complete single-service-at-a-time product,
    delivered through successive implementation lots rather than a reduced
    first version. A direct path retains exactly one chosen service; the guided
    path uses three accessible diagnostic questions to recommend one primary
    service and names other relevant needs only as separate future estimates.
    XOF is
    the canonical pricing currency and default display; EUR uses the fixed
    BCEAO parity and USD uses a dated BCEAO reference rate. Every generated
    estimate is stored separately for 15 days, while contacts are deduplicated
    by normalized email. The estimate is visible without email. Each service has
    its own pre-existing, versioned Client Brief template; estimator answers only
    prefill semantically compatible fields. The existing Design Brief becomes
    the Client Brief for Visual Identity. Email is required only when a completed
    Client Brief is downloaded, while submission to Carole and commercial
    consent remain separate actions. After the estimate, the user may optionally
    open the one associated Client Brief; compatible fields are prefilled but the
    brief also remains independently accessible from its service page. The
    Visual Identity Brief must preserve the former Design Brief's illustrated
    logo families, eyedropper palette, inspiration links/uploads and adaptive
    educational questions inside the newer private PDF/submission workflow. A
    development/Preview-only demo FAB provides isolated fictional scenarios for
    the estimator and every Client Brief without writing server data. Durable
    product scope and acceptance criteria live in
    `docs/project/ESTIMATEUR_PROJET_SPEC.md`; the five template structures live
    in `docs/project/BRIEFS_CLIENTS_SPEC.md`. The additive private schema lives
    in `supabase/migrations/20260715193000_estimator_data_architecture.sql` and
    the operational email/PDF workflow in
    `supabase/migrations/20260715233000_client_brief_workflow.sql`; cleanup and
    integrity hardening live in `20260716001000_client_brief_retention_cleanup.sql`
    and `20260716013000_client_brief_integrity.sql`. Five deep,
    service-specific bilingual definitions live in
    `shared/client-brief-contract.js`; only their persistence/rendering engine
    is shared. Users can defer an unknown answer and resume locally, but must
    complete required fields and confirm estimator-prefilled values before
    download or submission. Downloads use a 10-minute email code and a private
    15-day signed PDF; submission and optional commercial consent are separate
    actions. All four migrations are applied to the linked Supabase project and
    the five FR plus five EN version-2 templates are published. Future template
    changes must increment the immutable version and use
    `npm run briefs:publish -- --apply`. The data architecture documented in
    `docs/project/ESTIMATOR_DATA_ARCHITECTURE.md` keeps estimator
    writes and private reads are server/service-role only, published Brief
    template definitions are the sole browser-readable data, and estimate
    purges logged after the exact 15-day retention window. Production activation
    still requires the server Brief secrets in Carole's Vercel project; the
    currently authenticated local Vercel account cannot access Carole's Team,
    so the repository must not be relinked to a different project as a shortcut
  - the estimator pricing catalog is active under
    `2026-07-15-benin-calibration`. It uses XOF bases and explicit service rules,
    a Benin/startup-small/local/one-language/normal-delay baseline, a 5,000 XOF
    conservative rounding policy, and no automatic tax until Carole's fiscal
    regime is confirmed. `organizationScale` and `clientLocation` capture real
    governance and coordination load. The optional budget range never changes
    the price and is not compared with the estimate in the public result. The CLOGIS reference
    scenario is 435,000–805,000 XOF at fair value, while the historical 200,000
    XOF compromise remains an exceptional commercial discount rather than a
    reusable tariff. Calibration sources, inclusions and revision rules live in
    `docs/project/PRICING_CALIBRATION.md`, and publication is deliberately
    gated by `npm run estimator:pricing:publish -- --apply`: unresolved pricing
    decisions block the command, and one service-role-only transaction RPC
    publishes the model and its three exchange-rate snapshots atomically
  - CLOGIS was split into its own project on 2026-06-28: `/Users/mrsteven/Documents/GitHub/CLOGIS`. The brief originally came through Carole's design brief flow, but project follow-up, memory, sources, and deliverables should now live in the CLOGIS project.
  - blog/testimonials content pass (2026-06-21): public testimonials use real
    portrait photography instead of illustrated placeholders; blog articles use
    real photo covers, varied dates, and more concrete editorial topics. The
    featured post is the case study `/blog/cas-client-coworking-cotonou`, and
    the Services menu case-study card now links to this blog article instead of
    a service detail page. CMS blog/testimonial documents were synchronized
    directly because Supabase is authoritative when configured.

## Implementation Notes

- The About page keeps its image field CMS-authoritative and uses the bundled
  `src/assets/carole-about-portrait.avif` portrait as the local fallback.
- The published `siteSettings` document uses `https://www.carolebj.com` as
  its canonical `siteUrl`. The cross-platform link preview uses the optimized
  1200×630 `public/carole-tonoukouen-social-preview.png` asset as its default
  Open Graph image and X Card image (`twitter:*` remains the technical metadata
  namespace used by X).
- `npm run cms:sync-i18n -- --only=<type>/<docId>` previews one CMS document;
  adding `--apply` saves and publishes only that target. Use the targeted form
  for page-by-page copy changes so unrelated editorial documents are preserved.
- The published `siteSettings` document uses Carole's Behance profile
  (`https://www.behance.net/caroletonoukouen`) and no longer carries the legacy
  Instagram placeholder. Its LinkedIn URL is
  `https://www.linkedin.com/in/caroletonoukouen/`.
- Contact forms submit to the server-only Vercel function `/api/contact`, which
  targets Carole's Gmail through her dedicated Resend account. Resend's
  **Emails > Sending** view is the operational delivery log; do not duplicate
  it with a mailbox inside the site dashboard. `RESEND_API_KEY` and
  `CONTACT_FROM_EMAIL` are encrypted on Vercel Preview + Production and must
  remain server-only. `carolebj.com` is verified in Resend through DKIM, SPF and
  MX records hosted at Namecheap, and the configured sender is
  `Carole Tonoukouen <contact@carolebj.com>`. A preview test from that sender was
  marked `Delivered` on 2026-07-12. Contact-message subjects use the identifying
  prefix `[Carole Site]`; do not reintroduce the word “portfolio” in this email
  label. The production contact form and branded HTML notification were
  validated end to end in Gmail on 2026-07-12. Production hardening still
  requires a durable anti-abuse layer.
  Resend Receiving is enabled for `carolebj.com`; Namecheap routes the root MX
  to `inbound-smtp.eu-west-1.amazonaws.com`. The production endpoint
  `/api/resend-inbound` verifies signed `email.received` webhooks, accepts only
  `contact@carolebj.com`, retrieves content and attachments with a separate
  full-access key, then forwards to Carole's Gmail with the original sender in
  `reply_to`. `RESEND_INBOUND_API_KEY` and `RESEND_WEBHOOK_SECRET` are encrypted
  in Vercel Preview + Production. The enabled Resend webhook targets
  `https://www.carolebj.com/api/resend-inbound` and listens for
  `email.received` events. A Gmail-to-`contact@carolebj.com` test completed with
  HTTP 200 on the first webhook attempt and was forwarded back to Gmail.
  Gmail's send-as alias `Carole Tonoukouen <contact@carolebj.com>` was verified
  on 2026-07-12 through the production inbound flow. Gmail can now send from
  the professional address. The contact notification's `reply_to` and branded
  reply button both resolve to the visitor email supplied by the form.
  Contact-form notifications use a branded HTML email based on the validated
  warm editorial proposal: segmented color strip, CT monogram, serif subject,
  sender identity card, plum reply button and compact transactional footer.
- Gmail uses two signatures for both `caroletonoukouen@gmail.com` and
  `contact@carolebj.com`: `Carole 01`, the full branded signature for new
  messages, and `Carole — Réponses`, a two-line compact signature for replies
  and forwards. The compact variant lives at
  `public/email-signature/replies.html`; Carole's serif name links to
  `https://www.carolebj.com` without an underline, followed by her role and a
  slim salmon accent rule.
  `api/contact-email.js` owns this template, escapes every visitor-controlled
  value, and `api/contact.js` retains a plain-text fallback plus `reply_to`.

- Keep routing in `src/app/routes.tsx` → `Layout` for public pages; `/dashboard/*` is outside `Layout`.
- `/estimer-mon-projet` reste dans le routeur public mais utilise son propre
  `EstimatorShell` : barre compacte avec retour au site, aucun menu public
  complet, et pied de page minimal. L'estimateur traite un service par parcours.
  Sous 1280 px, son récapitulatif est un tiroir droit qui s'ouvre au premier
  affichage ; son bouton reste en bas à droite et le bouton de démonstration,
  réservé au contrôle interne, se place au-dessus.
- Le passage au résultat de l'estimateur est précédé d'un interstitiel plein
  écran d'au moins 3,6 secondes : flou progressif, trois éclats discrets et
  quatre phases lisibles, avec une version statique pour
  `prefers-reduced-motion`. Les réponses demandant une étude manuelle sont
  nommées et renvoient directement à la question concernée. Les pannes de calcul
  utilisent des états publics distincts et actionnables (aperçu local,
  connexion, calibration, limite de fréquence, entrée invalide ou sauvegarde).
- Les cinq Briefs clients utilisent des contrats métier distincts en version 3.
  Chaque question porte une aide contextuelle directement sous son titre ; ne
  pas réintroduire d'aide générique ni d'encart séparé « pourquoi cette réponse
  compte ». Un préremplissage n'est affiché que si le Brief est ouvert depuis
  l'estimation source encore cohérente ; son indicateur n'est jamais une case à
  cocher et disparaît dès la première modification. Le report d'une réponse
  grise et désactive le champ sous l'état « À remplir plus tard ».
- Les dix définitions de contrats v3 (cinq services × FR/EN) sont publiées dans
  le projet Supabase `carole personal site`. `npm run briefs:publish -- --apply`
  est le chemin de publication idempotent. Sa clé serveur vit exclusivement
  dans `.env.local`, ignoré par Git et protégé avec le mode `0600`.
- Le Brief Identité visuelle conserve les composants riches du Brief design :
  références de logos de marques connues, choix de couleurs, inspirations,
  livrables et applications sous forme de choix guidés, ainsi que les besoins
  en photographie, banques d'images et autres ressources visuelles. Les démos
  des cinq Briefs racontent des projets clients cohérents et ne doivent jamais
  utiliser de réponses génériques ou de faux exemples techniques.
- User-facing copy stays in `src/app/i18n/locales/fr.tsx` and `src/app/i18n/locales/en.tsx` as fallback. As dashboard content grows, i18n values become increasingly redundant — do not add new copy to i18n if it will be managed from the dashboard.
- Responsive breakpoints: mobile `<768px`, tablet `768px-1023px`, desktop `>=1024px`.
- SEO metadata: `src/app/components/Seo.tsx` (supports `robots` via `SeoOverride`).
- Public crawler files: `public/robots.txt` (`Disallow: /dashboard`), `public/sitemap.xml`, `public/llms.txt` (aligned to public routes).
- The Services index and five canonical offer routes are pre-rendered after the
  Vite build so their title, description, canonical, visible heading and JSON-LD
  exist in the initial HTML. A Vercel build must have the public CMS variables;
  it fails closed when they are absent. The generated snapshot, sitemap and
  `llms.txt` contain only published canonical offers. Publishing or unpublishing
  an offer in the CMS therefore requires a fresh build before deployment; a CMS
  publication trigger remains a release prerequisite until the rendering model
  changes.
- Soft-404 guard: invalid blog/service slugs resolve via `src/app/routing/resolveBySlug.ts` and render `NotFoundView` with `noindex,nofollow`. SEO overrides are path-scoped in `SeoOverrideContext` (`useLayoutEffect` + clear only for the current pathname) so title/description/`robots` stay stable for wildcard and unknown blog/service slugs. This is a client UI state; the SPA host still returns HTTP 200 unless the edge is configured separately.
- Dashboard fail-closed: production builds without `VITE_SUPABASE_*` refuse the demo login unless `VITE_ALLOW_DASHBOARD_DEMO=true` (Preview/local only). Admin shell sets `noindex,nofollow`.
- Language selection: detected from browser, persisted in `localStorage` under `portfolio-lang`.
- Theme: `src/app/theme/ThemeContext.tsx`, follows `prefers-color-scheme`, persists under `portfolio-theme`.
- Haptics: `src/app/interactions/HapticContext.tsx`, persists under `portfolio-haptics`.
- Audio haptic peak gains are `0.024` for hover and `0.046` for click (raised from `0.014` / `0.028` on 2026-07-11, about +4.7 dB); keep them subtle and preserve the explicit toggle in the footer.
- Public pages are route-lazy-loaded in `src/app/routes.tsx`.
- `dev` and `main` share the same Supabase CMS. Testimonials can be held back on production with the build-time flag `VITE_ENABLE_CMS_TESTIMONIALS=false`; previews and local development default to CMS testimonials when the flag is absent or `true`.
- Lightweight public route chunks are preloaded during the browser's first idle period, hashed `/assets/*` files use immutable one-year caching on Vercel, and public CMS reads enter a 30-second cooldown after a network failure instead of retrying on every page mount.
- Hover hit areas must remain geometrically stable: animate imagery or inner content, not the clickable card container itself, to prevent edge-triggered enter/leave vibration.
- Public interactive controls use a 48 CSS pixel minimum touch target on mobile and desktop. The HTML shell links `/site.webmanifest` and a 180x180 Apple touch icon; the manifest reuses dedicated 192x192 and 512x512 branded icons.
- `labs/carole-bento-lab/` and `plans/` are local-only design workspaces. They stay gitignored on `dev` and `main`, are not imported by the primary Vite application, and are never deployed to production.
- The Cal.com booking widget is isolated in `src/app/components/CalMeetingEmbed.tsx` and lazy-loaded. It targets `meetcarole/rendez-vous`: 45-minute meetings, hourly starts, Monday-Friday 20:00-22:00, Saturday 10:00-12:00 and 15:00-22:00, Sunday unavailable, in `Africa/Porto-Novo`. The event always requires manual confirmation, explains the 24-hour review window, and requires cancellation reasons from both host and attendee. The contact page gives the inline embed a wide desktop container so Cal.com can show the calendar and time slots side by side; after a successful booking signal, the local component shows a short acknowledgement and remounts the embed so visitors return to the calendar instead of staying on Cal.com's submitted-booking detail view.
- Design tokens: `src/styles/tokens.css` (primitives, semantics, dark-mode); `src/styles/global.css` (base styles).
- **UI design system (2026-06-10)** — public pages use semantic Tailwind tokens (`bg-surface-page`, `text-text-accent`, etc.) from `tokens.css`. Shared layout: `src/app/components/layout/publicPage.ts` (`PAGE_MAIN` = `pt-28 md:pt-36`). Shared components: `SectionEyebrow`, `PageHero`, `ContactForm`. Border-radius rule: cards `rounded-lg`, primary CTAs `rounded-full`, inputs `rounded-md` (contact page panels may use `rounded-xl`). Carnet pages share tokens but keep muted eyebrows (`text-text-muted`).

## Operational Task Tracking

- TickTick is the source of truth for actionable work. Use the
  `Carole - Personal site` list in the `Work` folder.
- `docs/project/NEXT_STEPS.md` was retired on 2026-07-13 after its remaining
  actionable items were reconciled with TickTick. Do not recreate a competing
  repository todo file; keep durable decisions here and operational tasks in
  TickTick.

## Repo Organization & Security (2026-06-10)

- **Guidance docs moved under `docs/`.** Entry point stays `AGENTS.md` at repo
  root (auto-discovered by Cursor/Codex/opencode/Claude Code) and acts as a
  router. Layout:
  - `docs/GUIDELINE.md`, `docs/SECURITY.md`
  - `docs/workflows/AGENT_DEV.md`
  - `docs/project/MEMORY.md`
  - `README.md` and `ATTRIBUTIONS.md` stay at root.
- **Security model documented in `docs/SECURITY.md`** (secret locations, no
  secret behind a `VITE_` prefix, rotation, incident runbook). Git history is
  clean; `.env.local` is gitignored.
- **Secret-scan guardrail**: `npm run security:scan` + a versioned pre-commit
  hook (`scripts/git-hooks/`, scanner `scripts/check-secrets.mjs`). Install once
  per clone with `npm run security:install-hooks`. Blocks commits containing
  secrets or `.env*` files (except `.env.example`).
- **Patch hook guardrail**: keep `hooks/validate-schema.py` present and
  executable. It is currently a documented no-op used by local patch tooling;
  add real schema checks there only if patch-time validation becomes necessary.

- **`/api/translate` is now authenticated**: it requires a valid Supabase
  session (`Authorization: Bearer <access_token>`) before calling the
  translation service; CORS allows the `Authorization` header
  (`TRANSLATE_ALLOWED_ORIGIN` optional). The OpenAI key never reaches the
  browser (flow: client → endpoint → Cloudflare Worker/AI Gateway → OpenAI).
- **Document-level translation control** (`src/admin/TranslateMenu.tsx` +
  `src/admin/translateDoc.ts`): split button in the editor toolbar. Main click =
  translate **all filled** FR localized fields; caret = **targeted** dropdown to
  translate one field. A **confirmation modal** (mentions ChatGPT cost + field
  count) gates every run — token economy guard against accidental clicks. Calls
  the authenticated `/api/translate` (so only works deployed; disabled in demo
  mode / when Supabase isn't configured). The per-field "Traduire" button was
  removed; per-field "Copier FR" stays. Results surfaced via the toast system.
- **Still required (manual, dashboards)**: OpenAI monthly budget/hard limit and
  Cloudflare AI Gateway rate limit (see `docs/SECURITY.md` §5).
- **AI translation verified end-to-end (2026-06-12)**: authenticated dashboard
  action → Vercel `/api/translate` → Cloudflare Worker/AI Gateway → OpenAI.
  A targeted field translation succeeded on the deployed `dev` dashboard; the
  test was closed without saving and the persisted Supabase content stayed
  unchanged.
- **Public performance baseline (2026-06-12)**: the home animation uses the MP4
  source only; the redundant 13.9 MB QuickTime asset was removed. The production
  build is about 4.3 MB total. The footer WebGL canvas resizes through a
  `ResizeObserver` instead of reading and rewriting layout every animation
  frame.
- **CMS verification reliability**: history checks must wait for the async
  loading state instead of using fixed delays. Revision lists use
  `created_at DESC, revision_id DESC` so rapid consecutive saves remain
  deterministic.

## Update Rule

Update this file when there is a major product, design, branch, architecture, command, or content-direction change. Do not turn it into a changelog; keep only reusable context.
