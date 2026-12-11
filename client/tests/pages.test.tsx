import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Dashboard from "../src/pages/Dashboard";
import Configuration from "../src/pages/Configuration";
import DataQuality from "../src/pages/DataQuality";
import ReportGeneration from "../src/pages/ReportGeneration";
import ReportHistory from "../src/pages/ReportHistory";
import AppLayout from "../src/components/AppLayout";

function response(data: unknown): Response { return new Response(JSON.stringify({ data, warnings: [], requestId: "fixture-request" }), { status: 200, headers: { "Content-Type": "application/json", "X-Request-Id": "fixture-request" } }); }
function renderPage(path: string, element: React.ReactNode) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={queryClient}><MemoryRouter initialEntries={[path]}><Routes><Route element={<AppLayout />}><Route path="*" element={element} /></Route></Routes></MemoryRouter></QueryClientProvider>);
}
function mockEmptyApi() {
  vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
    const path = String(input);
    if (path.includes("/configuration")) return response({ configuration: null, validationStatus: "not-configured" });
    if (path.includes("/sources/status")) return response([{ source: "Jira", status: "not_configured" }]);
    if (path.includes("/schedule")) return response({ enabled: false, dayOfWeek: 1, localTime: "09:00", timeZone: "UTC", nextRunAt: null, lastRunAt: null, missedRuns: [] });
    if (path.includes("/exceptions")) return response({ items: [], pagination: { page: 1, pageSize: 25, totalItems: 0, totalPages: 0 } });
    if (path.includes("/reports")) return response({ items: [], pagination: { page: 1, pageSize: 25, totalItems: 0, totalPages: 0 } });
    return response({});
  }));
}

describe("API-backed pages", () => {
  it("shows dashboard readiness and recent-report empty state", async () => {
    mockEmptyApi(); renderPage("/", <Dashboard />);
    expect(await screen.findByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
    expect(await screen.findByText("No reports have been generated.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Configure Jira scope" })).toBeInTheDocument();
  });
  it("shows the saved-configuration editor and weekly schedule", async () => {
    mockEmptyApi(); renderPage("/configuration", <Configuration />);
    expect(await screen.findByLabelText(/Jira base URL/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Weekly schedule" })).toBeInTheDocument();
  });
  it("provides empty states for history and data quality", async () => {
    mockEmptyApi(); const { rerender } = renderPage("/history", <ReportHistory />);
    expect(await screen.findByRole("heading", { name: "No reports match these filters" })).toBeInTheDocument();
    rerender(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><MemoryRouter initialEntries={["/data-quality"]}><DataQuality /></MemoryRouter></QueryClientProvider>);
    expect(await screen.findByRole("heading", { name: "No exceptions to show" })).toBeInTheDocument();
  });
  it("guides report generation to configuration when no configuration exists", async () => {
    mockEmptyApi(); renderPage("/reports/new", <ReportGeneration />);
    expect(await screen.findByRole("heading", { name: "Configuration required" })).toBeInTheDocument();
  });
  it("filters and paginates report history and compares selected metadata", async () => {
    const calls: string[] = [];
    const reports = [
      { id: "report-a", periodStart: "2030-12-01T00:00:00.000Z", periodEnd: "2030-12-08T00:00:00.000Z", generatedAt: "2030-12-08T12:00:00.000Z", status: "Reviewed", ragStatus: "Green", warningStatus: "none", configurationVersion: 1 },
      { id: "report-b", periodStart: "2030-11-24T00:00:00.000Z", periodEnd: "2030-12-01T00:00:00.000Z", generatedAt: "2030-12-01T12:00:00.000Z", status: "Draft", ragStatus: "Amber", warningStatus: "partial", configurationVersion: 2 },
    ];
    vi.stubGlobal("fetch", vi.fn(async (input: RequestInfo | URL) => {
      const url = new URL(String(input), "http://localhost"); calls.push(url.pathname + url.search);
      const filtered = url.searchParams.has("status") ? reports.filter((item) => item.status === url.searchParams.get("status")) : reports;
      return response({ items: filtered, pagination: { page: Number(url.searchParams.get("page") ?? 1), pageSize: 1, totalItems: 2, totalPages: 2 } });
    }));
    const user = userEvent.setup(); renderPage("/history", <ReportHistory />);
    await screen.findByLabelText("Compare report 2030-12-01");
    await user.click(screen.getByLabelText("Compare report 2030-12-01"));
    await user.click(screen.getByLabelText("Compare report 2030-11-24"));
    expect(await screen.findByRole("region", { name: "Report comparison" })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Review status"), "Reviewed");
    await waitFor(() => expect(calls.some((call) => call.includes("status=Reviewed"))).toBe(true));
    expect(screen.getByRole("link", { name: "Open, copy or export" })).toHaveAttribute("href", "/reports/report-a");
    await user.click(screen.getByRole("button", { name: "Next page" }));
    await waitFor(() => expect(calls.some((call) => call.includes("page=2"))).toBe(true));
  });
});
