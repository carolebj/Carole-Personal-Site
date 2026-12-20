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

export function workHref(slug: WorkProject["slug"]) {
  return `${WORK_PATH}/${slug}`;
}
