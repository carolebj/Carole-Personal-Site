import { ArrowRightIcon } from "@heroicons/react/24/outline";
import { ChristmasTrim } from "../components/ChristmasTrim";
import { Link } from "../routing/LocalizedLink";
import { useTranslation } from "react-i18next";
import { toBlogPostViewModel } from "../../cms/adapters";
import { useCmsCollection } from "../../cms/cmsContent";
import { isPublishedPost, type CmsBlogPost } from "../../cms/types";

import { WorkCards } from "../components/WorkCards";
import { useWork } from "../useWork";
import { WORK_PATH } from "../portfolioWork";


const emptyPosts: CmsBlogPost[] = [];
const titleClass = "font-serif text-[clamp(2rem,4vw,3.25rem)] leading-tight text-text-primary";
const linkClass = "inline-flex min-h-11 items-center gap-2 font-semibold text-text-accent underline decoration-transparent underline-offset-4 hover:decoration-current";

export function HomeSelectedWork() {
  const { t } = useTranslation();
  const { projects, loading } = useWork();
  const featuredWork = projects.filter(project => project.featured);
  if (loading || !featuredWork.length) return null;
  return (
    <section id="realisations" aria-labelledby="selected-work-title" tabIndex={-1} className="scroll-mt-24 [--focus-ring:var(--text-accent)] bg-surface-panel px-5 py-14 sm:px-8 lg:py-20">
      <div className="relative mx-auto max-w-[1120px]">
        <ChristmasTrim motif="parcels" className="right-0 bottom-full mb-1 w-24 md:bottom-auto md:-top-8 md:w-40 lg:w-44" />
        <h2 id="selected-work-title" className={`${titleClass} mb-7`}>{t("nav.work")}</h2>
        <WorkCards projects={featuredWork} heading="h3" />
        <Link
          to={WORK_PATH}
          className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-border-accent-muted px-5 font-semibold text-text-accent transition-colors hover:border-border-accent hover:bg-surface-accent-muted"
        >
          {t("work.seeAll")}<ArrowRightIcon className="size-4 shrink-0" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export function HomeLatestArticles() {
  const { t, i18n } = useTranslation();
  const { data, usingCms } = useCmsCollection<CmsBlogPost>("blogPost", emptyPosts);
  const posts = usingCms
    ? data.filter((post) => isPublishedPost(post) && post.slug)
        .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))
        .map((post) => toBlogPostViewModel(post, i18n.language))
    : t("blog.posts", { returnObjects: true }) as { title: string; slug: string; date: string }[];
  const latest = posts.filter((post) => post.slug && post.title).slice(0, 3);

  if (!latest.length) return null;

  return (
    <section aria-labelledby="latest-articles-title" className="border-y border-border-subtle [--focus-ring:var(--text-accent)] bg-surface-panel px-5 py-14 sm:px-8 lg:py-20">
      <div className="mx-auto max-w-[1120px]">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
          <h2 id="latest-articles-title" className={titleClass}>{t("homeEditorial.latestArticles")}</h2>
          <Link to="/blog" className={linkClass}>
            {t("homeEditorial.allArticles")}<ArrowRightIcon className="size-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>
        <ul className="mt-6 border-t border-border-subtle">
          {latest.map((post) => (
            <li key={post.slug} className="border-b border-border-subtle">
              <Link to={`/blog/${post.slug}`} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-5 text-text-primary transition-colors hover:text-text-accent sm:grid-cols-[minmax(0,1fr)_10rem_auto]">
                <span className="font-serif text-xl sm:text-2xl">{post.title}</span>
                <span className="col-start-1 row-start-2 text-sm text-text-secondary sm:col-start-2 sm:row-start-1">{post.date}</span>
                <ArrowRightIcon className="col-start-2 row-span-2 row-start-1 size-4 text-text-accent sm:col-start-3 sm:row-span-1" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
