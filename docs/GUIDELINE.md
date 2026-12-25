# GUIDELINE.md

Canonical implementation guide for the Carole Personal Site repo. Use this file for commands, architecture, and coding rules. Use `project/MEMORY.md` for current product/design decisions and living project context. Security model and secret handling live in `SECURITY.md` (same folder).

## Project Description

Carole Personal Site is Carole Tonoukouen's bilingual professional website, built with React, Vite, TypeScript, and Tailwind CSS v4.
It renders a single-page editorial social media direction experience for Carole Tonoukouen with sections for hero content, manifesto, about/presentation, services, testimonials, and contact/newsletter footer.
Routing is handled with `react-router` in data-router style, even though the current public surface is effectively a single home page plus error and fallback routes.
Translations use `react-i18next`. Public URLs select French (original paths) or English (`/en` prefix).

## Stack Summary

- Runtime: React 18, TypeScript, Vite 6
- Routing: `react-router` via `createBrowserRouter`
- Styling: Tailwind CSS v4, custom theme tokens, utility-first classes
- Animation: `motion`
- UI primitives: Radix UI, Heroicons, selected shadcn-style UI wrappers in `src/app/components/ui`
- i18n: `i18next`, `react-i18next` (public site fallback only — dashboard is the content source)
- CMS: custom admin dashboard at `/dashboard`, backed by **Supabase** (Postgres + Auth + Storage). Sanity has been fully removed.

## Build and Run Commands

Run from the repository root:

```bash
npm install
npm run dev:site      # Vite site (port 5173) — includes the /dashboard route
npm run dev           # alias of vite
npm run build
npm run typecheck
```

Current `package.json` scripts:

- `npm run dev` / `npm run dev:site`: start the Vite site (port 5173); the custom `/dashboard` route is served by the same server
- `npm run build`: builds the Vite site → `dist/`
- `npm run typecheck`: runs `tsc --noEmit` on `src/`

Dashboard initialization and agent verification (credentials in `.env.local` — see `workflows/AGENT_DEV.md`):

```bash
npm run cms:seed      # initialisation additive : ajoute uniquement les contenus absents
npm run cms:sync-i18n # aperçu : texte CMS aligné sur i18n (fr.tsx/en.tsx → cms-default-content)
npm run cms:sync-i18n -- --apply # resync tout le contenu éditorial + dépublie les entrées hors i18n
npm run cms:sync-i18n -- --only=aboutPage/aboutPage # cible un document sans toucher aux autres
npm run cms:backfill  # simulation : complète uniquement les valeurs vides
npm run cms:backfill -- --apply # complète, versionne et republie sans écraser
npm run cms:export    # sauvegarde JSON locale avant migration/maintenance
npm run cms:verify    # checks headless non destructifs sur /dashboard
npm run cms:media:cleanup # simulation des médias orphelins de plus de 30 jours
npm run cms:trash:cleanup # simulation des éléments expirés de la corbeille
npm run cms:reset -- --confirm=RESET_CMS # remise à zéro volontaire et destructive
```

Agents must run `npm run cms:verify` after CMS-related changes and confirm success before handing off.

Notes:

