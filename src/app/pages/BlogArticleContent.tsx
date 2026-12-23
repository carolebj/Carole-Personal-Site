import { BlogBody } from "./BlogBody";
import { MediaImage } from "../components/MediaImage";
import { ArrowLeftIcon, BookOpenIcon, ClockIcon } from "@heroicons/react/24/outline";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import { Link, SiteLink } from "../routing/LocalizedLink";
import type React from "react";
import type { PortableTextBlock } from "@portabletext/types";

export type BlogArticleSection = {
  title: string;
  body: string[];
};

export type BlogArticleContentModel = {
  slug: string;
  title: string;
  excerpt?: string;
  category: string;
  readingTime: string;
  date?: string;
  dates?: ReturnType<typeof import("../../cms/blogDates").articleDates>;
  revision?: string;
  takeaways: string[];
  /** Plain-text body (paragraphs separated by blank lines) or rich PortableText blocks. */
  caption?: string;
  credit?: import("../../cms/types").CmsImage["credit"];
  english?: boolean;
  body?: string | PortableTextBlock[];
  /** Legacy fallback when no `body` is provided. */
  sections?: BlogArticleSection[];
  /** Resolved cover image URL (already includes any fallback). */
  imageSrc?: string;
  imageAlt?: string;
};

export type BlogArticleLabels = {
  backToBlog: string;
  takeawaysTitle: string;
  coverPlaceholder: string;
  emptyBody: string;
};

const DEFAULT_LABELS: BlogArticleLabels = {
  backToBlog: "Retour au blog",
  takeawaysTitle: "À retenir",
  coverPlaceholder: "Image de couverture",
  emptyBody:
    "Le contenu de l'article apparaîtra ici. Reviens à l'édition pour rédiger le texte.",
};

const articleComponents: PortableTextComponents = {
  marks: {
    link: ({ children, value }) => (
      <SiteLink className="blog-link" href={typeof value?.href === "string" ? value.href : undefined}>
        {children}
      </SiteLink>
    ),
  },
};

function isPortableBlocks(body: unknown): body is PortableTextBlock[] {
  return Array.isArray(body);
}

