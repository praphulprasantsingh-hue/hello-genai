import { describe, expect, it, vi } from "vitest";
import { JiraApiError, JiraRestClient, mapWithConcurrency } from "../../src/jira/jira-client";
import { buildScopedJql } from "../../src/jira/jql";
import { partialJiraSearchResponseFixture } from "../fixtures/jira";

function clientWith(fetcher: typeof fetch): JiraRestClient {
  return new JiraRestClient(
    "https://jira.example.invalid",
    { email: "fixture-user", apiToken: "fixture-only-value" },
    30_000,
    fetcher,
  );
}

describe("Jira REST client skeleton", () => {
  it("keeps configured projects, issue types, and custom JQL in the same validated retrieval scope", () => {
    expect(buildScopedJql({ jiraScope: { projectKeys: ["SAP", "OPS"], boardIds: [], issueTypes: ["Task", "Bug"], customJql: "labels = delivery" } })).toBe('(project = "SAP" OR project = "OPS") AND (issuetype = "Task" OR issuetype = "Bug") AND (labels = delivery)');
  });
  it("sends Jira API v3 requests with auth and request IDs", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ issues: [] }), { status: 200 }),
    );
    const client = clientWith(fetcher);

    const result = await client.searchIssues<{ issues: unknown[] }>(
      "project = SAP",
      ["summary"],
      "request-123",
    );

    expect(result).toMatchObject({ data: { issues: [] }, statusCode: 200, requestId: "request-123" });
    expect(fetcher.mock.calls[0][0]).toBe("https://jira.example.invalid/rest/api/3/search/jql");
    const init = fetcher.mock.calls[0][1] as RequestInit;
    const headers = new Headers(init.headers);
    expect(headers.get("authorization")).toMatch(/^Basic /);
    expect(headers.get("x-request-id")).toBe("request-123");
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("maps authentication errors without returning credentials", async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response("{}", { status: 401 }));
    const client = clientWith(fetcher);

    await expect(client.requestJson("/rest/api/3/myself", {}, "request-auth"))
      .rejects.toMatchObject({
        name: "JiraApiError",
        kind: "authentication",
        statusCode: 401,
        retryable: false,
        requestId: "request-auth",
      });
    try {
      await client.requestJson("/rest/api/3/myself", {}, "request-auth");
    } catch (error) {
      expect((error as JiraApiError).message).not.toContain("fixture-only-value");
      expect((error as JiraApiError).message).not.toContain("fixture-user");
    }
  });

  it.each([
    [429, "rate-limit", true],
    [503, "http", true],
    [400, "http", false],
  ] as const)("classifies HTTP %s retry behavior", async (status, kind, retryable) => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(new Response("{}", { status }));
    const client = clientWith(fetcher);

    await expect(client.requestJson("/rest/api/3/myself", {}, "request-http"))
      .rejects.toMatchObject({ kind, statusCode: status, retryable });
  });

  it("classifies timeout, network, and invalid JSON failures safely", async () => {
    const timeoutClient = clientWith(vi.fn<typeof fetch>().mockRejectedValue(
      new DOMException("timed out", "TimeoutError"),
    ));
    await expect(timeoutClient.requestJson("/rest/api/3/myself", {}, "request-timeout"))
      .rejects.toMatchObject({ kind: "timeout", retryable: true, statusCode: null });

    const networkClient = clientWith(vi.fn<typeof fetch>().mockRejectedValue(new TypeError("network")));
    await expect(networkClient.requestJson("/rest/api/3/myself", {}, "request-network"))
      .rejects.toMatchObject({ kind: "network", retryable: true });

    const invalidJsonClient = clientWith(vi.fn<typeof fetch>().mockResolvedValue(
      new Response("not-json", { status: 200 }),
    ));
    await expect(invalidJsonClient.requestJson("/rest/api/3/myself", {}, "request-json"))
      .rejects.toMatchObject({ kind: "invalid-json", retryable: false, statusCode: 200 });
  });

  it("follows Jira next-page tokens and returns deterministic key order", async () => {
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ issues: [{ key: "SAP-12" }], nextPageToken: "page-2", isLast: false }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ issues: [{ key: "SAP-2" }], isLast: true }), { status: 200 }));
    const result = await clientWith(fetcher).searchAllIssues<{ key: string }>("project = SAP", ["key"], "page-request");
    expect(result.issues.map((issue) => issue.key)).toEqual(["SAP-2", "SAP-12"]);
    const secondRequest = JSON.parse(String((fetcher.mock.calls[1][1] as RequestInit).body)) as { nextPageToken: string };
    expect(secondRequest.nextPageToken).toBe("page-2");
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("returns a marked partial issue set when a later page fails", async () => {
    const fetcher = vi.fn<typeof fetch>();
    for (const response of partialJiraSearchResponseFixture) fetcher.mockResolvedValueOnce(new Response(JSON.stringify(response.body), { status: response.status }));
    const result = await clientWith(fetcher).searchAllIssues<{ key: string }>("project = SAP", ["key"], "partial-request");
    expect(result.partial).toBe(true);
    expect(result.issues.map((issue) => issue.key)).toEqual(["SAP-201"]);
    expect(result.warnings).toHaveLength(1);
  });

  it("bounds asynchronous Jira work concurrency while preserving input order", async () => {
    let active = 0; let maximum = 0;
    const values = await mapWithConcurrency([4, 3, 2, 1], 2, async (item) => {
      active += 1; maximum = Math.max(maximum, active);
      await new Promise((resolve) => setTimeout(resolve, 2));
      active -= 1; return item * 2;
    });
    expect(maximum).toBe(2);
    expect(values).toEqual([8, 6, 4, 2]);
  });
});
