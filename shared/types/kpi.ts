export type KpiAvailability = "available" | "partial" | "unavailable";

export type KpiType =
  | "completed"
  | "inProgress"
  | "blocked"
  | "carryOver"
  | "velocity"
  | "agingRisk"
  | "dueDateRisk";

export interface KpiValue {
  id: string;
  reportId: string;
  type: KpiType;
  value: number | null;
  availability: KpiAvailability;
  sourcePeriodStart: string | null;
  sourcePeriodEnd: string | null;
  sprintId: string | null;
  sourceContext: string;
  calculatedAt: string;
  calculationRuleVersion: string;
}

export interface KpiSummary {
  completed: KpiValue;
  inProgress: KpiValue;
  blocked: KpiValue;
  carryOver: KpiValue;
  velocity: KpiValue;
  agingRisk: KpiValue;
  dueDateRisk: KpiValue;
}
