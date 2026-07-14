import { lazy, Suspense, type ReactNode } from "react";
import { Navigate, createBrowserRouter } from "react-router-dom";

import { AppLayout } from "../layouts/app-layout";
import { MarketingLayout } from "../layouts/marketing-layout";
import { WorkspacePlaceholderPage } from "../pages/workspace-placeholder-page";
import { useAuth } from "../contexts/auth-context";

const SettingsPage = lazy(() => import("../pages/settings-page").then((module) => ({ default: module.SettingsPage })));
const DataManagementPage = lazy(() => import("../pages/data-management-page").then((module) => ({ default: module.DataManagementPage })));

const MarketingHomePage = lazy(() => import("../pages/marketing/marketing-home-page").then((module) => ({ default: module.MarketingHomePage })));
const MarketingSolutionsPage = lazy(() => import("../pages/marketing/marketing-solutions-page").then((module) => ({ default: module.MarketingSolutionsPage })));
const MarketingTrustPage = lazy(() => import("../pages/marketing/marketing-trust-page").then((module) => ({ default: module.MarketingTrustPage })));
const MarketingBlogsPage = lazy(() => import("../pages/marketing/marketing-blogs-page").then((module) => ({ default: module.MarketingBlogsPage })));

const ExecutiveOverviewPage = lazy(() => import("../pages/executive-overview-page").then((module) => ({ default: module.ExecutiveOverviewPage })));
const TeamExplorerPage = lazy(() => import("../pages/team-explorer-page").then((module) => ({ default: module.TeamExplorerPage })));
const ApplicationDashboardPage = lazy(() => import("../pages/application-dashboard-page").then((module) => ({ default: module.ApplicationDashboardPage })));
const ResourceExplorerPage = lazy(() => import("../pages/resource-explorer-page").then((module) => ({ default: module.ResourceExplorerPage })));
const OptimizationCenterPage = lazy(() => import("../pages/optimization-center-page").then((module) => ({ default: module.OptimizationCenterPage })));
const ForecastPage = lazy(() => import("../pages/forecast-page").then((module) => ({ default: module.ForecastPage })));
const AnomalyPage = lazy(() => import("../pages/anomaly-page").then((module) => ({ default: module.AnomalyPage })));
const RecommendationsPage = lazy(() => import("../pages/recommendations-page").then((module) => ({ default: module.RecommendationsPage })));
const ApiKeyHealthPage = lazy(() => import("../pages/api-key-health-page").then((module) => ({ default: module.ApiKeyHealthPage })));
const UploadDataPage = lazy(() => import("../pages/upload-data-page").then((module) => ({ default: module.UploadDataPage })));
const SupportPage = lazy(() => import("../pages/support-page").then((module) => ({ default: module.SupportPage })));

function LazyPage({ page }: { page: ReactNode }) {
  return <Suspense fallback={<div className="grid min-h-[50vh] place-items-center text-sm text-slate-500">Loading workspace…</div>}>{page}</Suspense>;
}

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
}

/** Defines route structure independently from feature implementation. */
export const router = createBrowserRouter([
  {
    element: <MarketingLayout />,
    children: [
      { path: "/", element: <LazyPage page={<MarketingHomePage />} /> },
      { path: "/solutions", element: <LazyPage page={<MarketingSolutionsPage />} /> },
      { path: "/why-trust-us", element: <LazyPage page={<MarketingTrustPage />} /> },
      { path: "/blogs", element: <LazyPage page={<MarketingBlogsPage />} /> },
    ],
  },
  {
    element: <ProtectedRoute><AppLayout /></ProtectedRoute>,
    children: [
      { path: "/overview", element: <LazyPage page={<ExecutiveOverviewPage />} /> },
      { path: "/teams/:teamId", element: <LazyPage page={<TeamExplorerPage />} /> },
      { path: "/teams", element: <LazyPage page={<TeamExplorerPage />} /> },
      { path: "/applications/:applicationId", element: <LazyPage page={<ApplicationDashboardPage />} /> },
      { path: "/resources/:resourceId", element: <LazyPage page={<ResourceExplorerPage />} /> },
      { path: "/optimization", element: <LazyPage page={<OptimizationCenterPage />} /> },
      { path: "/forecasts", element: <LazyPage page={<ForecastPage />} /> },
      { path: "/anomalies", element: <LazyPage page={<AnomalyPage />} /> },
      { path: "/recommendations", element: <LazyPage page={<RecommendationsPage />} /> },
      { path: "/api-key-health", element: <LazyPage page={<ApiKeyHealthPage />} /> },
      { path: "/upload", element: <LazyPage page={<UploadDataPage />} /> },
      { path: "/support", element: <LazyPage page={<SupportPage />} /> },
      { path: "/settings", element: <LazyPage page={<SettingsPage />} /> },
      { path: "/data-management", element: <LazyPage page={<DataManagementPage />} /> },
      { path: "*", element: <WorkspacePlaceholderPage /> },
    ],
  },
]);
