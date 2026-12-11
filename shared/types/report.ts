import type { Warning } from "./api";
import type { ConfigurationRevision, ReportConfiguration } from "./configuration";
import type { DataQualityException, SectionAvailability } from "./exception";
import type { KpiSummary, KpiValue } from "./kpi";
import type { Milestone } from "./milestone";
import type { NormalizedIssue, ReportIssue } from "./issue";
import type { Sprint } from "./sprint";

export const reportStatuses = ["Draft", "Needs Correction", "Reviewed"] as const;
export type ReportStatus = (typeof reportStatuses)[number];
export type ReportRag = "Red" | "Amber" | "Green" | "Not enough data";

export interface ReportMetadata {
  reportId: string;
  configurationId: string;
  configurationVersion: number;
  periodStart: string;
  periodEnd: string;
  generatedAt: string;
  teamName: string;
  jiraScope: string[];
  dataSource: string;
  warningStatus: "none" | "warnings" | "partial";
  sourceAvailability: SectionAvailability[];
}

export interface ReportSection<T> {
  status: "complete" | "partial" | "unavailable" | "no-data";
  items: T[];
  warnings: Warning[];
}

export interface SourceSnapshot {
  id: string;
  reportId: string;
  sourceType: string;
  sourceUrl: string;
  requestId: string | null;
  responseStatus: number | null;
  retrievalStartedAt: string;
  retrievalEndedAt: string;
  partial: boolean;
  recordCount: number;
  normalizedData: unknown;
  warningSummary: string[];
}

export interface Report {
  id: string;
  configurationId: string;
  configurationRevisionId: string;
  configurationVersion: number;
  periodStart: string;
  periodEnd: string;
  generatedAt: string;
  status: ReportStatus;
  ragStatus: ReportRag;
  reviewStatus: ReportStatus;
  reviewerLabel: string | null;
  reviewedAt: string | null;
  reviewNotes: string | null;
  markdown: string;
  executiveSummary: string;
  metadata: ReportMetadata;
  warnings: Warning[];
  kpis: KpiSummary;
  completed: ReportSection<ReportIssue>;
  inProgress: ReportSection<ReportIssue>;
  planned: ReportSection<ReportIssue>;
  risks: ReportSection<ReportIssue>;
  blockers: ReportSection<ReportIssue>;
  milestones: ReportSection<Milestone>;
  workload: ReportSection<Array<{ assigneeName: string; issueCount: number }>>;
  exceptions: DataQualityException[];
  sourceSnapshots: SourceSnapshot[];
  createdAt: string;
  updatedAt: string;
}

export interface ReportListItem {
  id: string;
  periodStart: string;
  periodEnd: string;
  generatedAt: string;
  status: ReportStatus;
  ragStatus: ReportRag;
  warningStatus: ReportMetadata["warningStatus"];
  configurationVersion: number;
  sourceAvailability: SectionAvailability[];
}

export interface MarkdownExport {
  markdown: string;
  reportId: string;
  generatedAt: string;
  contentType: "text/markdown; charset=utf-8";
  filename: string;
}

export interface ReportSnapshotInputs {
  configuration: ReportConfiguration;
  revision: ConfigurationRevision;
  issues: NormalizedIssue[];
  sprints: Sprint[];
}

export interface ReportReviewRequest {
  status: "Reviewed" | "Needs Correction";
  notes?: string;
  reviewerLabel?: string;
}
