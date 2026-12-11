import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ReportConfiguration } from "@weekly-jira-report/shared";
import { apiRequest } from "../api/client";

export const configurationKey = ["configuration"] as const;
export interface ConfigurationEnvelope { configuration: ReportConfiguration | null; validationStatus: string; version?: number; id?: string }
export function useConfiguration() {
  return useQuery({ queryKey: configurationKey, queryFn: () => apiRequest<ConfigurationEnvelope>("/configuration") });
}
export function useSaveConfiguration() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: (input: { configuration: Partial<ReportConfiguration>; expectedVersion?: number }) => apiRequest<ConfigurationEnvelope>("/configuration", { method: "PUT", body: JSON.stringify(input) }), onSuccess: () => queryClient.invalidateQueries({ queryKey: configurationKey }) });
}
