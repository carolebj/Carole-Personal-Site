import { MediaImage } from "../components/MediaImage";
import {
  ArrowDownTrayIcon,
  MagnifyingGlassPlusIcon,
  MagnifyingGlassMinusIcon,
  DocumentMagnifyingGlassIcon,
  XMarkIcon,
  EnvelopeIcon,
  ArrowRightIcon,
  LinkIcon,
  MapPinIcon,
  PhoneIcon,
} from "@heroicons/react/24/outline";
import * as Dialog from "@radix-ui/react-dialog";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useTranslation } from "react-i18next";
import portrait from "../../assets/carole-about-portrait.avif";
import { WORK_PATH } from "../portfolioWork";
import { toCvHeaderViewModel, toCvViewModel } from "../../cms/adapters";
import { useCmsCollection, useCmsSingleton } from "../../cms/cmsContent";
import { localized, type CmsCvEntry, type CmsCvPage } from "../../cms/types";
import { SectionEyebrow } from "../components/SectionEyebrow";
import { PAGE_MAIN } from "../components/layout/publicPage";

type CvContact = {
  label: string;
  value: string;
  href?: string;
  icon?: (typeof contactIcons)[number];
};

type CvExperience = {
  title: string;
  organization: string;
  period: string;
  bullets: string[];
};

const contactIcons = [EnvelopeIcon, PhoneIcon, MapPinIcon, LinkIcon];

