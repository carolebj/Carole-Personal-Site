import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from "@heroicons/react/24/outline";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useTranslation } from "react-i18next";
import bachiratouPortrait from "../../assets/testimonials/testimonial-bachiratou-issiako-toure.webp";
import { toTestimonialViewModel } from "../../cms/adapters";
import { cmsImageUrl, useCmsCollection } from "../../cms/cmsContent";
import type { CmsTestimonial } from "../../cms/types";
import { MediaImage } from "../components/MediaImage";

type Recommendation = {
  name: string;
  quote: string;
  role: string;
  portrait?: CmsTestimonial["portrait"];
  teaser?: number;
  previewPortrait?: string;
};

const emptyTestimonials: CmsTestimonial[] = [];
const sourceName = "bachiratou issiako toure";
const unverifiedNames = new Set(["cynthia s.", "julian f.", "uzoma obidike"]);
const carouselOffsets = [-2, -1, 0, 1, 2];
const rotationDelayMs = 8000;
const teaserPortraits = import.meta.glob<string>("../../assets/testimonials/testimonial-teaser-*.webp", { eager: true, import: "default", query: "?url" });
const teaserProfiles = [
  { name: "Joël Kouassi", portrait: "campaign" },
  { name: "Nadia Mensah", portrait: "language" },
  { name: "Mina Adéola", portrait: "editorial" },
  { name: "Eliam Dossou", portrait: "programme" },
];
const arrowClass = "recommendation-control relative inline-grid size-12 shrink-0 place-items-center rounded-full";

function ControlRing({ children }: { children?: React.ReactNode }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" strokeWidth="2"
      className="pointer-events-none absolute inset-0 size-full overflow-visible">
      <g transform="rotate(-90 24 24)">
        <circle cx="24" cy="24" r="23" stroke="var(--control-track)" />
        {children}
      </g>
    </svg>
  );
}

function wrapIndex(index: number, count: number) {
  return ((index % count) + count) % count;
}

