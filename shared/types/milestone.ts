export type MilestoneRag = "Red" | "Amber" | "Green" | "Not enough data";

export interface Milestone {
  id: string;
  sourceType: "jira-epic";
  sourceIdentifier: string;
  name: string;
  targetDate: string | null;
  status: string | null;
  progress: string | null;
  ragStatus: MilestoneRag;
  sourceUrl: string | null;
  completionPercentage: number | null;
  retrievedAt: string;
}

export interface ReportMilestone {
  reportId: string;
  milestone: Milestone;
  section: "milestones";
  inclusionReason: string;
  sortPosition: number;
  sourceStatus: "complete" | "partial" | "unavailable" | "no-data";
}
