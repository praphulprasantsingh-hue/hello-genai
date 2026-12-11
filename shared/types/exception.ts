export type ExceptionType = "missing-field" | "partial-response" | "source-failure" | "invalid-mapping";
export type ExceptionSeverity = "info" | "warning" | "error";
export type ExceptionResolution = "open" | "resolved" | "ignored";

export interface DataQualityException {
  id: string;
  reportId: string;
  type: ExceptionType;
  affectedSection: string;
  sourceType: string;
  sourceIdentifier: string | null;
  fieldName: string | null;
  message: string;
  severity: ExceptionSeverity;
  resolutionStatus: ExceptionResolution;
  detectedAt: string;
  resolvedAt: string | null;
}

export interface SectionAvailability {
  section: string;
  status: "complete" | "partial" | "unavailable" | "no-data";
  warningCodes: string[];
}
