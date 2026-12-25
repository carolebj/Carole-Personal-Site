import { ProjectDraftProvider } from "./serviceJourney/ProjectDraft";
import { useEffect, useLayoutEffect } from "react";
import { languageAt, routePath } from "./routing/publicPath";
import { Outlet, ScrollRestoration, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import { SeasonProvider } from "./components/ChristmasOrnament";
import { ChristmasTrim } from "./components/ChristmasTrim";
import EstimatorShell from "./components/EstimatorShell";
import Seo from "./components/Seo";
import { MAIN_CONTENT_ID, PAGE_SCROLL_MARGIN } from "./components/layout/publicPage";
import { SeoOverrideProvider } from "./seo/SeoOverrideContext";
import { HapticProvider } from "./interactions/HapticContext";
import { ThemeProvider } from "./theme/ThemeContext";
import "./i18n/i18n";
import { preloadPublicRoutes, warmService } from "./publicRouteModules";

export default function Layout() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const pathname = routePath(location.pathname);
  const language = languageAt(location.pathname);
  useLayoutEffect(() => {
    if (language !== i18n.language) void i18n.changeLanguage(language);
  }, [i18n, language]);
  const isEstimatorRoute = pathname.replace(/\/+$/, "") === "/estimer-mon-projet";

  useEffect(() => {
    warmService(pathname);
    const onIntent = (event: Event) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="/services"],a[href^="/en/services"]') : null;
      if (link) warmService(routePath(link.pathname));
    };
    document.addEventListener("pointerover", onIntent);
    document.addEventListener("focusin", onIntent);
    return () => {
      document.removeEventListener("pointerover", onIntent);
      document.removeEventListener("focusin", onIntent);
    };
  }, [pathname]);

  useEffect(() => {
    const preload = () => {
      void preloadPublicRoutes();
    };

    if ("requestIdleCallback" in window) {
      const idleId = window.requestIdleCallback(preload, { timeout: 1500 });
      return () => window.cancelIdleCallback(idleId);
    }

    const timeoutId = setTimeout(preload, 800);
    return () => clearTimeout(timeoutId);
  }, []);

  return (
    <ThemeProvider>
      <HapticProvider>
        <div className="min-h-screen bg-surface-page font-sans text-text-primary antialiased [-webkit-font-smoothing:antialiased] selection:bg-selection-background selection:text-selection-foreground">
          <SeoOverrideProvider>
            <Seo />
            {isEstimatorRoute ? (
              <EstimatorShell>
                <Outlet />
              </EstimatorShell>
            ) : (
              <SeasonProvider>
                <a
                  href={`#${MAIN_CONTENT_ID}`}
                  className="sr-only z-[100] rounded-md bg-action-strong px-4 py-2 text-text-on-strong focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-surface-page"
                >
                  {t("a11y.skipToContent")}
                </a>
                <header>
                  <Navbar />
                </header>
                <main
                  id={MAIN_CONTENT_ID}
                  tabIndex={-1}
                  className={`outline-none ${PAGE_SCROLL_MARGIN}`}
                >
                  <ChristmasTrim motif="branch" className="christmas-branch right-0 -scale-x-100" />
                  <ProjectDraftProvider>
                    <Outlet />
                  </ProjectDraftProvider>
                </main>
                <Footer />
              </SeasonProvider>
            )}
            {/* Direct visits share the router's "default" key. Never restore the
                position of a different language or section in the same tab. */}
            <ScrollRestoration getKey={({ key, pathname, hash }) =>
              key === "default" ? key + ":" + pathname + (/^#[a-z0-9-]{1,64}$/i.test(hash) ? hash : "") : key
            } />
          </SeoOverrideProvider>
        </div>
      </HapticProvider>
    </ThemeProvider>
  );
}
