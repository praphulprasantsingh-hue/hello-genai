import type { SectionAvailability } from "./exception";

export const generationStates = ["Queued", "Running", "Completed", "Failed", "Cancelled"] as const;
export type GenerationState = (typeof generationStates)[number];

export interface ReportGeneration {
  id: string;
  configurationRevisionId: string;
  state: GenerationState;
  progress: number;
  currentStep: string | null;
  cancelRequested: boolean;
  attempt: number;
  reportId: string | null;
  warnings: string[];
  errorCode: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface GenerateReportRequest {
  configurationVersion?: number;
  periodStart?: string;
  periodEnd?: string;
  idempotencyKey: string;
}

export interface GenerationStatusResponse {
  generation: ReportGeneration;
  sourceAvailability: SectionAvailability[];
}