export function HomeTestimonials() {
  const { t, i18n } = useTranslation();
  const { data, usingCms } = useCmsCollection<CmsTestimonial>("testimonial", emptyTestimonials);
  const [cursor, setCursor] = useState(0);
  const nextButtonRef = useRef<HTMLButtonElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [rotationPreference, setRotationPreference] = useState<boolean | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [pageIsVisible, setPageIsVisible] = useState(() => typeof document === "undefined" || !document.hidden);
  const usePublished = usingCms && import.meta.env.VITE_ENABLE_CMS_TESTIMONIALS !== "false";
  const testimonials = usePublished
    ? data.map((item) => toTestimonialViewModel(item, i18n.language))
    : t("testimonials.items", { returnObjects: true }) as Recommendation[];
  const recommendations: Recommendation[] = testimonials.filter((item) => {
    const name = item.name.trim().toLowerCase();
    return name && item.quote.trim() && !unverifiedNames.has(name);
  });

  if (recommendations.length > 0 && recommendations.length < 5) {
    const teasers = t("homeEditorial.teaserExamples", { returnObjects: true }) as Pick<Recommendation, "quote" | "role">[];
    recommendations.push(...teasers.slice(0, 5 - recommendations.length).map((copy, index) => {
      const profile = teaserProfiles[index];
      return {
        ...copy,
        name: profile.name,
        teaser: index + 1,
        previewPortrait: teaserPortraits[`../../assets/testimonials/testimonial-teaser-${profile.portrait}.webp`],
      };
    }));
  }

  const count = recommendations.length;
  const autoRotation = rotationPreference ?? !reducedMotion;
  const rotating = count > 1 && autoRotation && isVisible && pageIsVisible && !isHovered && !hasFocus;

  useEffect(() => {
    const strip = stripRef.current;
    if (count < 2 || !strip) return;

    const observer = new IntersectionObserver(([entry]) => {
      setIsVisible(entry.intersectionRatio >= 0.45);
    }, { threshold: 0.45 });
    const updatePageVisibility = () => setPageIsVisible(!document.hidden);
    observer.observe(strip);
    updatePageVisibility();
    document.addEventListener("visibilitychange", updatePageVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updatePageVisibility);
    };
  }, [count]);

  // The ring is also the clock, so pausing preserves the remaining time.
  const ringRef = useRef<SVGCircleElement>(null);
  const progressRef = useRef<Animation | null>(null);
  useEffect(() => {
    if (!ringRef.current) return;
    const progress = ringRef.current.animate(
      [{ strokeDashoffset: "100" }, { strokeDashoffset: "0" }],
      { duration: rotationDelayMs, fill: "both" },
    );
    progress.pause();
    progress.onfinish = () => setCursor(current => current + 1);
    progressRef.current = progress;
    return () => {
      progress.onfinish = null;
      progress.cancel();
      progressRef.current = null;
    };
  }, [cursor, count]);

  useEffect(() => {
    if (rotating) progressRef.current?.play();
    else progressRef.current?.pause();
  }, [rotating, cursor, count]);

  if (!count) return null;

  const offsets = count > 1 ? carouselOffsets : [0];
  const active = recommendations[wrapIndex(cursor, count)];
  const move = (step: number) => setCursor((current) => current + step);
  const teaserLabel = t("homeEditorial.teaserRecommendation");
  const getLabel = (item: Recommendation) => {
    if (item.teaser) return `${teaserLabel} ${item.teaser}`;
    return item.name;
  };

  return (
    <section
      id="testimonials"
      aria-labelledby="home-testimonials-title"
      data-haptic-silent="true"
      className="overflow-x-clip bg-black py-14 text-[#fff8f7] [--focus-ring:#f0adc4] lg:py-20"
    >
      <h2 id="home-testimonials-title" className="px-5 text-center font-serif text-[clamp(2rem,4vw,3.5rem)] leading-tight">
        {t("homeEditorial.recommendations")}
      </h2>

      <div
        onKeyDown={(event) => {
          if (count < 2 || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }}
      >
        <p aria-live={rotating ? "off" : "polite"} aria-atomic="true" className="sr-only">
          {getLabel(active)}
        </p>

        <div
          ref={stripRef}
          onPointerEnter={(event) => { if (event.pointerType === "mouse") setIsHovered(true); }}
          onPointerLeave={() => setIsHovered(false)}
          onFocusCapture={() => setHasFocus(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setHasFocus(false);
          }}
          className="recommendation-strip relative isolate mt-11 grid grid-cols-1 justify-items-center sm:mt-16">
          {offsets.map((offset) => {
            // A stable slot follows its card across the screen. New slots enter offscreen.
            const slot = cursor + offset;
            const item = recommendations[wrapIndex(slot, count)];
            const isActive = offset === 0;
            const isSideCard = offset === 1 || (offset === -1 && count > 2);
            const position = isActive ? "center" : offset < 0 ? "left" : "right";
            const publishedPortrait = cmsImageUrl(item.portrait);
            const useCloseUp = !publishedPortrait && item.name.trim().toLowerCase() === sourceName;
            const portrait = item.previewPortrait || publishedPortrait || (useCloseUp ? bachiratouPortrait : undefined);
            return (
              <div
                key={slot}
                data-slide-position={position}
                data-slide-offset={offset}
                data-nosnippet={item.teaser ? "" : undefined}
                data-offstage={!isActive && !isSideCard ? "" : undefined}
                aria-hidden={!isActive && !isSideCard ? true : undefined}
                style={{ "--slide-offset": offset } as CSSProperties}
                className="recommendation-card relative col-start-1 row-start-1 flex min-w-0"
              >
                <figure aria-hidden={!isActive} className="recommendation-card-face relative flex w-full flex-col overflow-hidden border p-5 sm:p-7">
                  <div aria-hidden={item.teaser ? true : undefined} className={`flex flex-1 flex-col ${item.teaser ? "recommendation-teaser-content" : ""}`}>
                    {portrait ? (
                      <span className="block size-12 overflow-hidden rounded-lg sm:size-14">
                        <MediaImage
                          src={portrait}
                          alt=""
                          loading="lazy"
                          className={`size-full object-cover ${useCloseUp ? "origin-[48%_13%] scale-[3]" : "object-center"}`}
                        />
                      </span>
                    ) : (
                      <span aria-hidden="true" className="grid size-12 place-items-center rounded-lg border border-current/25 font-serif text-4xl leading-none sm:size-14">
                        <span className="mt-2">“</span>
                      </span>
                    )}
                    <blockquote className="mt-4 wrap-anywhere text-[clamp(1rem,1.45vw,1.22rem)] font-medium leading-snug">
                      “{item.quote}”
                    </blockquote>
                  </div>
                  <figcaption aria-hidden={item.teaser ? true : undefined} className={`mt-auto pt-5 text-sm leading-5 ${item.teaser ? "recommendation-teaser-content" : ""}`}>
                    <strong className="block font-semibold">{item.name}</strong>
                    <span className="mt-0.5 block opacity-85">{item.role}</span>
                  </figcaption>
                  {item.teaser && (
                    <div aria-hidden="true" className="recommendation-teaser-veil pointer-events-none absolute inset-0" />
                  )}
                </figure>
                {isSideCard && (
                  <button
                    type="button"
                    aria-label={t("homeEditorial.selectRecommendation", { name: getLabel(item) })}
                    onClick={(event) => {
                      if (event.detail === 0) nextButtonRef.current?.focus({ preventScroll: true });
                      else event.currentTarget.blur();
                      move(offset);
                    }}
                    className="absolute inset-0 cursor-pointer rounded-[1.4rem] focus-visible:outline-offset-[-4px]"
                  />
                )}
              </div>
            );
          })}
        </div>

        {count > 1 && (
          <div className="mt-12 flex items-center justify-center gap-3 sm:mt-17">
            <button type="button" aria-label={t("testimonials.previous")} className={arrowClass} onClick={() => move(-1)}>
              <ControlRing />
              <ChevronLeftIcon className="size-5" aria-hidden="true" />
            </button>
            <button ref={nextButtonRef} type="button" aria-label={t("testimonials.next")} className={arrowClass} onClick={() => move(1)}>
              <ControlRing />
              <ChevronRightIcon className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={t(autoRotation ? "homeEditorial.pauseRecommendations" : "homeEditorial.resumeRecommendations")}
              onClick={() => setRotationPreference(!autoRotation)}
              className={`${arrowClass} recommendation-timer`}
            >
              <ControlRing>
                <circle ref={ringRef} cx="24" cy="24" r="23" stroke="var(--progress-color)"
                  strokeLinecap="round" pathLength="100" strokeDasharray="100" strokeDashoffset="100" />
              </ControlRing>
              {autoRotation ? <PauseIcon className="size-5" aria-hidden="true" /> : <PlayIcon className="size-5" aria-hidden="true" />}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
