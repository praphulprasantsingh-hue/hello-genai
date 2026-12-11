import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import AppLayout from "../../src/components/AppLayout";
import Dashboard from "../../src/pages/Dashboard";
import Configuration from "../../src/pages/Configuration";
import ReportGeneration from "../../src/pages/ReportGeneration";
import ReportReview from "../../src/pages/ReportReview";
import DataQuality from "../../src/pages/DataQuality";
import ReportHistory from "../../src/pages/ReportHistory";

describe("weekly report workflow", () => {
  it("configures Jira scope, creates a draft, marks it reviewed, and exports Markdown", async () => {
    const user = userEvent.setup();
    let configuration: Record<string, unknown> | null = null;
    let reviewState = "Draft";
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(String(input), "http://localhost"); const method = init?.method ?? "GET";
      const json = (value: unknown) => new Response(JSON.stringify({ data: value, warnings: [], requestId: "flow-request" }), { status: 200, headers: { "Content-Type": "application/json" } });
      if (url.pathname.endsWith("/configuration") && method === "GET") return json({ configuration, version: configuration ? 1 : undefined, validationStatus: configuration ? "not-validated" : "not-configured" });
      if (url.pathname.endsWith("/configuration") && method === "PUT") { configuration = (JSON.parse(String(init?.body)) as { configuration: Record<string, unknown> }).configuration; return json({ configuration, version: 1, id: "config-1" }); }
      if (url.pathname.endsWith("/schedule")) return json({ enabled: false, dayOfWeek: 1, localTime: "09:00", timeZone: "UTC", nextRunAt: null, lastRunAt: null, missedRuns: [] });
      if (url.pathname.endsWith("/sources/status")) return json([{ source: "Jira", status: "available" }]);
      if (url.pathname.endsWith("/reports") && method === "GET") return json({ items: [], pagination: { page: 1, pageSize: 5, totalItems: 0, totalPages: 0 } });
      if (url.pathname.endsWith("/reports/generations") && method === "POST") return json({ generation: { id: "generation-1", state: "Queued", progress: 0 }, reportId: null, reused: false });
      if (url.pathname.endsWith("/reports/generations/generation-1")) return json({ generation: { id: "generation-1", state: "Completed", progress: 100, reportId: "report-1", errorCode: null }, sourceAvailability: [] });
      if (url.pathname.endsWith("/reports/report-1") && method === "GET") return json({ id: "report-1", periodStart: "2030-12-01", periodEnd: "2030-12-08", reviewState, reviewNotes: null, reviewerLabel: null, markdown: "# Weekly Jira Status Report\n\nDraft content.", metadata: {} });
      if (url.pathname.endsWith("/reports/report-1/review")) { reviewState = (JSON.parse(String(init?.body)) as { status: string }).status; return json({ reviewState }); }
      if (url.pathname.endsWith("/reports/report-1/export")) return json({ filename: "jira-weekly-2030-12-01-to-2030-12-08.md", markdown: "# Reviewed report", contentType: "text/markdown; charset=utf-8" });
      return json({});
    });
    vi.stubGlobal("fetch", fetchMock);
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={queryClient}><MemoryRouter initialEntries={["/"]}><Routes><Route element={<AppLayout />}><Route index element={<Dashboard />} /><Route path="configuration" element={<Configuration />} /><Route path="reports/new" element={<ReportGeneration />} /><Route path="reports/:reportId" element={<ReportReview />} /></Route></Routes></MemoryRouter></QueryClientProvider>);

    await user.click(await screen.findByRole("link", { name: "Configure Jira scope" }));
    await user.type(await screen.findByLabelText(/Jira base URL/), "https://jira.example.invalid");
    await user.type(screen.getByLabelText(/Project keys/), "SAP");
    await user.type(screen.getByLabelText(/Team name/), "Delivery");
    await user.click(screen.getByRole("button", { name: "Save configuration" }));
    await waitFor(() => expect(configuration).not.toBeNull());

    await user.click(screen.getByRole("link", { name: "Generate report" }));
    await user.click(await screen.findByRole("button", { name: "Generate draft" }));
    await user.click(await screen.findByRole("button", { name: "Review draft" }));
    expect(await screen.findByText(/Draft content/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Mark reviewed" }));
    expect(await screen.findByText("Report marked Reviewed.")).toBeInTheDocument();
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: vi.fn(() => "blob:fixture") });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: vi.fn() });
    await user.click(screen.getByRole("button", { name: "Export Markdown" }));
    expect(await screen.findByText("Markdown exported locally.")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining("/reports/report-1/export"), expect.any(Object));
  });
});

