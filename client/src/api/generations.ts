import type { GenerationStatusResponse, ApiSuccess } from "@weekly-jira-report/shared";
import { apiRequest } from "./client";

export function getGeneration(id: string): Promise<ApiSuccess<GenerationStatusResponse>> {
  return apiRequest<GenerationStatusResponse>(`/reports/generations/${encodeURIComponent(id)}`);
}

export function cancelGeneration(id: string): Promise<ApiSuccess<GenerationStatusResponse>> {
  return apiRequest<GenerationStatusResponse>(`/reports/generations/${encodeURIComponent(id)}/cancel`, { method: "POST" });
}