- For dashboard development, only `npm run dev:site` is needed. The dashboard at `/dashboard` is served by the same Vite server as the public site.
- CMS environment variables live in `.env.local`; see `.env.example`. Required vars for the dashboard: `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
- Production runs `/api/supabase-keepalive` daily at 06:17 UTC through Vercel Cron; it performs three minimal public CMS reads and requires `CRON_SECRET`.
- `npm run cms:preview` rebuilds a fresh dev server and opens the preview URL in the agent's built-in browser.

## Test and Quality Commands

There is no lint or formatter script configured in `package.json`.

Current practical checks:

- `npm run build`: primary regression check
- `npm run typecheck`: TypeScript strict check (`src/`)
- `npm run test:unit`: Node test suite, including the seasonal calendar and explicit mode overrides in `tests/seasonal-footer.test.ts`
- Manual browser verification through the Vite dev server

If you add any of the following, update this file:

- unit/integration tests
- linting
- formatting

## Project Memory

- Every project should keep a project-level memory file named `MEMORY.md`.
- `MEMORY.md` acts as secondary memory for important project-specific information. It complements the agent's personal memory, which may occasionally miss details.
- Update `MEMORY.md` when there is a major product, design, branch, architecture, command, or content-direction change.
- Keep `MEMORY.md` short, current, and reusable; do not turn it into a granular changelog.

## Operational Workflow

### Browser and authenticated sessions

- Use the Codex in-app browser by default for previews, navigation, visual checks, and web work.
- If an external service requires authentication, state the exact access need first. The user can then connect the relevant account in the in-app browser and provide the appropriate next step.
- Do not use Dia for general browsing, previews, tests, developer tools, or authenticated client services. Dia is reserved for private email sessions when the user explicitly directs the agent there, such as work inside Carole's Gmail account.
- Do not assume that another client account should be opened in Dia. Until the user says otherwise, request access through the in-app browser.
- Use Chrome or Chrome DevTools only when a concrete technical need cannot be handled reliably in the in-app browser; explain that need before switching tools.

### Task tracking

- When work produces an actionable set of tasks, record those tasks in TickTick under the `Carole - Personal site` list in the `Work` folder.
- Treat TickTick as the operational source of truth for that task set: keep deferred or blocked items open, and mark an item complete only after the requested result has been implemented and verified.
- As work progresses, update the corresponding TickTick items instead of maintaining an independent competing checklist in chat or project documentation.
- Suggestions, hypotheses, and missing inputs are not automatically implementation decisions. Add them as reviewable TickTick tasks when useful, and wait for explicit user validation before changing product behavior.

## Architecture Overview

## Boot Flow

1. For public reading routes on Vercel, `api/public-document.js` uses the server bundle from `src/server/publicSite.tsx` and an anonymous published snapshot. The dashboard and forms use the isolated app shell. See [public delivery contract](project/PUBLIC_SEARCH.md).
   `src/main.tsx` keeps the initial page visible while loading the matching route, then mounts the app and imports global CSS.
2. `src/app/App.tsx` renders `RouterProvider`.
3. `src/app/routes.tsx` defines the browser router.
4. `src/app/Layout.tsx` initializes i18n, renders `Navbar`, `Outlet`, `Footer`, and `ScrollRestoration`.
5. `src/app/pages/Home.tsx` composes the landing page sections in order.
6. `src/cms/cmsContent.ts` initializes from the response and revalidates public collections in the browser. Preserve a valid snapshot on transient errors; a successful empty result remains authoritative. A server-side read failure must not publish demo data or pretend an article was deleted.
7. `/dashboard/*` is a separate lazy-loaded route outside `Layout`; it loads `src/admin/AdminApp.tsx` which handles its own auth and content management.

## Routing Model

- Root route uses `Layout`
- Index route renders `Home`
- `NotFoundPage` handles wildcard `*`
- Error boundaries are layered:
  - `ErrorPage`: root/layout-level failure
  - `RouteErrorBoundary`: child-route failure
  - `NotFoundPage`: normal 404 route miss

Any new route should include `ErrorBoundary: RouteErrorBoundary`.

- Use `Link` / `NavLink` from `src/app/routing/LocalizedLink.tsx` for application routes. Use `SiteLink` for web links, CMS URLs, citations and credits. Every third-party web destination opens a new tab with `noopener noreferrer` and a translated accessibility hint. Never rely on JavaScript to open the new tab.
- Same-site URLs, fragments, native email and telephone actions and local downloads keep their normal behavior. Test keyboard and touch activation with a real anchor; verify both the new tab and the original page state. No form contents or contact details may be added to external URLs.

## Internationalization Model

- `src/app/i18n/i18n.tsx` initializes i18next
- The public URL wins over browser preferences. Preserve the current path, search, hash and draft state when switching languages. Do not advertise missing translations.
- Supported locales live in:
  - `src/app/i18n/locales/fr.tsx`
  - `src/app/i18n/locales/en.tsx`
- `src/app/i18n/LanguageContext.tsx` exposes the small app-facing language API

## Styling Model

- `src/styles/index.css` is the global CSS entrypoint
- `src/styles/tailwind.css` imports Tailwind v4 and declares source scanning
- `src/styles/tokens.css` defines primitive tokens, semantic tokens, dark-mode token overrides, and Tailwind `@theme` mappings
- `src/styles/global.css` defines global/base styles and design utilities that consume semantic tokens
- Components mainly use Tailwind utility classes inline
- Components should prefer semantic token utilities such as `bg-surface-page`, `bg-surface-panel`, `text-text-primary`, `text-text-secondary`, `text-text-accent`, `border-border-subtle`, and `bg-action-strong` over raw hex values
- Typography relies on tokenized font families and weights rather than ad hoc per-component declarations

## UI Composition

- `src/app/components/` contains app-specific sections and layout pieces
- `src/app/components/ui/` contains reusable low-level UI primitives and helpers
- The app-specific sections are mostly composed directly in `Home.tsx`
- The current site is section-anchor driven, with navbar links scrolling to in-page IDs

## Key File Locations

Core app:

- `package.json`: scripts and dependency list
- `vite.config.ts`: Vite config, React plugin, Tailwind plugin, `@` alias, raw asset config
- `tsconfig.json`: strict TS config, bundler module resolution
- `index.html`: Vite HTML shell
- `src/main.tsx`: React mount entry

Routing and layout:

- `src/app/App.tsx`
- `src/app/routes.tsx`
- `src/app/Layout.tsx`
- `src/app/pages/Home.tsx`

Major page sections:

- `src/app/pages/Home.tsx`: current redesigned home page composition
- `src/app/components/Navbar.tsx`
- `src/app/components/Footer.tsx`

Error handling:

- `src/app/components/ErrorPage.tsx`
- `src/app/components/RouteErrorBoundary.tsx`
- `src/app/components/NotFoundPage.tsx`

Internationalization:

- `src/app/i18n/i18n.tsx`
- `src/app/i18n/LanguageContext.tsx`
- `src/app/i18n/locales/`

Dashboard (custom CMS):

- `src/admin/AdminApp.tsx`: main dashboard application — auth, routing, sidebar, data operations
- `src/admin/schema.ts`: **single source of truth** for all content types and their fields; forms are generated from this file
- `src/admin/fields.tsx`: renders individual form fields (text, localized, tags, image, boolean, select…)
- `src/admin/views.tsx`: `CollectionList` and `DocumentEditor` components
- `src/admin/data.ts`: couche éditoriale — brouillons, publication transactionnelle, ordre, corbeille et révisions
- `src/admin/store.ts`: localStorage demo store and `emptyDoc` factory
- `src/admin/mockData.ts`: seed content for the demo store (mirrors real site content)
- `src/admin/iconMap.tsx`: maps schema `IconKey` values to Heroicons
- `src/admin/Overview.tsx`: dashboard home with KPI cards and `recharts` charts
- `src/admin/LoginScreen.tsx`: email + password login form
- `src/admin/BlogPreview.tsx`: read-only blog article preview that mirrors the public site layout
- `src/lib/supabase.ts`: Supabase client factory — reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`
- `supabase/schema.sql`: schéma courant ; migration additive dans `supabase/migrations/`
- `scripts/seed-supabase.mjs`: initialisation idempotente, sans écrasement des contenus existants

Public site CMS layer:

- `src/cms/cmsContent.ts`: `useCmsCollection(type, fallback)` and `useCmsSingleton(type, fallback)` hooks — fetch published snapshots from Supabase and use i18n only as an error/configuration fallback
- `src/cms/types.ts`: shared TypeScript types for all content models
- `src/cms/adapters.ts`: view-model mappers (CMS doc → page shape)
- `src/cms/cmsContent.ts`: lecteur public de `cms_public_documents`, avec fallback i18n et état d'erreur distinct

All public pages read from Supabase via `useCmsCollection` / `useCmsSingleton`, with i18n as fallback. Sanity (client, GROQ queries, Studio, configs, packages) has been fully removed.

Translation architecture (kept): `api/translate.js`, `cloudflare/translate-worker/`.

Styles and assets:

- `src/styles/index.css`
- `src/styles/tailwind.css`
- `src/styles/global.css`
- `src/styles/fonts.css`
- `src/assets/`
- `src/assets/carole-home-portrait-light.webp` + `src/assets/carole-home-portrait-dark.webp` : portraits hero optimisés avec fond intégré pour thèmes clair/sombre ; `carole-about-static.png` + `carole-about-motion.mp4` pour le teaser about de la home
- `public/cms/resources/` : source unique des images partagées par le Carnet, le dashboard et le seed Supabase. Ne pas les recopier dans `src/assets/resources/`, réservé aux imports propres au site.

Project guidance (all under `docs/`, entry point `AGENTS.md` at repo root):

- `docs/GUIDELINE.md`: canonical repo-specific implementation guide
- `docs/SECURITY.md`: security model and secret-handling workflow
- `docs/workflows/AGENT_DEV.md`: initialisation CMS additive + vérification navigateur autonome
- `docs/project/MEMORY.md`: current project memory and redesign notes
- `docs/archive/UI_AUDIT.md`: checklist UI terminée (2026-06-10)

## Coding Conventions

Follow the existing codebase before introducing new patterns.

### TypeScript and React

- Use function components and TypeScript `.tsx` files
- Keep `strict`-compatible typings; avoid `any` unless there is no reasonable alternative
- Prefer small composable components over monolithic page files
- Use default exports for top-level page/section components when that matches nearby files
- Keep route composition declarative in `routes.tsx`

### Imports and Paths

- Prefer the `@` alias for `src` when it improves readability
- Use `react-router`, not `react-router-dom`
- Keep imports grouped logically: framework, third-party, local modules, local styles/assets

### Styling

- Prefer Tailwind utility classes for component styling
- Reuse semantic tokens from `tokens.css` instead of inventing one-off values when a token exists
- Default to flex/grid layouts
- Use `absolute` positioning only when it is genuinely layout-critical
- Preserve responsive behavior; mobile interactions must have a non-hover fallback

### Motion and Interaction

- The project already uses `motion` for entrance animations and language-transition micro-animations
- Match existing animation tone: restrained, presentational, and section-focused
- Avoid adding gratuitous motion or scroll effects that compete with the content

### i18n and Copy

- i18n locales (`fr.tsx`, `en.tsx`) are now **fallback only** — the dashboard (Supabase) is the primary content source
- Do not add new content to i18n if it will be managed from the dashboard; update Supabase via the seed script or the dashboard UI instead
- Keep both `fr` and `en` locales in sync for the fallback to remain accurate
- French copy quality matters: correct spelling, accents, and punctuation
- Avoid em dashes in French copy
- Use French quotation marks (`« »`) when the surrounding copy is francophone
- Respect French spacing before double punctuation where feasible (`:`, `;`, `!`, `?`)

### Icons and UI Libraries

- Prefer Heroicons for new icons
- Use Lucide only when Heroicons lacks the needed symbol
- Do not casually mix icon libraries inside a single component
- Public surfaces use the canonical D3-A editorial asterisk from
  `src/app/components/icons/EditorialAsteriskIcon.tsx` for the brand's “waouh”
  signature. Do not reintroduce `SparklesIcon` for that public role or copy the
  SVG path into individual components. The dashboard icon map is a separate
  functional context.
- The `ui/` directory contains reusable primitives; do not duplicate a primitive before checking there
- For Heroicons, import from `@heroicons/react/24/outline` and size icons with Tailwind classes rather than a `size` prop

### Error Handling

- New routes should wire `RouteErrorBoundary`
- Preserve the current three-level error model
- If adding critical top-level behavior, consider how it fails inside the root `Layout`

### Files to Treat Carefully

- `src/admin/schema.ts`: the single definition driving all dashboard forms — changes here ripple to UI, data, and the seed script
- `src/app/components/ui/`: shared primitives, likely reused across features
- `src/styles/tokens.css`: central primitive and semantic token definitions
- `src/styles/global.css`: global styles and utilities that consume tokens
- `src/app/i18n/locales/`: fallback copy — keep accurate but do not treat as primary source
- `project/MEMORY.md`: living product/design memory that should stay short and current

## Change Guidance for Future Agents

- Verify structural changes with `npm run build`
- If adding tooling, add scripts to `package.json` and document them here
- If adding a route, update routing, error boundaries, and navigation as needed
- If adding or changing a section on the home page, update `src/app/pages/Home.tsx` and keep reusable pieces in `src/app/components/` only when shared
- **If adding a new content type to the dashboard**: (1) add it to `src/admin/schema.ts`, (2) add mock data in `mockData.ts`, (3) add icon key in `iconMap.tsx`, (4) add the seed data in `scripts/seed-supabase.mjs`, (5) create a `useCmsCollection` hook call in the relevant public page
- If changing copy that is also managed from the dashboard, update the seed script and Supabase — not just i18n
- If changing visual direction, prefer token or shared-style updates over scattered literal values
- **Always update `project/MEMORY.md`** when there is a major product, CMS, data model, or architecture change

## Autonomie éditoriale

Chaque nouvelle section, carte ou variante doit pouvoir évoluer depuis le CMS
personnalisé. Avant de coder, décrire ce que Carole pourra changer seule et
quelles pages consommeront ces données. Utiliser les champs du dashboard pour
les décisions éditoriales et des options délimitées pour protéger la mise en page.

- **Contenu** — prévoir les textes FR/EN, liens, médias et textes alternatifs,
  icônes, motifs, couleurs, visibilité, ordre, groupes et sélections par emplacement.
  Distinguer la mise à la une du choix des cartes d’accueil. Éviter les choix
  implicites par index. Un déplacement doit conserver les réglages de la fiche.
- **Édition** — tester création, lecture, modification, duplication si utile,
  ajout et retrait d’éléments, classement, suppression et restauration. Expliquer
  les conséquences sur les liens, les autres pages et les traductions. Documenter
  les opérations inapplicables aux pages uniques et les exceptions techniques.
- **Icônes** — proposer une bibliothèque visuelle cohérente, des libellés courants,
  une recherche par nom et usage, un aperçu et une valeur de repli. Évaluer une
  suggestion locale d’après le titre et le domaine, toujours modifiable et sans
  écraser le choix manuel. Avant un service externe, évaluer confidentialité des
  brouillons, licence, disponibilité et coût. Prévoir le fonctionnement hors ligne.
- **Recette** — vérifier au clavier et sur mobile les états vide, unique, nombreux,
  les titres longs et les deux thèmes. Enregistrer un brouillon et vérifier dans
  un autre onglet que la version publique reste inchangée. Publier dans un
  environnement de test autorisé, contrôler le rendu, dépublier puis restaurer.
  Vérifier les routes directes, l’ordre et les autres emplacements concernés.
- **Déploiement** — vérifier la reprise additive des contenus avant la bascule.
  Une collection publiée vide ne doit pas réafficher du contenu retiré.
  Exécuter `npm run cms:verify` et consigner séparément les résultats locaux,
  connectés et déployés. Décrire tout champ encore figé et tout test bloqué.

## Accès temporaires

1. Identifier le projet Carole, l’environnement, le compte, les droits minimaux
   et l’opération autorisée. Vérifier les outils disponibles pour Supabase,
   Vercel ou Cloudflare et confirmer la cible par une lecture sans modification.
2. Si le connecteur manque de droits, demander une connexion ou une autorisation
   temporaire limitée à ce projet et à cette tâche, si le fournisseur le permet.
   Un MCP configuré ne garantit ni l’accès au bon espace ni une session valide.
3. À défaut, demander à Steven l’autorisation d’utiliser le profil **Carole** dans
   **Dia** en précisant le service et l’action. Attendre son accord. Lui laisser
   l’authentification et le second facteur. Ne jamais recopier les cookies,
   jetons ou secrets dans le chat, Git, les captures ou les notes de transfert.
4. Un accès technique ne vaut pas autorisation de publier. Garder les écritures
   dans le périmètre convenu. Fermer les sessions temporaires ouvertes pour la
   tâche, révoquer les accès temporaires créés pour elle ou signaler au titulaire
   la révocation restante. Préserver les connexions personnelles existantes.
