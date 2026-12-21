export const WORK_PATH = "/realisations";

export const portfolioWork = [
  {
    slug: "forum-metiers-communication",
    featured: true,
    source: "https://fr.linkedin.com/posts/lesprosdelacommdubenin_fmc2026-metiercommbenin-communication-activity-7537128568334516224-5dDr",
  },
  { slug: "fellowship-open-dev-local", featured: true, source: "https://africitizen.co/" },
  { slug: "women-it", featured: false, source: "https://womenit.jvb.bj/inscriptions-phase-2-lancees" },
  { slug: "investir-au-benin", featured: false, source: "https://www.instagram.com/caroletonoukouen/reel/C7BmJyjo2Iu/" },
  { slug: "slingshot", featured: true, source: "https://www.behance.net/gallery/189934439/Slingshot-logo" },
  { slug: "wegal-space", featured: false, source: "https://womenintech.bj/membre/tonoukouen-medessoua-carole/" },
  { slug: "pawpy", featured: false, source: "https://www.instagram.com/caroletonoukouen/p/CtM0rOhsJ8R/" },
] as const;

export type WorkProject = (typeof portfolioWork)[number];

export type WorkCopy = {
  title: string;
  discipline: string;
  summary: string;
  context: string;
  contribution: string;
  phases?: { title: string; paragraphs: string[] }[];
  actions?: string[];
  sourceLabel: string;
};

export function workHref(slug: string) {
  return `${WORK_PATH}/${slug}`;
}

type Localized = { fr: string; en: string };
type Catalog = Record<WorkProject["slug"], WorkCopy>;

export function buildWorkDocuments(fr: Catalog, en: Catalog) {
  return portfolioWork.map(({ slug, source, featured }, position) => {
    const pair = (a = "", b = "") => ({ fr: a, en: b });
    const field = (key: "title" | "discipline" | "summary" | "context" | "contribution" | "sourceLabel") =>
      pair(fr[slug][key], en[slug][key]);
    const list = (a: string[] = [], b: string[] = []) =>
      Array.from({ length: Math.max(a.length, b.length) }, (_, i) => pair(a[i], b[i]));
    const phase = (i: number) => {
      const a = fr[slug].phases?.[i];
      const b = en[slug].phases?.[i];
      return { title: pair(a?.title, b?.title), paragraphs: list(a?.paragraphs, b?.paragraphs) };
    };
    return {
      id: slug as string, slug: String(slug), source: String(source), position,
      headline: position < 2, featured: Boolean(featured), icon: String(slug),
      tone: position === 1 ? "peach" : "rose", bricks: true,
      title: field("title"), discipline: field("discipline"), summary: field("summary"),
      context: field("context"), contribution: field("contribution"), sourceLabel: field("sourceLabel"),
      actions: list(fr[slug].actions, en[slug].actions),
      phase1: phase(0), phase2: phase(1), phase3: phase(2),
    };
  });
}

export type WorkDocument = ReturnType<typeof buildWorkDocuments>[number];

export function readWork(doc: WorkDocument, lang: "fr" | "en") {
  const text = (field?: Localized) => field?.[lang] || field?.fr || "";
  const copy: WorkCopy = {
    title: text(doc.title), discipline: text(doc.discipline), summary: text(doc.summary),
    context: text(doc.context), contribution: text(doc.contribution), sourceLabel: text(doc.sourceLabel),
    phases: [doc.phase1, doc.phase2, doc.phase3].filter(p => p && text(p.title)).map(p => ({
      title: text(p.title), paragraphs: (p.paragraphs ?? []).map(text).filter(Boolean),
    })),
    actions: doc.actions?.map(text).filter(Boolean),
  };
  return { ...doc, copy };
}

export type PublishedWork = ReturnType<typeof readWork>;
