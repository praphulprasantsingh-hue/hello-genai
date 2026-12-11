export type SprintState = "future" | "active" | "closed" | "unknown";

export interface Sprint {
  id: string;
  jiraSprintId: number;
  name: string;
  startDate: string | null;
  endDate: string | null;
  state: SprintState;
  boardId: number;
  sourceUrl: string | null;
  retrievedAt: string;
}
