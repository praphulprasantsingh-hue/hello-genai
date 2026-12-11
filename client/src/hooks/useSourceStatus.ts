import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "../api/client";
export interface SourceStatus { source: string; status: "available" | "unavailable" | "not_configured"; checkedAt?: string; requestId?: string; message?: string }
export function useSourceStatus() { return useQuery({ queryKey: ["source-status"], queryFn: () => apiRequest<SourceStatus[]>("/sources/status"), staleTime: 30_000 }); }
