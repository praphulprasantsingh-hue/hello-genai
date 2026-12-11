import { randomUUID } from "node:crypto";
import type { Milestone, NormalizedIssue, Sprint, SectionAvailability } from "@weekly-jira-report/shared";
import { withTransaction } from "./database";

export class JiraNormalizationRepository {
  async saveReportInputs(input: { reportId: string; issues: NormalizedIssue[]; sprints: Sprint[]; milestones: Milestone[]; metrics: Record<string, { value: number | null; availability: "available" | "partial" | "unavailable"; sourcePeriodStart: string | null; sourcePeriodEnd: string | null; sourceContext: string }>; period: { start: string; end: string }; requestId: string; sourceUrl: string; responseStatus: number; startedAt: Date; endedAt: Date; partial: boolean; availability: SectionAvailability[] }): Promise<void> {
    await withTransaction(async (client) => {
      const issueIds = new Map<string, string>();
      for (const issue of input.issues) {
        const id = randomUUID();
        const saved = await client.query<{ id: string }>(`INSERT INTO jira_issues (id,jira_key,source_url,normalized,source_retrieved_at) VALUES ($1,$2,$3,$4,$5) ON CONFLICT (jira_key) DO UPDATE SET source_url=EXCLUDED.source_url,normalized=EXCLUDED.normalized,source_retrieved_at=EXCLUDED.source_retrieved_at RETURNING id`, [id,issue.key,issue.url,issue,issue.sourceRetrievedAt]);
        issueIds.set(issue.key, saved.rows[0].id);
      }
      for (const sprint of input.sprints) await client.query(`INSERT INTO jira_sprints (jira_sprint_id,board_id,sprint,retrieved_at) VALUES ($1,$2,$3,$4) ON CONFLICT (jira_sprint_id) DO UPDATE SET sprint=EXCLUDED.sprint,retrieved_at=EXCLUDED.retrieved_at`, [sprint.jiraSprintId,sprint.boardId,sprint,sprint.retrievedAt]);
      for (const milestone of input.milestones) {
        await client.query(`INSERT INTO jira_milestones (id,source_identifier,milestone,retrieved_at) VALUES ($1,$2,$3,$4) ON CONFLICT (source_identifier) DO UPDATE SET milestone=EXCLUDED.milestone,retrieved_at=EXCLUDED.retrieved_at`, [milestone.id,milestone.sourceIdentifier,milestone,milestone.retrievedAt]);
        const availability = input.availability.find((item) => item.section === "milestones")?.status ?? "complete";
        await client.query(`INSERT INTO report_milestones (report_id,milestone_id,section,sort_position,source_status) VALUES ($1,$2,'milestones',$3,$4) ON CONFLICT DO NOTHING`, [input.reportId,milestone.id,input.milestones.indexOf(milestone),availability]);
      }
      for (const [type, metric] of Object.entries(input.metrics)) await client.query(`INSERT INTO report_kpis (id,report_id,kpi_type,value,availability,source_period,sprint_id,calculation_rule_version,calculated_at) VALUES ($1,$2,$3,$4,$5,$6,NULL,$7,$8)`, [randomUUID(),input.reportId,type,metric.value,metric.availability,{ start: metric.sourcePeriodStart ?? input.period.start, end: metric.sourcePeriodEnd ?? input.period.end, context: metric.sourceContext },"v1",input.startedAt]);
      for (const issue of input.issues) {
        const id = issueIds.get(issue.key)!;
        for (const section of sectionNames(issue)) await client.query(`INSERT INTO report_issues (report_id,issue_id,section,inclusion_reason,sort_position,source_status) VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING`, [input.reportId,id,section,"normalized Jira source issue",0,input.partial ? "partial" : "complete"]);
      }
      await client.query(`INSERT INTO source_snapshots (id,report_id,source_type,source_url,request_id,response_status,retrieval_started_at,retrieval_ended_at,partial,record_count,normalized_snapshot,warning_summary) VALUES ($1,$2,'jira-search',$3,$4,$5,$6,$7,$8,$9,$10,$11)`, [randomUUID(),input.reportId,input.sourceUrl,input.requestId,input.responseStatus,input.startedAt,input.endedAt,input.partial,input.issues.length,{ issues: input.issues, sprints: input.sprints, milestones: input.milestones, availability: input.availability },input.partial ? "Partial Jira issue results" : null]);
    });
  }
}

function sectionNames(issue: NormalizedIssue): string[] {
  const sections: string[] = [];
  if (issue.statusCategory === "Done") sections.push("completed");
  if (issue.statusCategory === "In Progress") sections.push("inProgress");
  if (issue.sprintName || issue.dueDate) sections.push("planned");
  if (issue.issueType?.toLowerCase() === "impediment" || issue.blocked) sections.push("risks", "blockers");
  return sections.length ? sections : ["source"];
}
