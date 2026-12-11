import { query, withTransaction } from "../models/database";

export interface WeeklySchedule { enabled: boolean; dayOfWeek: number; localTime: string; timeZone: string; nextRunAt: string | null; lastRunAt: string | null; missedRuns: string[] }
interface ScheduleRow { enabled: boolean; day_of_week: number; local_time: string; time_zone: string; next_run_at: Date | null; last_run_at: Date | null; missed_runs: string[] }
const id = "00000000-0000-4000-8000-000000000001";
const readMissedRuns = (value: unknown): string[] => Array.isArray(value) ? value.map(String) : typeof value === "string" ? JSON.parse(value) as string[] : [];
const map = (row: ScheduleRow): WeeklySchedule => ({ enabled: row.enabled, dayOfWeek: row.day_of_week, localTime: row.local_time.slice(0, 5), timeZone: row.time_zone, nextRunAt: row.next_run_at?.toISOString() ?? null, lastRunAt: row.last_run_at?.toISOString() ?? null, missedRuns: readMissedRuns(row.missed_runs) });

export class ScheduleService {
  async get(): Promise<WeeklySchedule> { const result = await query<ScheduleRow>("SELECT enabled,day_of_week,local_time,time_zone,next_run_at,last_run_at,missed_runs FROM weekly_schedules WHERE id=$1", [id]); if (!result.rows[0]) throw new Error("Schedule state is missing."); return map(result.rows[0]); }
  async update(input: Pick<WeeklySchedule, "enabled" | "dayOfWeek" | "localTime" | "timeZone">): Promise<WeeklySchedule> {
    if (!Number.isInteger(input.dayOfWeek) || input.dayOfWeek < 0 || input.dayOfWeek > 6 || !/^([01]\d|2[0-3]):[0-5]\d$/.test(input.localTime)) throw Object.assign(new Error("Choose a valid weekday and local time."), { status: 422, code: "INVALID_SCHEDULE" });
    try { new Intl.DateTimeFormat("en", { timeZone: input.timeZone }); } catch { throw Object.assign(new Error("Use a valid IANA time zone."), { status: 422, code: "INVALID_SCHEDULE_TIMEZONE" }); }
    const nextRunAt = input.enabled ? nextOccurrence(input.dayOfWeek, input.localTime, input.timeZone, new Date()) : null;
    const result = await query<ScheduleRow>(`UPDATE weekly_schedules SET enabled=$1,day_of_week=$2,local_time=$3,time_zone=$4,next_run_at=$5,updated_at=NOW() WHERE id=$6 RETURNING enabled,day_of_week,local_time,time_zone,next_run_at,last_run_at,missed_runs`, [input.enabled,input.dayOfWeek,input.localTime,input.timeZone,nextRunAt,id]);
    return map(result.rows[0]);
  }
  async claimDue(now = new Date()): Promise<{ scheduledAt: Date; schedule: WeeklySchedule } | null> {
    return withTransaction(async (client) => {
      const selected = await client.query<ScheduleRow>("SELECT enabled,day_of_week,local_time,time_zone,next_run_at,last_run_at,missed_runs FROM weekly_schedules WHERE id=$1 FOR UPDATE SKIP LOCKED", [id]);
      const row = selected.rows[0];
      if (!row?.enabled || !row.next_run_at || row.next_run_at > now) return null;
      const scheduledAt = row.next_run_at;
      const nextRunAt = nextOccurrence(row.day_of_week, row.local_time.slice(0,5), row.time_zone, new Date(Math.max(now.getTime(), scheduledAt.getTime())));
      const missed = readMissedRuns(row.missed_runs);
      if (now.getTime() - scheduledAt.getTime() > 7 * 86_400_000) missed.push(scheduledAt.toISOString());
      const updated = await client.query<ScheduleRow>(`UPDATE weekly_schedules SET last_run_at=$1,next_run_at=$2,missed_runs=$3::jsonb,locked_until=NOW()+INTERVAL '10 minutes',updated_at=NOW() WHERE id=$4 RETURNING enabled,day_of_week,local_time,time_zone,next_run_at,last_run_at,missed_runs`, [scheduledAt,nextRunAt,JSON.stringify(missed.slice(-100)),id]);
      return { scheduledAt, schedule: map(updated.rows[0]) };
    });
  }
}

function nextOccurrence(day: number, time: string, zone: string, after: Date): Date {
  const start = new Date(Math.floor(after.getTime() / 60_000) * 60_000 + 60_000);
  const formatter = new Intl.DateTimeFormat("en-US", { timeZone: zone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  const days: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  for (let minute = 0; minute < 8 * 24 * 60; minute += 1) {
    const candidate = new Date(start.getTime() + minute * 60_000);
    const parts = Object.fromEntries(formatter.formatToParts(candidate).map((part) => [part.type, part.value]));
    if (days[parts.weekday] === day && `${parts.hour}:${parts.minute}` === time) return candidate;
  }
  throw new Error("Unable to compute the next local schedule time.");
}
