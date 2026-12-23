import { MoreBlog } from "./MoreBlog";
import { useParams } from "react-router";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { ServiceState } from "../serviceJourney/ServiceState";
import { useTranslation } from "react-i18next";
import { toBlogPostViewModel } from "../../cms/adapters";
import { supportsLanguage } from "../../cms/publishedDocuments";
import { articleDates } from "../../cms/blogDates";
import { cmsImageUrl, useCmsCollection } from "../../cms/cmsContent";
import { isPublishedPost, localized, type CmsBlogPost, type CmsImage } from "../../cms/types";
import type { PortableTextBlock } from "@portabletext/types";
import { NotFoundView, useNotFoundSeo } from "../components/NotFoundPage";
import { PAGE_MAIN } from "../components/layout/publicPage";
import { resolveBySlug } from "../routing/resolveBySlug";
import { useSeoOverride } from "../seo/SeoOverrideContext";
import { BlogArticleContent } from "./BlogArticleContent";
import { Link } from "../routing/LocalizedLink";
import { usePublicOffers } from "../usePublicOffers";
import { readingByService } from "./serviceFolios";

type BlogPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  revision?: string;
  readingTime: string;
  takeaways: string[];
  sections: Array<{
    title: string;
    body: string[];
  }>;
  body?: string | PortableTextBlock[];
  coverImage?: CmsImage;
};

const blogImages = [
  "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1600&q=80",
  "https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1600&q=80",
];

export default function BlogArticle() {
  const { slug } = useParams();
  const { i18n, t } = useTranslation();
  const legacyPosts = useMemo(
    () => t("blog.posts", { returnObjects: true }) as BlogPost[],
    [t]
  );
  const emptyCmsPosts = useMemo<CmsBlogPost[]>(() => [], []);
  const [attempt, setAttempt] = useState(0);
  const { data: cmsPosts, usingCms, loading, error } = useCmsCollection<CmsBlogPost>("blogPost", emptyCmsPosts, attempt);
  const publishedCmsPosts = useMemo(() => cmsPosts.filter(isPublishedPost), [cmsPosts]);
  const posts = useMemo(
    () =>
      usingCms
        ? publishedCmsPosts.map((post) => toBlogPostViewModel(post, i18n.language))
        : legacyPosts,
    [usingCms, publishedCmsPosts, i18n.language, legacyPosts]
  );
  const post = resolveBySlug(posts, slug);
  const source = resolveBySlug(publishedCmsPosts, slug);
  const related = usePublicOffers().find(item =>
    source?.id && readingByService[item.slug]?.article === source.id);
  const postIndex = post ? Math.max(0, posts.findIndex((item) => item.slug === post.slug)) : -1;
  const cmsImage = cmsImageUrl(post?.coverImage);
  const postImage = post
    ? usingCms
      ? cmsImage
      : blogImages[postIndex % blogImages.length] ?? blogImages[0]
    : undefined;
  const notFoundSeo = useNotFoundSeo();
  const seoOverride = useMemo(
    () =>
      post
        ? {
            title: `${post.title} | Carole Tonoukouen`,
            description: post.excerpt,
            image: postImage,
            bilingual: supportsLanguage(source, i18n.language.startsWith("en") ? "fr" : "en"),
            imageAlt: localized(post.coverImage?.alt, i18n.language),
            ogType: "article",
            article: { headline: post.title, category: post.category, ...articleDates(source ?? {}) },
          }
        : notFoundSeo,
    [post, postImage, notFoundSeo, source, i18n.language],
  );
  useSeoOverride(loading || error ? null : seoOverride);

  if (loading || error) return <ServiceState retry={error ? () => setAttempt(n => n + 1) : undefined} />;
  if (!post) {
    return <NotFoundView />;
  }

  return (
    <div className={PAGE_MAIN}>
      <motion.article
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="mx-auto max-w-[1160px]"
      >
        <BlogArticleContent
          interactive
          post={{
            english: i18n.language.startsWith("en"),
            slug: post.slug,
            title: post.title,
            excerpt: post.excerpt,
            category: post.category,
            readingTime: post.readingTime,
            date: post.date,
            dates: articleDates(source ?? {}),
            revision: post.revision,
            takeaways: post.takeaways,
            body: post.body,
            sections: post.sections,
            caption: localized(post.coverImage?.caption, i18n.language),
            credit: post.coverImage?.credit,
            imageSrc: postImage,
            imageAlt: post.coverImage ? localized(post.coverImage.alt, i18n.language) : "",
          }}
          labels={{
            backToBlog: t("blog.backToBlog"),
            takeawaysTitle: t("blog.takeawaysTitle"),
          }}
        />
        {related && <p className="mt-10 text-base leading-7 text-text-secondary">
          {i18n.language.startsWith("en") ? "Related service: " : "Service associé : "}
          <Link to={"/services/" + related.slug} className="font-semibold text-text-accent underline underline-offset-4">
            {related.name}
          </Link>
        </p>}
        <MoreBlog english={i18n.language.startsWith("en")} stories={posts
          .filter(item => item.slug !== post.slug)
          .sort((a,b) => Number(b.category === post.category) - Number(a.category === post.category))
          .slice(0,2)} />
      </motion.article>
    </div>
  );
}
