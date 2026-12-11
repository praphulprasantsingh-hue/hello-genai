export type JiraFieldType = "string" | "number" | "date" | "user" | "option" | "labels" | "sprint";

export interface JiraFieldMapping {
  fieldId: string;
  expectedType: JiraFieldType;
}

export interface SapFieldMappings {
  moduleOrWorkstream: JiraFieldMapping;
  implementationOrTestingPhase: JiraFieldMapping;
  transportOrRequestId: JiraFieldMapping;
  environment: JiraFieldMapping;
}

export interface TeamMemberRule {
  displayName: string;
  includeInWorkload: boolean;
}

export interface TeamRules {
  teamName: string;
  members: TeamMemberRule[];
}

export interface ReportingPeriodRule {
  mode: "previous-seven-days" | "custom";
  start?: string;
  end?: string;
}

export interface RagThresholds {
  criticalPriorities: string[];
  highPriorities: string[];
  dueSoonDays: number;
  agingDays: number;
}

export interface JiraScope {
  projectKeys: string[];
  boardIds: number[];
  issueTypes: string[];
  customJql: string | null;
}

export interface ReportConfiguration {
  id: string;
  name: string;
  jiraBaseUrl: string;
  jiraScope: JiraScope;
  reportingPeriod: ReportingPeriodRule;
  timeZone: string;
  teamRules: TeamRules;
  sapFieldMappings: SapFieldMappings;
  ragThresholds: RagThresholds;
  outputDirectory: string;
  version: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ConfigurationRevision {
  id: string;
  configurationId: string;
  version: number;
  snapshot: Omit<ReportConfiguration, "createdAt" | "updatedAt">;
  changedBy: string | null;
  changeReason: string | null;
  createdAt: string;
}

export interface ConfigurationValidationResult {
  valid: boolean;
  errors: Array<{ field: string; code: string; message: string }>;
  jiraConnectivity: "connected" | "authentication-failed" | "unavailable" | "not-checked";
  jql: "valid" | "invalid" | "not-checked";
  warnings: string[];
}