describe("supporting report workflow", () => {
  it("reviews data-quality exceptions, saves a local schedule, and opens report history", async () => {
    const user = userEvent.setup();
    const calls: Array<{ path: string; method: string; body?: string }> = [];
    const savedConfiguration = { id: "config-1", name: "Weekly", jiraBaseUrl: "https://jira.example.invalid", jiraScope: { projectKeys: ["SAP"], boardIds: [], issueTypes: ["Task"], customJql: null }, reportingPeriod: { mode: "previous-seven-days" }, timeZone: "UTC", teamRules: { teamName: "Delivery", members: [] }, sapFieldMappings: { moduleOrWorkstream: { fieldId: "customfield_10001", expectedType: "string" }, implementationOrTestingPhase: { fieldId: "customfield_10002", expectedType: "string" }, transportOrRequestId: { fieldId: "customfield_10003", expectedType: "string" }, environment: { fieldId: "customfield_10004", expectedType: "string" } }, ragThresholds: { criticalPriorities: ["Highest"], highPriorities: ["High"], dueSoonDays: 3, agingDays: 14 }, outputDirectory: "work/reports/generated", version: 1, active: true, createdAt: "2030-12-01T00:00:00Z", updatedAt: "2030-12-01T00:00:00Z" };
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(String(input), "http://localhost"); const method = init?.method ?? "GET"; calls.push({ path: url.pathname + url.search, method, body: init?.body?.toString() });
      const json = (value: unknown) => new Response(JSON.stringify({ data: value, warnings: [], requestId: "support-flow" }), { status: 200, headers: { "Content-Type": "application/json" } });
      if (url.pathname.endsWith("/configuration")) return json({ configuration: savedConfiguration, version: 1, validationStatus: "valid" });
      if (url.pathname.endsWith("/schedule") && method === "GET") return json({ enabled: false, dayOfWeek: 1, localTime: "09:00", timeZone: "UTC", nextRunAt: null, lastRunAt: null, missedRuns: [] });
      if (url.pathname.endsWith("/schedule") && method === "PUT") return json(JSON.parse(String(init?.body)));
      if (url.pathname.endsWith("/exceptions")) return json({ items: [{ id: "exception-1", reportId: "report-1", type: "missing-field", affectedSection: "Work in Progress", sourceType: "jira-issue", sourceIdentifier: "SAP-1", fieldName: "priority", message: "Priority is missing.", severity: "warning", resolutionStatus: "open", detectedAt: "2030-12-08T12:00:00Z", resolvedAt: null }], pagination: { page: 1, pageSize: 25, totalItems: 1, totalPages: 1 } });
      if (url.pathname.endsWith("/reports")) return json({ items: [{ id: "report-1", periodStart: "2030-12-01T00:00:00Z", periodEnd: "2030-12-08T00:00:00Z", generatedAt: "2030-12-08T12:00:00Z", status: "Draft", ragStatus: "Not enough data", warningStatus: "warnings", configurationVersion: 1 }], pagination: { page: 1, pageSize: 10, totalItems: 1, totalPages: 1 } });
      if (url.pathname.endsWith("/sources/status")) return json([]);
      return json({});
    });
    vi.stubGlobal("fetch", fetchMock);
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(<QueryClientProvider client={queryClient}><MemoryRouter initialEntries={["/"]}><Routes><Route element={<AppLayout />}><Route index element={<Dashboard />} /><Route path="configuration" element={<Configuration />} /><Route path="data-quality" element={<DataQuality />} /><Route path="history" element={<ReportHistory />} /></Route></Routes></MemoryRouter></QueryClientProvider>);
    await user.click(await screen.findByRole("link", { name: "Data quality" }));
    expect(await screen.findByText("SAP-1 (opens Jira)")).toHaveAttribute("href", "https://jira.example.invalid/browse/SAP-1");
    await user.selectOptions(screen.getByLabelText("Severity"), "warning");
    await waitFor(() => expect(calls.some((call) => call.path.includes("severity=warning"))).toBe(true));
    await user.click(screen.getByRole("link", { name: "Configuration" }));
    await screen.findByRole("heading", { name: "Weekly schedule" });
    await user.click(screen.getByLabelText("Enable automatic local draft generation"));
    await user.click(screen.getByRole("button", { name: "Save schedule" }));
    await waitFor(() => expect(calls.some((call) => call.path === "/api/schedule" && call.method === "PUT" && JSON.parse(call.body ?? "{}").enabled)).toBe(true));
    await user.click(screen.getByRole("link", { name: "Report history" }));
    expect(await screen.findByRole("link", { name: /2030-12-01/ })).toHaveAttribute("href", "/reports/report-1");
  });
});
