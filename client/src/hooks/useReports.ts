import { useQuery } from "@tanstack/react-query";
import type { Report, ReportListItem, PaginatedData } from "@weekly-jira-report/shared";
import { apiRequest } from "../api/client";
export function useReports(page = 1, pageSize = 25, filters: { periodStart?: string; periodEnd?: string; status?: string } = {}) {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) });
  if (filters.periodStart) params.set("periodStart", filters.periodStart);
  if (filters.periodEnd) params.set("periodEnd", filters.periodEnd);
  if (filters.status) params.set("status", filters.status);
  return useQuery({ queryKey: ["reports", page, pageSize, filters], queryFn: () => apiRequest<PaginatedData<ReportListItem>>(`/reports?${params}`) });
}
export function useReport(id: string) {
  return useQuery({ queryKey: ["reports", id], queryFn: () => apiRequest<Report>(`/reports/${encodeURIComponent(id)}`), enabled: Boolean(id) });
}
