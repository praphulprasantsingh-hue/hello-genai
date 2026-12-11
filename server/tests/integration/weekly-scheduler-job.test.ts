import { beforeEach, describe, expect, it, vi } from "vitest";

const schedulerMocks = vi.hoisted(() => ({
  claimDue: vi.fn(),
  create: vi.fn(),
  query: vi.fn(),
}));

vi.mock("../../src/models/database", () => ({ query: schedulerMocks.query }));
vi.mock("../../src/scheduler/schedule-service", () => ({ ScheduleService: class { claimDue = schedulerMocks.claimDue; } }));
vi.mock("../../src/services/report-generation-service", () => ({ ReportGenerationService: class { create = schedulerMocks.create; } }));

import { runWeeklyReportJob } from "../../src/scheduler/weeklyReportJob";

describe("weekly scheduler job retry behavior", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    schedulerMocks.claimDue.mockResolvedValue({ scheduledAt: new Date("2030-12-08T09:00:00.000Z"), schedule: { enabled: true, dayOfWeek: 0, localTime: "09:00", timeZone: "UTC", nextRunAt: "2030-12-15T09:00:00.000Z", lastRunAt: null, missedRuns: [] } });
    schedulerMocks.query.mockImplementation(async (_sql: string, values: unknown[] = []) => {
      if (!values.length) return { rows: [{ settings: { timeZone: "UTC" } }] };
      return { rows: [{ state: values[0] === "generation-first" ? "Failed" : "Completed" }] };
    });
    schedulerMocks.create.mockResolvedValueOnce({ generation: { id: "generation-first" } }).mockResolvedValueOnce({ generation: { id: "generation-retry" } });
  });

  it("retries one failed scheduled run exactly once with the same report period", async () => {
    await expect(runWeeklyReportJob()).resolves.toBe(true);
    expect(schedulerMocks.create).toHaveBeenCalledTimes(2);
    const first = schedulerMocks.create.mock.calls[0][0];
    const retry = schedulerMocks.create.mock.calls[1][0];
    expect(first).toMatchObject({ periodStart: "2030-12-01", periodEnd: "2030-12-08", idempotencyKey: "weekly:2030-12-08T09:00:00.000Z" });
    expect(retry).toMatchObject({ periodStart: first.periodStart, periodEnd: first.periodEnd, idempotencyKey: `${first.idempotencyKey}:retry-1` });
  });
});
