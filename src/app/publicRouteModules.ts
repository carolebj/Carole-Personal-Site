import { servicePage } from "./serviceJourney/ServiceState";

export const ServiceDetail = servicePage(() => import("./pages/ServiceDetail"));
export const OfferQuote = servicePage(() => import("./pages/OfferQuote"));
export const OfferOrientation = servicePage(() => import("./pages/OfferOrientation"));
export const IdentityBrief = servicePage(() => import("./serviceJourney/IdentityBrief"));

export function warmService(path: string) {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  if (connection?.saveData) return;
  const quote = path.endsWith("/devis") || path.endsWith("/brief-client");
  if (path === "/services/orientation") void OfferOrientation.preload().catch(() => {});
  else if (path === "/services") {
    void OfferOrientation.preload().catch(() => {});
    void OfferQuote.preload().catch(() => {});
  } else if (quote) {
    void OfferQuote.preload().catch(() => {});
    if (path.startsWith("/services/identite-visuelle/")) void IdentityBrief.preload().catch(() => {});
  } else if (path.startsWith("/services/")) {
    void ServiceDetail.preload().catch(() => {});
    void OfferQuote.preload().catch(() => {});
  }
}

export const loadWorkPages = () => import("./pages/Work");
export const loadAboutPage = () => import("./pages/About");
export const loadBlogPage = () => import("./pages/Blog");
export const loadBlogArticlePage = () => import("./pages/BlogArticle");
export const loadToolsInspirationsPage = () => import("./pages/ToolsInspirations");
export const loadReadingsReferencesPage = () => import("./pages/ReadingsReferences");
export const loadCvPage = () => import("./pages/Cv");
export const loadContactPage = () => import("./pages/Contact");
export const loadClientBriefPage = () => import("./pages/ClientBrief");
export const loadProjectEstimatorPage = () => import("./pages/ProjectEstimator");
export const loadNotFoundPage = () => import("./components/NotFoundPage");

const lightweightPublicRoutes = [
  loadAboutPage,
  loadBlogPage,
  loadBlogArticlePage,
  loadToolsInspirationsPage,
  loadReadingsReferencesPage,
  loadCvPage,
  loadContactPage,
  loadProjectEstimatorPage,
  loadClientBriefPage,
  ServiceDetail.preload,
];

export function preloadPublicRoutes() {
  return Promise.allSettled(lightweightPublicRoutes.map((loadRoute) => loadRoute()));
}
