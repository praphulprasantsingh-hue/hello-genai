import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "../api/client";
export interface WeeklySchedule { enabled: boolean; dayOfWeek: number; localTime: string; timeZone: string; nextRunAt: string | null; lastRunAt: string | null; missedRuns: string[] }
export function useSchedule() { return useQuery({ queryKey: ["schedule"], queryFn: () => apiRequest<WeeklySchedule>("/schedule") }); }
export function useSaveSchedule() { const qc = useQueryClient(); return useMutation({ mutationFn: (schedule: Pick<WeeklySchedule, "enabled" | "dayOfWeek" | "localTime" | "timeZone">) => apiRequest<WeeklySchedule>("/schedule", { method: "PUT", body: JSON.stringify(schedule) }), onSuccess: () => qc.invalidateQueries({ queryKey: ["schedule"] }) }); }