function CertificateViewer({ src, title }: { src: string; title: string }) {
  const { t } = useTranslation();
  const [zoomed, setZoomed] = useState(false);
  const isPhoto = src === "/certificates/femmes-tech-septentrion-2023-2x.jpg";
  const ZoomIcon = zoomed ? MagnifyingGlassMinusIcon : MagnifyingGlassPlusIcon;
  return (
    <Dialog.Root onOpenChange={() => setZoomed(false)}>
      <Dialog.Trigger className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-current/50 px-4 text-sm font-medium transition-colors hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-4">
        <DocumentMagnifyingGlassIcon aria-hidden="true" className="size-4" />
        {t("cv.viewCertificate")}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[200] bg-black/75 backdrop-blur-sm" />
        <Dialog.Content aria-describedby={undefined} className="fixed left-1/2 top-1/2 z-[201] max-h-[94dvh] w-[94vw] max-w-5xl -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-3xl bg-surface-panel p-4 text-text-primary shadow-2xl sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <Dialog.Title className="font-serif text-xl leading-tight sm:text-2xl">{title}</Dialog.Title>
            <Dialog.Close aria-label={t("cv.closeCertificate")} className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-accent text-text-accent">
              <XMarkIcon aria-hidden="true" className="size-5" />
            </Dialog.Close>
          </div>
          <div key={String(zoomed)} className="max-h-[65dvh] overflow-auto rounded-lg" tabIndex={zoomed ? 0 : undefined}>
            {isPhoto ? (
              // The 2× photo retains the same normalized crop as the original.
              <div className={`relative mx-auto aspect-[890/624] overflow-hidden ${zoomed ? "w-[max(100%,1280px)]" : "w-full max-w-[93dvh]"}`}>
                <div
                  className="absolute -left-[13.93%] -top-[9.78%] w-[143.82%] origin-top-left"
                  style={{ transform: "matrix(1,.058,-.07,1,0,0)", filter: "brightness(1.24) contrast(1.12) saturate(.93)" }}
                >
                  <MediaImage src="/certificates/femmes-tech-septentrion-2023.jpg" alt={title} className="block w-full" />
                  <MediaImage src={src} alt="" className="certificate-enhancement absolute inset-0 hidden w-full" />
                </div>
              </div>
            ) : (
              <MediaImage src={src} alt={title} className={zoomed ? "mx-auto max-w-none" : "mx-auto max-h-[65dvh] w-auto object-contain"} />
            )}
          </div>
          <button type="button" onClick={() => setZoomed(value => !value)}
            className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-text-accent hover:underline">
            <ZoomIcon aria-hidden="true" className="size-5" />
            {t(zoomed ? "cv.fitCertificate" : "cv.fullCertificate")}
          </button>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function SkillTags({ tags }: { tags: string[] }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {tags.map(tag => (
        <li key={tag} className="max-w-full rounded-full border border-border-subtle bg-surface-panel px-3 py-1.5 text-sm leading-5 wrap-anywhere">
          {tag}
        </li>
      ))}
    </ul>
  );
}

export default function Cv() {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const { data: cmsEntries, usingCms } = useCmsCollection<CmsCvEntry>("cvEntry", []);
  const { data: cmsCvPage, usingCms: usingCmsHeader } = useCmsSingleton<CmsCvPage | null>("cvPage", null);
  const fallbackContacts = t("cv.contacts", { returnObjects: true }) as CvContact[];
  const contacts = useMemo<CvContact[]>(() => {
    if (!usingCmsHeader || !cmsCvPage?.contacts) {
      return fallbackContacts.map((contact, index) => ({ ...contact, icon: contactIcons[index] }));
    }
    const cmsContacts = cmsCvPage?.contacts;
    return [
      {
        icon: EnvelopeIcon,
        label: fallbackContacts[0]?.label ?? "Email",
        value: cmsContacts?.email ?? "",
        href: cmsContacts?.email ? `mailto:${cmsContacts.email}` : undefined,
      },
      {
        icon: PhoneIcon,
        label: fallbackContacts[1]?.label ?? "Téléphone",
        value: cmsContacts?.phone ?? "",
        href: cmsContacts?.phone ? `tel:${cmsContacts.phone.replace(/[^\d+]/g, "")}` : undefined,
      },
      {
        icon: MapPinIcon,
        label: fallbackContacts[2]?.label ?? "Localisation",
        value: localized(cmsContacts?.location, locale),
      },
      {
        icon: LinkIcon,
        label: fallbackContacts[3]?.label ?? "Behance",
        value: cmsContacts.portfolioUrl?.match(/^https?:\/\/(www\.)?behance\.net\/caroletonoukouen\/?$/i)
          ? "@caroletonoukouen"
          : localized(cmsContacts?.portfolioLabel, locale),
        href: cmsContacts?.portfolioUrl,
      },
    ].filter((contact) => contact.value);
  }, [cmsCvPage?.contacts, fallbackContacts, locale, usingCmsHeader]);
  const cvHeader = useMemo(
    () =>
      toCvHeaderViewModel(cmsCvPage, locale, usingCmsHeader, {
        eyebrow: t("cv.eyebrow"),
        firstName: "Carole",
        lastName: "Tonoukouen",
        role: t("cv.role"),
        summary: t("cv.summary"),
      }),
    [cmsCvPage, locale, usingCmsHeader, t],
  );
  const cvData = useMemo(() => {
    if (usingCms) {
      return toCvViewModel(cmsEntries, locale);
    }
    return null;
  }, [cmsEntries, usingCms, locale]);
  const category = (id: CmsCvEntry["category"]) => cvData?.sidebar.find(section => section.category === id);
  const languages = category("language")?.items ?? [];
  const education = category("education")?.items ?? [];
  const skills = category("skill")?.items ?? [];
  const achievements = category("achievement");
  const levels = languages.length ? languages : t("cv.languageLevels", { returnObjects: true }) as string[];
  const qualifications = t("cv.qualifications", { returnObjects: true }) as [string, string, string, string?][];
  const expertise = t("cv.expertise", { returnObjects: true }) as { field: string; tags: string[] }[];
  const awards = t("cv.awards", { returnObjects: true }) as { year: string; title: string; region: string; issuer: string; support?: string; certificate?: string }[];
  const volunteering = t("cv.volunteerWork", { returnObjects: true }) as { name: string; detail: string; href?: string }[];
  const localJobs = t("cv.experiences", { returnObjects: true }) as CvExperience[];
  const results = t("cv.results", { returnObjects: true }) as {
    organization: string;
    campaign?: string;
    description?: string;
    metrics: [string, string][];
  }[];
  const key = (name: string) => name.trim().toLowerCase();
  // Keep CMS edits and additional roles while the new entries are local.
  const published = cvData?.experiences ?? [];
  const experiences = localJobs.map(job =>
    published.find(entry => key(entry.organization) === key(job.organization)) ?? job
  );
  experiences.unshift(...published.filter(entry => !experiences.includes(entry)));
  const language = locale.startsWith("en") ? "en" : "fr";

  return (
    <div className={PAGE_MAIN}>
      <article className="cv mx-auto max-w-[1120px]">
        <header className="grid items-center gap-10 md:grid-cols-[1fr_24%] lg:gap-20">
          <div>
            <SectionEyebrow>{cvHeader.eyebrow}</SectionEyebrow>
            <h1 className="mt-3 font-serif text-[clamp(2.25rem,6vw,5rem)] leading-[1.04] tracking-tight">
              {cvHeader.firstName} {cvHeader.lastName}
            </h1>
            <p className="mt-2 font-serif text-2xl italic text-text-accent sm:text-3xl">{cvHeader.role}</p>
            <p className="mt-4 max-w-[42rem] leading-7 text-text-secondary">{cvHeader.summary}</p>
            <ul aria-label={t("cv.languages")} className="mt-5 flex flex-wrap gap-2">
              {levels.map(level => (
                <li key={level} className="rounded-full bg-surface-accent px-4 py-2 text-sm font-medium text-text-accent">{level}</li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-2">
              <a href={`/cv-carole-tonoukouen-${language}.pdf`} download
                className="inline-flex min-h-12 items-center gap-3 rounded-full bg-text-accent px-6 text-sm font-semibold text-surface-page transition hover:opacity-90">
                <ArrowDownTrayIcon className="size-5" aria-hidden="true" />
                {t("cv.download")} (PDF)
              </a>
              <Link to={WORK_PATH} className="inline-flex min-h-11 items-center gap-2 rounded-full font-semibold text-text-accent underline-offset-4 hover:underline">
                {t("homeEditorial.seeWork")}
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <MediaImage src={portrait} alt="" className="hidden aspect-[4/5] w-full rounded-t-full rounded-b-2xl object-cover md:block" />
        </header>
        <div className="mt-10 grid gap-2 border-y border-border-subtle py-4 sm:grid-cols-2 lg:grid-cols-[1.45fr_1fr_0.94fr_1.1fr]">
          {contacts.map((contact) => {
            const ContactIcon = contact.icon ?? LinkIcon;
            const content = (
              <>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-accent text-text-accent sm:size-9">
                  <ContactIcon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-[2px] text-text-accent dark:text-text-accent">
                    {contact.label}
                  </span>
                  <span className="block wrap-anywhere text-[13px] font-semibold text-text-primary sm:text-sm">
                    {contact.value}
                  </span>
                </span>
              </>
            );

            return contact.href ? (
              <a
                key={contact.label}
                href={contact.href}
                className="flex items-center gap-3 rounded-2xl py-2 sm:px-2 transition hover:bg-[#ffd9e4]/30 dark:hover:bg-white/8"
              >
                {content}
              </a>
            ) : (
              <div key={contact.label} className="flex items-center gap-3 rounded-2xl py-2 sm:px-2">
                {content}
              </div>
            );
          })}
        </div>


        <section className="mt-14" aria-labelledby="cv-experience">
          <h2 id="cv-experience" className="font-serif text-4xl sm:text-5xl">{t("cv.experienceTitle")}</h2>
          <ol className="mt-6 divide-y divide-border-subtle border-y border-border-subtle">
            {experiences.map(job => (
              <li key={job.organization + job.period} className="grid gap-4 py-9 md:grid-cols-[26%_1fr] md:gap-10">
                <div>
                  <p className="font-semibold text-text-accent">{job.organization}</p>
                  <p className="mt-1 text-sm text-text-secondary">{job.period}</p>
                </div>
                <div>
                  <h3 className="font-serif text-2xl leading-tight sm:text-3xl">{job.title}</h3>
                  <ul className="mt-3 space-y-1 leading-7 text-text-secondary">
                    {job.bullets.map(item => <li key={item} className="only:list-none list-inside list-disc marker:text-text-accent">{item}</li>)}
                  </ul>
                  {results.filter(result => key(result.organization) === key(job.organization)).map(result => (
                    <div key={result.campaign ?? job.organization} className="mt-5 rounded-2xl bg-surface-accent p-5 sm:p-6">
                      {result.campaign && <h4 className="font-semibold">{result.campaign}</h4>}
                      {result.description && <p className="mt-2 text-sm leading-6 text-text-secondary">{result.description}</p>}
                      <dl className={`grid gap-5 sm:auto-cols-fr sm:grid-flow-col ${result.campaign ? "mt-5" : ""}`}>
                        {result.metrics.map(([value, label]) => (
                          <div key={label} className="flex flex-col-reverse justify-end gap-1">
                            <dt className="text-sm leading-5 text-text-secondary">{label}</dt>
                            <dd className="font-serif text-[clamp(2rem,3.6vw,3.3rem)] leading-none text-text-accent">{value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section className="cv-education mt-14">
          <h2 className="font-serif text-4xl sm:text-5xl">{t("cv.education")}</h2>
          <ul className="mt-6 divide-y divide-border-subtle border-y border-border-subtle">
            {education.length ? education.map(item => <li key={item} className="py-4">{item}</li>) :
              qualifications.map(([year, course, school, certificate]) => (
                <li key={course} className="grid items-baseline gap-1 py-5 md:grid-cols-[10%_1fr_30%] md:gap-6">
                  <span className="empty:hidden text-sm font-semibold text-text-accent md:empty:block">{year}</span>
                  <div>
                    <strong className="block font-medium">{course}</strong>
                    {certificate && <CertificateViewer src={certificate} title={course} />}
                  </div>
                  <span className="text-sm text-text-secondary">{school}</span>
                </li>
              ))}
          </ul>
        </section>

        <section className="cv-skills mt-14">
          <h2 className="font-serif text-4xl sm:text-5xl">{t("cv.skills")}</h2>
          <p className="mt-3 text-text-secondary">{t("cv.skillIntro")}</p>
          <div className="mt-6 grid gap-7 lg:grid-cols-3">
            {expertise.map(({ field, tags }) => (
              <div key={field} className="min-w-0 border-t border-border-subtle pt-4">
                <h3 className="font-serif text-2xl text-text-accent">{field}</h3>
                <SkillTags tags={tags} />
              </div>
            ))}
          </div>
          {skills.length > 0 && <SkillTags tags={skills} />}
        </section>

        <section className="cv-awards mt-14 rounded-3xl bg-[#281c22] p-7 text-[#fff8fa] sm:p-10">
          <h2 className="text-xs font-semibold uppercase tracking-[.2em] text-[#ffcddd]">{t("cv.distinction")}</h2>
          <ul className="mt-4 divide-y divide-white/20">
            {awards.map(({ year, title, region, issuer, support, certificate }) => (
              <li key={year + title} className="grid items-baseline gap-x-8 gap-y-2 py-2 sm:grid-cols-[auto_1fr]">
                <span className="font-semibold text-[#ffcddd]">{year}</span>
                <div>
                  <p className="font-serif text-3xl sm:text-4xl">{title}</p>
                  <p className="mt-2 text-sm font-semibold text-[#ffcddd]">{region}</p>
                  <p className="mt-4">{issuer}</p>
                  {support && <p className="mt-1 text-sm text-[#ffcddd]">{support}</p>}
                  {certificate && <CertificateViewer src={certificate} title={title} />}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="cv-volunteering mt-14">
          <h2 className="font-serif text-4xl sm:text-5xl">{t("cv.volunteering")}</h2>
          <ul className="mt-6 divide-y divide-border-subtle border-y border-border-subtle">
            {volunteering.map(({ name, detail, href }) => (
              <li key={name} className="grid gap-2 py-5 md:grid-cols-[32%_1fr]">
                <h3 className="font-semibold text-text-accent">
                  {href ? <a href={href} className="underline decoration-current/40 underline-offset-4 hover:decoration-current">{name}</a> : name}
                </h3>
                <p className="text-text-secondary">{detail}</p>
              </li>
            ))}
          </ul>
        </section>
        {achievements && (
          <section className="mt-12">
            <h2 className="font-serif text-3xl">{achievements.title}</h2>
            <ul>{achievements.items.map(item => <li key={item}>{item}</li>)}</ul>
          </section>
        )}
      </article>
    </div>
  );
}
