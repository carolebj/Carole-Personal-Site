# AGENTS.md

Point d'entrée pour les agents (Cursor, Codex, opencode, Claude Code…) et les
développeurs. Les documents de guidage vivent dans **`docs/`**.

## Carte des documents

- **`docs/GUIDELINE.md`** — guide canonique : commandes, architecture, règles de
  code. À lire en premier.
- **`docs/SECURITY.md`** — modèle de sécurité et façon de travailler (secrets,
  rotation, scan pré-commit, runbook incident).
- **`docs/workflows/AGENT_DEV.md`** — workflow **seed CMS + vérification
  navigateur autonome** : lancer `npm run cms:verify`, puis ouvrir
  `AGENT_PREVIEW_URL` dans le navigateur intégré de l'outil courant (Cursor via
  MCP `browser_navigate` ; Codex/Claude Code via leur propre preview ; le
  navigateur système n'est qu'une option secondaire, en cas de bénéfice précis).
- **`docs/project/MEMORY.md`** — mémoire produit/design vivante (contexte courant).
- **`docs/project/CONTROL_CENTER.md`** — protocole et registre du centre de
  contrôle exclusif de Carole Personal Site.
- **`docs/archive/UI_AUDIT.md`** — checklist UI site public (terminée, archivée).

## Réflexes

- Avant de coder : lire `docs/GUIDELINE.md` puis `docs/project/MEMORY.md`.
- Toute tâche Carole doit aussi lire `docs/project/CONTROL_CENTER.md`, rester
  dans ce projet, préserver les modifications existantes, signaler tout blocage
  réel et transmettre au centre un rapport à un jalon utile ou en fin de mission.
- Pour la todo courante, consulter et maintenir la liste TickTick
  `Carole - Personal site` du dossier `Work`.
- Avant de toucher aux secrets ou de committer : lire `docs/SECURITY.md` et
  lancer `npm run security:scan` (le hook pre-commit le fait automatiquement
  après `npm run security:install-hooks`).
- Après une modif liée au CMS : suivre `docs/workflows/AGENT_DEV.md` et confirmer
  le succès de `npm run cms:verify`.
- Mettre à jour `docs/project/MEMORY.md` à chaque changement majeur (produit,
  design, architecture, commandes, données).

## Autonomie éditoriale et publication

- Pour toute création ou évolution publique, prévoir dès la conception son
  pilotage depuis le dashboard. Suivre la [checklist CMS](docs/GUIDELINE.md#autonomie-éditoriale).
  Vérifier le cycle complet sur le dashboard et le rendu public. Signaler les écarts.
- Si un accès manque, suivre [Accès temporaires](docs/GUIDELINE.md#accès-temporaires).
  Le profil Carole dans Dia nécessite une autorisation explicite pour la tâche.
- Préparer et vérifier les commits localement. Transmettre au centre de contrôle
  les SHA, les tests, les limites et les prérequis. Il assure les pushs sur
  `dev` et `main`, les publications et la vérification des environnements.
