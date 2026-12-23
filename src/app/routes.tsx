import type { RouteObject } from "react-router";
import { Navigate } from "./routing/LocalizedLink";
import Layout from "./Layout";
import ErrorPage from "./components/ErrorPage";
import RouteErrorBoundary from "./components/RouteErrorBoundary";
import Home from "./pages/Home";
import Services from "./pages/Services";
import { WORK_PATH } from "./portfolioWork";
import {
  loadAboutPage,
  loadBlogArticlePage,
  loadBlogPage,
  loadContactPage,
  loadCvPage,
  loadClientBriefPage,
  loadNotFoundPage,
  loadProjectEstimatorPage,
  loadReadingsReferencesPage,
  ServiceDetail, OfferQuote, OfferOrientation,
  loadToolsInspirationsPage,
  loadWorkPages,
} from "./publicRouteModules";

function RouteHydrateFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-dvh items-center justify-center bg-surface-page px-6 text-sm text-text-muted"
    >
      <span lang="fr">Chargement…</span>
      <span aria-hidden="true" className="mx-2 text-border-subtle">
        /
      </span>
      <span lang="en">Loading…</span>
    </div>
  );
}

export const routes: RouteObject[] = [
  {
    path: "en?",
    Component: Layout,
    HydrateFallback: RouteHydrateFallback,
    ErrorBoundary: ErrorPage,
    children: [
      {
        index: true,
        Component: Home,
        ErrorBoundary: RouteErrorBoundary,
      },
      {
        path: "about",
        lazy: async () => ({ Component: (await loadAboutPage()).default }),
        ErrorBoundary: RouteErrorBoundary,
      },
      {
        path: WORK_PATH.slice(1),
        lazy: async () => ({ Component: (await loadWorkPages()).WorkIndex }),
        ErrorBoundary: RouteErrorBoundary,
      },
      {
        path: `${WORK_PATH.slice(1)}/:slug`,
        lazy: async () => ({ Component: (await loadWorkPages()).WorkDetail }),
        ErrorBoundary: RouteErrorBoundary,
      },
      {
        path: "blog",
        lazy: async () => ({ Component: (await loadBlogPage()).default }),
        ErrorBoundary: RouteErrorBoundary,
      },
      {
        path: "blog/:slug",
        lazy: async () => ({ Component: (await loadBlogArticlePage()).default }),
        ErrorBoundary: RouteErrorBoundary,
      },
      {
        path: "carnet/outils-inspirations",
        lazy: async () => ({ Component: (await loadToolsInspirationsPage()).default }),
        ErrorBoundary: RouteErrorBoundary,
      },
      {
        path: "carnet/lectures-references",
        lazy: async () => ({ Component: (await loadReadingsReferencesPage()).default }),
        ErrorBoundary: RouteErrorBoundary,
      },
      {
        path: "cv",
        lazy: async () => ({ Component: (await loadCvPage()).default }),
        ErrorBoundary: RouteErrorBoundary,
      },
      {
        path: "contact",
        lazy: async () => ({ Component: (await loadContactPage()).default }),
        ErrorBoundary: RouteErrorBoundary,
      },
      {
        path: "estimer-mon-projet",
        lazy: async () => ({ Component: (await loadProjectEstimatorPage()).default }),
        ErrorBoundary: RouteErrorBoundary,
      },
      {
        path: "services",
        Component: Services,
        ErrorBoundary: RouteErrorBoundary,
      },
      {
        path: "services/orientation",
        Component: OfferOrientation,
        ErrorBoundary: RouteErrorBoundary,
      },
      {
        path: "services/:slug/devis",
        Component: OfferQuote,
        ErrorBoundary: RouteErrorBoundary,
      },
      {
        path: "services/brief-design",
        Component: () => <Navigate to="/services/identite-visuelle/brief-client" replace />,
        ErrorBoundary: RouteErrorBoundary,
      },
      {
        path: "services/:slug/brief-client",
        lazy: async () => ({ Component: (await loadClientBriefPage()).default }),
        ErrorBoundary: RouteErrorBoundary,
      },
      {
        path: "services/:slug",
        Component: ServiceDetail,
        ErrorBoundary: RouteErrorBoundary,
      },
      {
        path: "*",
        lazy: async () => ({ Component: (await loadNotFoundPage()).default }),
      },
    ],
  },
  {
    path: "/dashboard/*",
    lazy: async () => ({ Component: (await import("../admin/AdminApp")).default }),
    HydrateFallback: RouteHydrateFallback,
    ErrorBoundary: RouteErrorBoundary,
  },
];