/** Split a plain-text body into paragraphs (blank line = new paragraph). */
export function bodyToParagraphs(body: unknown): string[] {
  if (typeof body !== "string") return [];
  return body
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

/**
 * Shared article body rendered identically by the public reading page
 * (`BlogArticle`) and the dashboard preview (`BlogPreview`). This guarantees
 * the editor preview matches what visitors actually see.
 */
export function BlogArticleContent({
  post,
  interactive = false,
  showEmptyHint = false,
  labels: labelOverrides,
}: {
  post: BlogArticleContentModel;
  /** Public page: render router link, motion-friendly view transitions. */
  interactive?: boolean;
  /** Preview: show an editor hint when the body is empty. */
  showEmptyHint?: boolean;
  labels?: Partial<BlogArticleLabels>;
}) {
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const paragraphs = bodyToParagraphs(post.body);
  const hasPortable = isPortableBlocks(post.body) && post.body.length > 0;
  const sections = post.sections ?? [];

  return (
    <>
      {interactive ? (
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[1.5px] text-text-accent transition hover:text-[#6a364b] dark:text-text-accent dark:hover:text-[#f8d7e3]"
        >
          <ArrowLeftIcon className="size-4" />
          {labels.backToBlog}
        </Link>
      ) : (
        <span className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[1.5px] text-text-accent dark:text-text-accent">
          <ArrowLeftIcon className="size-4" />
          {labels.backToBlog}
        </span>
      )}

      <header className="blog-heading mt-8 grid gap-8 lg:items-center">
        <div>
          <div className="flex flex-wrap gap-4 text-[12px] font-semibold uppercase tracking-[1.6px] text-text-accent dark:text-text-accent">
            <span className="inline-flex items-center gap-2">
              <BookOpenIcon className="size-4" />
              {post.category}
            </span>
            <span className="inline-flex items-center gap-2">
              <ClockIcon className="size-4" />
              {post.readingTime}
            </span>
          </div>
          <h1
            className="mt-5 font-serif text-text-primary dark:text-text-primary"
            style={
              interactive
                ? ({ viewTransitionName: `blog-title-${post.slug}` } as React.CSSProperties)
                : undefined
            }
          >
            {post.title.replace(/([«])\s+|\s+(?=[?!»])/g, (_, mark) => (mark ?? "") + "\u00a0")}
          </h1>
          <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm leading-relaxed text-text-secondary">
            {interactive
              ? <Link to="/about" rel="author" className="font-medium text-text-accent underline-offset-4 hover:underline">Carole Tonoukouen</Link>
              : <span>Carole Tonoukouen</span>}
            {post.date && <time dateTime={post.dates?.published || post.dates?.origin || undefined}>
              {post.dates?.published && (post.english ? "Published " : "Publié le ")}{post.date}
            </time>}
            {post.revision && <time dateTime={post.dates?.revision}>{post.revision}</time>}
          </div>
          {post.dates?.origin && post.dates.published && <p className="mt-1 text-sm text-text-secondary">
            {post.english ? "Adapted from a text dated " : "Adapté d’un texte du "}
            <time dateTime={post.dates.origin}>{new Intl.DateTimeFormat(post.english ? "en" : "fr", {
              day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
            }).format(new Date(post.dates.origin))}</time>.
          </p>}
          {post.excerpt ? (
            <p className="mt-6 text-[19px] leading-8 text-text-secondary dark:text-text-secondary">
              {post.excerpt}
            </p>
          ) : null}
        </div>

        <figure>
        <div
          className="overflow-hidden rounded-lg border border-border-accent/32 bg-[#ffd9e4] shadow-[0_24px_70px_rgba(28,27,27,0.08)] dark:border-white/10 dark:bg-[#2b1b20]"
          style={
            interactive
              ? ({ viewTransitionName: `blog-image-${post.slug}` } as React.CSSProperties)
              : undefined
          }
        >
          {post.imageSrc ? (
            <MediaImage
              src={post.imageSrc}
              alt={post.imageAlt ?? ""}
              className="h-[22rem] w-full object-cover md:h-[30rem]"
            />
          ) : (
            <div className="flex h-[22rem] w-full items-center justify-center bg-gradient-to-br from-[#ffd9e4] to-[#ffdcbd] text-[13px] font-medium uppercase tracking-[1.5px] text-text-accent/70 md:h-[30rem]">
              {labels.coverPlaceholder}
            </div>
          )}
        </div>
        {post.imageSrc && (post.caption || post.credit) && <figcaption className="mt-3 text-sm text-text-secondary">
          {post.caption}
          {post.credit && <>
            {post.caption && " · "}
            <SiteLink className="blog-link" href={post.credit.source.startsWith("https://commons.wikimedia.org/") ? post.credit.source : undefined}>{post.credit.author}</SiteLink>
            {" · "}
            <SiteLink className="blog-link" href={post.credit.licenseUrl.startsWith("https://creativecommons.org/") ? post.credit.licenseUrl : undefined}>{post.credit.license}</SiteLink>
          </>}
        </figcaption>}
        </figure>
      </header>

      <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
        <div className="space-y-11">
          {hasPortable ? (
            <div className="space-y-6 text-[17px] leading-8 text-text-secondary dark:text-text-secondary">
              <PortableText components={articleComponents} value={post.body as PortableTextBlock[]} />
            </div>
          ) : paragraphs.length > 0 ? (
            <div className={interactive ? "blog-live" : ""}><BlogBody paragraphs={paragraphs} english={post.english} /></div>
          ) : sections.length > 0 ? (
            sections.map((section) => (
              <section key={section.title}>
                <h2 className="font-serif text-[30px] leading-9 text-text-primary dark:text-text-primary">
                  {section.title}
                </h2>
                <div className="mt-4 space-y-4 text-[17px] leading-8 text-text-secondary dark:text-text-secondary">
                  {section.body.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))
          ) : showEmptyHint ? (
            <p className="italic text-[#a09c98]">{labels.emptyBody}</p>
          ) : null}
        </div>

        {post.takeaways.length > 0 ? (
          <aside className="rounded-lg border border-border-accent/32 bg-white p-6 shadow-[0_12px_36px_rgba(28,27,27,0.05)] dark:border-white/10 dark:bg-surface-panel lg:sticky lg:top-28">
            <p className="text-[12px] font-semibold uppercase tracking-[2px] text-text-accent dark:text-text-accent">
              {labels.takeawaysTitle}
            </p>
            <ul className="mt-5 space-y-4">
              {post.takeaways.map((takeaway, i) => (
                <li
                  key={i}
                  className="border-t border-border-subtle/75 pt-4 text-sm leading-6 text-text-secondary first:border-t-0 first:pt-0 dark:border-white/10 dark:text-text-secondary"
                >
                  {takeaway}
                </li>
              ))}
            </ul>
          </aside>
        ) : null}
      </div>
    </>
  );
}
