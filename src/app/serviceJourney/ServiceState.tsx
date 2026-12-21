import { useEffect, useLayoutEffect, useMemo, useState, type ComponentType } from "react";
import { useTranslation } from "react-i18next";
import { PAGE_MAIN } from "../components/layout/publicPage";
import { useSeoOverride } from "../seo/SeoOverrideContext";

export function ServiceState({ retry }: { retry?: () => void }) {
  const { i18n } = useTranslation();
  const en = i18n.language.startsWith("en");
  const message = retry
    ? en ? "The page couldn’t load." : "La page n’a pas pu se charger."
    : en ? "Loading…" : "Chargement…";
  const meta = useMemo(() => ({ title: message + " | Carole Tonoukouen", robots: "noindex, nofollow" }), [message]);
  useSeoOverride(meta);
  useLayoutEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, []);
  return <div className={PAGE_MAIN}>
    <div className="mx-auto max-w-[1120px]">
      <p role={retry ? "alert" : "status"} className="font-medium text-text-accent">{message}</p>
      {retry ? <button type="button" onClick={retry}
        className="mt-5 min-h-12 rounded-full bg-action-strong px-6 font-medium text-text-on-strong">
        {en ? "Try again" : "Réessayer"}
      </button> : <div aria-hidden="true" className="mt-7 grid gap-8 motion-safe:animate-pulse md:grid-cols-[2fr_3fr]">
        <div className="space-y-4">
          <div className="h-12 w-3/4 rounded-lg bg-surface-accent-muted" />
          <div className="h-5 w-full rounded-lg bg-surface-page-muted" />
          <div className="h-5 w-2/3 rounded-lg bg-surface-page-muted" />
        </div>
        <div className="h-64 rounded-3xl border border-border-accent bg-surface-panel p-7">
          <div className="h-8 w-1/2 rounded-lg bg-surface-accent-muted" />
          <div className="mt-8 h-28 rounded-xl bg-surface-page-muted" />
        </div>
      </div>}
    </div>
  </div>;
}

// Commit the destination immediately. Retry the import here,
// not the project provider holding answers, files and submission keys.
export function servicePage<Props extends object = object>(load: () => Promise<{ default: ComponentType<Props> }>) {
  let ready: ComponentType<Props> | undefined;
  let pending: ReturnType<typeof load> | undefined;
  let failedAsset: string | undefined;
  function preload() {
    // A failed ES module can stay in the browser's module map. Only retry
    // a same-origin, hashed service entry, never an arbitrary error URL.
    pending ??= (failedAsset
      ? import(/* @vite-ignore */ failedAsset + "?retry=" + Date.now()) as ReturnType<typeof load>
      : load()).then(module => {
      ready = module.default;
      return module;
    }).catch(error => {
      const url = error instanceof TypeError && error.message.match(/https?:\/\/[^\s)]+/)?.[0];
      if (url && url.startsWith(location.origin + "/assets/")) {
        const path = new URL(url).pathname;
        if (/^\/assets\/(IdentityBrief|ServiceDetail|OfferQuote|OfferOrientation)-[\w-]+\.js$/.test(path)) {
          failedAsset = path;
        }
      }
      pending = undefined;
      throw error;
    });
    return pending;
  }
  function Page(props: Props) {
    const [PageContent, setContent] = useState(() => ready);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
      if (PageContent) return;
      let active = true;
      const timer = window.setTimeout(() => { if (active) setFailed(true); }, 15000);
      preload().then(module => {
        if (active) setContent(() => module.default);
      }, () => {
        if (active) setFailed(true);
      });
      return () => { active = false; window.clearTimeout(timer); };
    }, [attempt, PageContent]);
    if (PageContent) return <PageContent {...props} />;
    return <ServiceState retry={failed ? () => {
      setFailed(false);
      setAttempt(value => value + 1);
    } : undefined} />;
  }
  Page.preload = preload;
  return Page;
}
