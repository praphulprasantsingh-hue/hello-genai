import { describe, expect, it } from "vitest";
import { JiraRestClient } from "../../src/jira/jira-client";

const enabled = process.env.JIRA_SMOKE_NON_PRODUCTION === "true"
  && Boolean(process.env.JIRA_BASE_URL && process.env.JIRA_EMAIL && process.env.JIRA_API_TOKEN && process.env.JIRA_SMOKE_PROJECT_KEY);

describe("environment-gated non-production Jira smoke test", () => {
  it.skipIf(!enabled)("authenticates and executes a one-issue project search on Jira REST v2", async () => {
    const baseUrl = process.env.JIRA_BASE_URL!;
    const client = new JiraRestClient(baseUrl, { email: process.env.JIRA_EMAIL!, apiToken: process.env.JIRA_API_TOKEN! }, 15_000);
    const identity = await client.requestJson<{ displayName?: string }>("/rest/api/2/myself", {}, "live-jira-smoke");
    const project = process.env.JIRA_SMOKE_PROJECT_KEY!.replace(/[^A-Z0-9_]/g, "");
    if (!project) throw new Error("JIRA_SMOKE_PROJECT_KEY must be a non-production project key.");
    const search = await client.requestJson<{ issues: Array<{ key: string }> }>("/rest/api/2/search", { method: "POST", body: { jql: `project = "${project}" ORDER BY key ASC`, fields: ["key"], maxResults: 1 } }, "live-jira-smoke-search");
    expect(identity.statusCode).toBe(200);
    expect(search.data.issues.length).toBeLessThanOrEqual(1);
  });
});
