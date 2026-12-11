export type StatusCategory = "To Do" | "In Progress" | "Done" | "Unknown";

export interface NormalizedIssue {
  id: string;
  key: string;
  url: string | null;
  title: string;
  issueType: string | null;
  status: string | null;
  statusCategory: StatusCategory;
  assigneeName: string | null;
  priority: string | null;
  createdAt: string | null;
  resolvedAt: string | null;
  dueDate: string | null;
  ageDays: number | null;
  labels: string[];
  sprintName: string | null;
  sprintNames?: string[];
  blocked: boolean | null;
  sapModuleOrWorkstream: string | null;
  implementationOrTestingPhase: string | null;
  transportOrRequestId: string | null;
  environment: string | null;
  sourceRetrievedAt: string;
  sourceIssueKey?: string | null;
}

export type ReportSectionName =
  | "completed"
  | "inProgress"
  | "planned"
  | "risks"
  | "blockers"
  | "milestones"
  | "workload";

export interface ReportIssue {
  reportId: string;
  issue: NormalizedIssue;
  section: ReportSectionName;
  inclusionReason: string;
  sortPosition: number;
  sourceStatus: "complete" | "partial" | "unavailable" | "no-data";
}
