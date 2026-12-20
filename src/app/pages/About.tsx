import { MediaImage } from "../components/MediaImage";
import { ArrowRightIcon } from "@heroicons/react/24/outline";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useMemo, useRef } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import { WORK_PATH } from "../portfolioWork";
import { toAboutPageViewModel } from "../../cms/adapters";
import { cmsImageUrl, useCmsSingleton } from "../../cms/cmsContent";
import type { CmsAboutPage } from "../../cms/types";
import aboutPortrait from "../../assets/carole-about-portrait.avif";
import { SectionEyebrow } from "../components/SectionEyebrow";
import { PAGE_SCROLL_MARGIN } from "../components/layout/publicPage";

type ProseSection = {
  label: string;
  paragraphs: string[];
};

type AboutPageContent = {
  hero: {
    title: string;
    subtitle: string;
  };
  imageAlt: string;
  identity: {
    label: string;
    greeting: string;
    role: string;
    paragraphs: string[];
  };
  support: ProseSection;
  value: ProseSection;
  closing: {
    paragraphs: string[];
  };
  ctaBand: {
    title: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
  };
};

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
};

const fadeUpInView = {
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
};

const editorialHeading = "font-serif text-[clamp(1.6rem,3.5vw,2.25rem)] leading-tight";

const aboutPanelSection =
  "rounded-lg border border-border-subtle bg-surface-panel p-7 shadow-[var(--shadow-panel)] md:p-10";

function IlluminatedParagraph({ children }: { children: string }) {
  const paragraphRef = useRef<HTMLParagraphElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: paragraphRef,
    offset: ["start 90%", "start 35%"],
  });
  const textOpacity = useTransform(scrollYProgress, [0, 0.15, 0.72, 1], [0.3, 0.3, 0.78, 1]);

  return (
    <motion.p
      ref={paragraphRef}
      className="text-[16px] leading-[1.85] text-text-primary md:text-[17px]"
      style={
        shouldReduceMotion
          ? undefined
          : {
              opacity: textOpacity,
              willChange: "opacity",
            }
      }
    >
      {children}
    </motion.p>
  );
}

function ProseBlock({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="space-y-6">
      {paragraphs.map((paragraph) => (
        <IlluminatedParagraph key={paragraph.slice(0, 48)}>
          {paragraph}
        </IlluminatedParagraph>
      ))}
    </div>
  );
}

