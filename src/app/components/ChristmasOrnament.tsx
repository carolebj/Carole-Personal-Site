import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "../routing/LocalizedLink";
import { usePublishedSeason } from "../../cms/useSeason";

type Season = ReturnType<typeof usePublishedSeason> & { christmas: boolean };

const SeasonContext = createContext<Season>({
  siteData: null, seasonal: undefined, christmas: false, active: false,
  selected: "auto", earlyOption: null, showShortcut: false, loading: false, error: null,
});

export function useSeasonalFooter() {
  return useContext(SeasonContext);
}

// Preview only. No setting, URL or consent is shared with other visitors.
const preview = !import.meta.env.SSR && (import.meta.env.CHRISTMAS_PREVIEW === true ||
  window.location.hostname === "preview.carolebj.com");
const previewKey = "carole:preview:christmas";
const sequence = ["ArrowUp", "ArrowDown", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

function usePreviewSnow() {
  const [enabled, setEnabled] = useState(() => {
    try { return preview && sessionStorage.getItem(previewKey) === "on"; }
    catch { return false; }
  });
  useEffect(() => {
    if (!preview) return;
    try {
      if (enabled) sessionStorage.setItem(previewKey, "on");
      else sessionStorage.removeItem(previewKey);
    } catch { /* The in-memory switch still works if storage is disabled. */ }

    let index = 0;
    let lastKey = 0;
    let taps = 0;
    let firstTap = 0;
    const keydown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.isComposing || event.ctrlKey ||
          event.metaKey || event.altKey || event.shiftKey ||
          (event.target instanceof Element && event.target.closest(
            'input,textarea,select,form,[contenteditable],[role="combobox"],[role="dialog"],[role="slider"]',
          ))) {
        index = 0;
        return;
      }
      if (event.timeStamp - lastKey > 1800) index = 0;
      lastKey = event.timeStamp;
      index = event.key === sequence[index] ? index + 1 : event.key === sequence[0] ? 1 : 0;
      if (index === sequence.length) setEnabled(value => !value);
    };
    const tap = (event: PointerEvent) => {
      if (!event.isPrimary || event.pointerType !== "touch" ||
          !(event.target instanceof Element && event.target.closest('nav[data-portfolio-navbar] a[aria-label="Carole Tonoukouen"]'))) {
        taps = 0;
        return;
      }
      if (!taps || event.timeStamp - firstTap > 3000) {
        taps = 0;
        firstTap = event.timeStamp;
      }
      if (++taps === 5) setEnabled(value => !value);
    };
    window.addEventListener("keydown", keydown);
    window.addEventListener("pointerup", tap);
    return () => {
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("pointerup", tap);
    };
  }, [enabled]);
  return enabled;
}

// The published status stays distinct from the tab's Preview-only override.
export function SeasonProvider({ children, publishedAt }: { children: ReactNode; publishedAt?: string }) {
  const { siteData, seasonal, active, selected, earlyOption, showShortcut, loading, error } = usePublishedSeason(publishedAt);
  // The static HTML outlives the holiday. Activate the scene at visit time.
  const previewSnow = usePreviewSnow();
  const christmas = preview ? previewSnow : !import.meta.env.SSR && !loading && active;
  const value = useMemo(() => ({
    siteData, seasonal, christmas, active, selected, earlyOption, showShortcut, loading, error,
  }), [siteData, seasonal, christmas, active, selected, earlyOption, showShortcut, loading, error]);
  return <SeasonContext.Provider value={value}>{children}</SeasonContext.Provider>;
}

export function Star({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 36})`}>
      {[0, 72, 144, 216, 288].map(angle => (
        <g key={angle} transform={`rotate(${angle})`}>
          <path d="M0-18 4-6 0 0Z" fill="#bd7128" />
          <path d="M0-18 -4-6 0 0Z" fill="#ffce67" />
        </g>
      ))}
    </g>
  );
}

// A folded-paper ornament doubles as a shortcut to the snow globe. No
// seasonal art is requested with the hero, even on a slow connection.
export function ChristmasOrnament({ className }: { className: string }) {
  const { christmas } = useSeasonalFooter();
  const { t } = useTranslation();
  if (!christmas) return null;
  const label = t("footer.visitSnow");
  return (
    <Link
      to="#noel"
      title={label}
      aria-label={label}
      className={"christmas-ornament absolute z-20 origin-top rounded-lg focus-visible:outline-offset-4 " + className}
    >
      <svg aria-hidden="true" viewBox="0 0 84 106" className="w-full overflow-visible">
        <path d="M30 4V50M64 4V28" fill="none" stroke="#c08343" strokeWidth="1.4" />
        <g fill="#d79946"><circle cx="30" cy="4" r="2.5"/><circle cx="64" cy="4" r="2.5"/></g>
        <path d="M23 56v-9q7-4 14 0v9" fill="#b46a28" />
        <path d="M25 52v-6h6v6" fill="#ffe594" />
        <circle cx="30" cy="76" r="24" fill="#89203f" />
        <path d="M30 52a24 24 0 0 1 0 48c18-11 18-37 0-48" fill="#620e30" />
        <path d="M30 52a24 24 0 0 0 0 48C8 89 8 61 30 52" fill="#e05e58" />
        <ellipse cx="30" cy="76" rx="13.5" ry="24" fill="#c7384b" />
        <path d="M30 52v48c-11-10-11-38 0-48" fill="#fa8363" />
        <path d="M30 50v50" stroke="#ffd794" opacity=".7" />
        <path d="M30 52Q16 33 13 43t17 9Q48 32 49 44T30 52" stroke="#8c1d3b" strokeWidth="3" fill="none" />
        <Star x={64} y={35} size={36} />
        <path fill="#d78c31" d="M68 71l2 7 6 2-6 2-2 7-2-7-6-2 6-2zM9 16l1 5 4 1-4 1-1 5-1-5-4-1 4-1z" />
      </svg>
    </Link>
  );
}
