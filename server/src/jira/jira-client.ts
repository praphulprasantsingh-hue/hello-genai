export type JiraFailureKind =
  | "authentication"
  | "rate-limit"
  | "timeout"
  | "network"
  | "http"
  | "invalid-json";

export interface JiraCredentials {
  email: string;
  apiToken: string;
}

export interface JiraRequestOptions {
  method?: "GET" | "POST";
  body?: unknown;
}

export interface JiraResponse<T> {
  data: T;
  statusCode: number;
  requestId: string;
}

export interface JiraSearchPage<T> { issues: T[]; startAt?: number; maxResults: number; total?: number; nextPageToken?: string; isLast?: boolean }

export class JiraApiError extends Error {
  constructor(
    readonly kind: JiraFailureKind,
    message: string,
    readonly requestId: string,
    readonly statusCode: number | null,
    readonly retryable: boolean,
  ) {
    super(message);
    this.name = "JiraApiError";
  }
}

export class JiraRestClient {
  private readonly baseUrl: string;
  private readonly authorization: string;

  constructor(
    baseUrl: string,
    credentials: JiraCredentials,
    private readonly timeoutMs = 30_000,
    private readonly fetcher: typeof fetch = fetch,
  ) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
    const encodedCredentials = Buffer.from(
      `${credentials.email}:${credentials.apiToken}`,
      "utf8",
    ).toString("base64");
    this.authorization = `Basic ${encodedCredentials}`;
  }

  async requestJson<T>(
    apiPath: string,
    options: JiraRequestOptions,
    requestId: string,
  ): Promise<JiraResponse<T>> {
    if (!apiPath.startsWith("/rest/api/2/") && !apiPath.startsWith("/rest/api/3/") && !apiPath.startsWith("/rest/agile/1.0/")) {
      throw new JiraApiError("http", "The Jira request path is invalid.", requestId, null, false);
    }

    // Jira Data Center instances expose REST API v2. Jira Cloud keeps the v2
    // endpoints available as well, so use them for a common compatible surface.
    const compatiblePath = apiPath
      .replace("/rest/api/3/search/jql", "/rest/api/2/search")
      .replace("/rest/api/3/", "/rest/api/2/");

    let response: Response;
    try {
      response = await this.fetcher(`${this.baseUrl}${compatiblePath}`, {
        method: options.method ?? "GET",
        headers: {
          Accept: "application/json",
          Authorization: this.authorization,
          "X-Request-Id": requestId,
          ...(options.body === undefined ? {} : { "Content-Type": "application/json" }),
        },
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        signal: AbortSignal.timeout(this.timeoutMs),
        redirect: "error",
      });
    } catch (error) {
      if (error instanceof DOMException && (error.name === "TimeoutError" || error.name === "AbortError")) {
        throw new JiraApiError("timeout", "The Jira request timed out.", requestId, null, true);
      }
      throw new JiraApiError("network", "Unable to connect to Jira.", requestId, null, true);
    }

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new JiraApiError(
          "authentication",
          "Jira authentication failed. Check the Jira environment credentials.",
          requestId,
          response.status,
          false,
        );
      }
      if (response.status === 429) {
        throw new JiraApiError("rate-limit", "Jira rate limit was reached.", requestId, 429, true);
      }
      const retryable = response.status === 408 || response.status >= 500;
      throw new JiraApiError(
        "http",
        retryable ? "Jira is temporarily unavailable." : "Jira rejected the request.",
        requestId,
        response.status,
        retryable,
      );
    }

    try {
      const data = await response.json() as T;
      return { data, statusCode: response.status, requestId };
    } catch {
      throw new JiraApiError(
        "invalid-json",
        "Jira returned an invalid JSON response.",
        requestId,
        response.status,
        false,
      );
    }
  }

  async searchIssues<T>(
    jql: string,
    fields: string[],
    requestId: string,
    startAt = 0,
    maxResults = 100,
  ): Promise<JiraResponse<T>> {
    return this.requestJson<T>("/rest/api/2/search", {
      method: "POST",
      body: { jql, fields, startAt, maxResults },
    }, requestId);
  }

  async searchAllIssues<T>(jql: string, fields: string[], requestId: string, pageSize = 100, onPage?: () => Promise<void>): Promise<{ issues: T[]; partial: boolean; warnings: string[]; responseStatus: number }> {
    const issues: T[] = [];
    const warnings: string[] = [];
    let startAt = 0;
    let responseStatus = 200;
    let isLast = false;
    while (!isLast) {
      try {
        // Jira REST v2 supports page sizes up to 1,000. Larger pages avoid
        // hundreds of round trips for large project scopes while staying bounded.
        const boundedPageSize = Math.min(1_000, Math.max(1, pageSize));
        const page = await retryRequest(() => this.requestJson<JiraSearchPage<T>>("/rest/api/2/search", { method: "POST", body: { jql, fields, startAt, maxResults: boundedPageSize } }, requestId));
        const pageIssues = Array.isArray(page.data?.issues) ? page.data.issues : [];
        responseStatus = page.statusCode;
        issues.push(...pageIssues);
        await onPage?.();
        startAt += pageIssues.length;
        isLast = page.data.isLast ?? (page.data.total !== undefined ? startAt >= page.data.total : pageIssues.length < boundedPageSize);
        if (pageIssues.length === 0) break;
      } catch (error) {
        if (issues.length === 0) throw error;
        warnings.push("Jira returned only part of the requested issue set.");
        return { issues: sortJiraResults(issues), partial: true, warnings, responseStatus };
      }
    }
    return { issues: sortJiraResults(issues), partial: false, warnings, responseStatus };
  }

  async getBoardSprints<T>(boardId: number, requestId: string): Promise<T[]> {
    const results: T[] = [];
    let startAt = 0;
    let total = 0;
    do {
      const page = await this.requestJson<{ values: T[]; startAt: number; maxResults: number; total: number; isLast: boolean }>(`/rest/agile/1.0/board/${boardId}/sprint?startAt=${startAt}&maxResults=50`, {}, requestId);
      results.push(...(page.data.values ?? [])); total = page.data.total ?? results.length; startAt += page.data.values?.length ?? 0;
      if (page.data.isLast || !(page.data.values?.length)) break;
    } while (startAt < total);
    return results;
  }
}

export async function retryRequest<T>(operation: () => Promise<T>, attempts = 3, delay: (ms: number) => Promise<void> = (ms) => new Promise((resolve) => setTimeout(resolve, ms))): Promise<T> {
  for (let attempt = 0; ; attempt += 1) {
    try { return await operation(); }
    catch (error) {
      const retryable = error instanceof JiraApiError && error.retryable;
      if (!retryable || attempt + 1 >= attempts) throw error;
      const exponential = Math.min(4_000, 250 * (2 ** attempt));
      await delay(exponential);
    }
  }
}

export function mapWithConcurrency<T, R>(items: readonly T[], limit: number, operation: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const concurrency = Math.max(1, Math.min(Math.floor(limit), items.length || 1));
  const output = new Array<R>(items.length);
  let next = 0;
  return Promise.all(Array.from({ length: concurrency }, async () => {
    while (true) {
      const index = next++;
      if (index >= items.length) return;
      output[index] = await operation(items[index], index);
    }
  })).then(() => output);
}

function sortJiraResults<T>(items: T[]): T[] {
  return items.sort((left, right) => {
    const a = left as { key?: string };
    const b = right as { key?: string };
    return String(a.key ?? "").localeCompare(String(b.key ?? ""), "en", { numeric: true });
  });
}