export default function About() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const { data: cmsAbout, usingCms } = useCmsSingleton<CmsAboutPage | null>("aboutPage", null);
  const i18nContent = t("aboutPage", { returnObjects: true }) as AboutPageContent;
  const content = useMemo(
    () => toAboutPageViewModel(cmsAbout, locale, usingCms, i18nContent),
    [cmsAbout, locale, usingCms, i18nContent],
  );
  const journey = t("aboutEditorial.journey", { returnObjects: true }) as { title: string; description: string }[];
  const portraitSrc = usingCms ? cmsImageUrl(cmsAbout?.image) || aboutPortrait : aboutPortrait;

  return (
    <div className="bg-surface-page text-text-primary">
      <article className={`mx-auto max-w-[680px] px-5 pt-28 sm:px-8 md:pt-36 ${PAGE_SCROLL_MARGIN}`}>
        <motion.header
          {...fadeUp}
          className="border-b border-border-subtle pb-12 md:pb-14"
        >
          <h1 className="font-serif text-[clamp(2.25rem,5vw,3.25rem)] leading-[1.08] tracking-[-0.02em] text-text-primary">
            {content.hero.title}
          </h1>
          <p className="mt-4 max-w-[520px] text-[17px] leading-8 text-text-secondary">
            {content.hero.subtitle}
          </p>
          <Link
            to="/cv"
            className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md [--focus-ring:var(--text-accent)] border border-border-accent-muted px-4 py-2 text-sm font-semibold text-text-accent transition hover:border-border-accent hover:text-text-primary"
          >
            {t("homeEditorial.viewCv")}
            <ArrowRightIcon className="size-4 shrink-0" aria-hidden="true" />
          </Link>
        </motion.header>

        <motion.section
          {...fadeUp}
          className={`mt-14 md:mt-16 ${aboutPanelSection}`}
        >
          <SectionEyebrow as="h2">{content.identity.label}</SectionEyebrow>

          <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_200px] md:gap-x-10">
            <div>
              <h3 className="font-serif text-[clamp(1.65rem,4vw,2.15rem)] leading-[1.15] tracking-[-0.02em] text-text-primary">
                {content.identity.greeting}
              </h3>
              <p className="mt-4 text-[15px] font-medium leading-7 text-text-muted md:text-[16px]">
                {content.identity.role}
              </p>
            </div>

            <figure className="mx-auto w-full max-w-[220px] md:col-start-2 md:row-start-1 md:mx-0 md:max-w-none">
              <div className="overflow-hidden rounded-lg border border-border-subtle bg-surface-page">
                <MediaImage
                  src={portraitSrc}
                  alt={content.imageAlt}
                  className="aspect-[4/5] w-full object-cover object-[50%_28%]"
                />
              </div>
            </figure>

            <div className="md:col-span-2">
              <ProseBlock paragraphs={content.identity.paragraphs} />
            </div>
          </div>
        </motion.section>

        <motion.section
          {...fadeUpInView}
          className={`mt-8 md:mt-10 ${aboutPanelSection}`}
        >
          <SectionEyebrow as="h2">{content.support.label}</SectionEyebrow>
          <div className="mt-8">
            <ProseBlock paragraphs={content.support.paragraphs} />
          </div>
        </motion.section>

        <motion.section
          {...fadeUpInView}
          className={`mt-8 md:mt-10 ${aboutPanelSection}`}
        >
          <SectionEyebrow as="h2">{content.value.label}</SectionEyebrow>
          <div className="mt-8">
            <ProseBlock paragraphs={content.value.paragraphs} />
          </div>
        </motion.section>

      </article>

      <div className="mt-14 border-y border-border-accent-muted bg-surface-accent-muted px-5 sm:px-8 md:mt-20">
        <div className="mx-auto max-w-[960px] divide-y divide-border-accent-muted">
          <section className="grid gap-5 py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.65fr)] md:gap-10 md:py-12">
            <h2 className={editorialHeading}>{t("aboutEditorial.journeyTitle")}</h2>
            <ol className="divide-y divide-border-accent-muted">
              {journey.map((step) => (
                <li key={step.title} className="py-3 first:pt-0 last:pb-0">
                  <h3 className="font-semibold leading-7 text-text-primary">{step.title}</h3>
                  <p className="mt-1 leading-7 text-text-secondary">{step.description}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="grid gap-4 py-9 md:grid-cols-[minmax(0,1fr)_minmax(0,1.65fr)] md:gap-10 md:py-11">
            <h2 className={editorialHeading}>{t("aboutEditorial.languagesTitle")}</h2>
            <p className="leading-7 text-text-secondary">{t("aboutEditorial.languagesBody")}</p>
          </section>

          <section className="grid gap-4 py-9 md:grid-cols-[minmax(0,1fr)_minmax(0,1.65fr)] md:gap-10 md:py-11">
            <h2 className={editorialHeading}>{t("aboutEditorial.workTitle")}</h2>
            <div>
              <p className="leading-7 text-text-secondary">{t("aboutEditorial.workBody")}</p>
              <Link
                to={WORK_PATH}
                className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-sm font-semibold text-text-accent underline-offset-4 [--focus-ring:var(--text-accent)] hover:underline"
              >
                {t("homeEditorial.seeWork")}
                <ArrowRightIcon className="size-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </section>
        </div>
      </div>

      <motion.section
        {...fadeUpInView}
        className="bg-surface-panel px-5 py-14 sm:px-8 md:py-20"
      >
        <div className="mx-auto max-w-[680px]">
          <h2 className="font-serif text-[clamp(1.75rem,4vw,2.35rem)] leading-[1.12] tracking-[-0.02em] text-text-primary">
            {content.ctaBand.title}
          </h2>
          <p className="mt-4 max-w-[560px] text-[16px] leading-8 text-text-secondary md:text-[17px]">
            {content.ctaBand.subtitle}
          </p>
          {content.closing.paragraphs.map((paragraph) => (
            <p key={paragraph} className="mt-4 max-w-[560px] text-[16px] leading-8 text-text-secondary md:text-[17px]">
              {paragraph}
            </p>
          ))}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/contact"
              className="inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-md bg-action-strong px-6 text-[12px] font-semibold uppercase tracking-[1px] text-text-on-strong transition hover:bg-action-strong-hover active:scale-[0.98]"
            >
              {content.ctaBand.ctaPrimary}
              <ArrowRightIcon className="size-4" />
            </Link>
            <Link
              to="/services"
              className="inline-flex h-11 items-center whitespace-nowrap rounded-md border border-border-accent-muted px-6 text-[12px] font-semibold uppercase tracking-[1px] text-text-accent transition hover:border-border-accent hover:text-text-primary"
            >
              {content.ctaBand.ctaSecondary}
            </Link>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
