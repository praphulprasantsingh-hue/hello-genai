import { createBrowserRouter } from "react-router-dom";
import AppLayout from "./components/AppLayout";
import RouteError from "./components/RouteError";
import Dashboard from "./pages/Dashboard";
import Configuration from "./pages/Configuration";
import DataQuality from "./pages/DataQuality";
import NotFound from "./pages/NotFound";
import ReportGeneration from "./pages/ReportGeneration";
import ReportHistory from "./pages/ReportHistory";
import ReportReview from "./pages/ReportReview";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: "configuration", element: <Configuration /> },
      { path: "reports/new", element: <ReportGeneration /> },
      { path: "reports/:reportId", element: <ReportReview /> },
      { path: "data-quality", element: <DataQuality /> },
      { path: "history", element: <ReportHistory /> },
      { path: "*", element: <NotFound /> },
    ],
  },
]);
