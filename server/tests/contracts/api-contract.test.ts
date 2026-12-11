import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { generationStates, reportStatuses } from "@weekly-jira-report/shared";

vi.mock("../../src/models/database", () => ({ pingDatabase: vi.fn(), query: vi.fn(async (sql: string) => ({ rows: sql.includes("COUNT") ? [{ count: "0" }] : [], rowCount: 0 })), withTransaction: vi.fn(), getPool: vi.fn() }));

import { pingDatabase } from "../../src/models/database";
import { createApp } from "../../src/app";

describe("API response contracts", () => {
  let server: ReturnType<ReturnType<typeof createApp>["listen"]>;
  let baseUrl: string;

  beforeEach(async () => {
    vi.mocked(pingDatabase).mockResolvedValue(undefined);
    server = createApp().listen(0);
    await new Promise<void>((resolve) => server.once("listening", resolve));
    const address = server.address();
    if (!address || typeof address === "string") throw new Error("Test server did not bind a TCP port.");
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterEach(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  });

  it("returns success envelopes with warning and request ID fields", async () => {
    const response = await fetch(`${baseUrl}/api/configuration`);
    const body = await response.json() as {
      data: { configuration: null; validationStatus: string };
      warnings: Array<{ code: string; message: string }>;
      requestId: string;
    };

    expect(response.status).toBe(200);
    expect(body.data.validationStatus).toBe("not-configured");
    expect(body.warnings[0].code).toBe("CONFIGURATION_NOT_INITIALIZED");
    expect(body.requestId).toBe(response.headers.get("x-request-id"));
  });

  it("returns complete pagination metadata for list endpoints", async () => {
    const response = await fetch(`${baseUrl}/api/reports`);
    const body = await response.json() as {
      data: { items: unknown[]; pagination: Record<string, number> };
      warnings: unknown[];
      requestId: string;
    };

    expect(body.data.pagination).toEqual({
      page: 1,
      pageSize: 25,
      totalItems: 0,
      totalPages: 0,
    });
    expect(body.warnings).toEqual([]);
    expect(body.requestId).toBeTruthy();
  });

  it("rejects pagination values outside the documented bounds", async () => {
    const badPage = await fetch(`${baseUrl}/api/reports?page=0`);
    const badPageBody = await badPage.json() as {
      error: { code: string; field: string };
      errors: Array<{ field: string; message: string }>;
    };
    const badPageSize = await fetch(`${baseUrl}/api/reports?pageSize=101`);
    const badPageSizeBody = await badPageSize.json() as {
      error: { field: string };
    };

    expect(badPage.status).toBe(422);
    expect(badPageBody.error).toMatchObject({ code: "VALIDATION_FAILED", field: "page" });
    expect(badPageBody.errors[0].field).toBe("page");
    expect(badPageSize.status).toBe(422);
    expect(badPageSizeBody.error.field).toBe("pageSize");
  });

  it("returns safe error envelopes and stable lifecycle states", async () => {
    const response = await fetch(`${baseUrl}/api/reports/generations/0ee4e5e4-635b-4ba9-9329-f4d395cd5e75`);
    const body = await response.json() as {
      error: { code: string; message: string; field: null; requestId: string };
      requestId: string;
    };

    expect(response.status).toBe(404);
    expect(body.error).toEqual({
      code: "GENERATION_NOT_FOUND",
      message: "The requested generation was not found.",
      field: null,
      requestId: body.requestId,
    });
    expect(generationStates).toEqual(["Queued", "Running", "Completed", "Failed", "Cancelled"]);
    expect(reportStatuses).toEqual(["Draft", "Needs Correction", "Reviewed"]);
  });

  it("returns source and exception list envelopes and validates lifecycle route IDs", async () => {
    const sourceResponse = await fetch(`${baseUrl}/api/sources/status`);
    const sourceBody = await sourceResponse.json() as {
      data: Array<{ source: string; status: string }>;
      warnings: unknown[];
      requestId: string;
    };
    expect(sourceBody.data[0].source).toBe("Jira");
    expect(sourceBody.data[0].status).toBe("not_configured");
    expect(sourceBody.warnings).toEqual([]);

    const exceptionResponse = await fetch(
      `${baseUrl}/api/reports/0ee4e5e4-635b-4ba9-9329-f4d395cd5e75/exceptions`,
    );
    const exceptionBody = await exceptionResponse.json() as {
      data: { items: unknown[]; pagination: Record<string, number> };
    };
    expect(exceptionBody.data.items).toEqual([]);
    expect(exceptionBody.data.pagination.totalPages).toBe(0);

    const invalidIdResponse = await fetch(`${baseUrl}/api/reports/generations/not-a-uuid`);
    const invalidIdBody = await invalidIdResponse.json() as {
      error: { code: string; field: string };
    };
    expect(invalidIdResponse.status).toBe(422);
    expect(invalidIdBody.error).toMatchObject({
      code: "VALIDATION_FAILED",
      field: "generationId",
    });
  });

  it("keeps API errors on the documented response envelope", async () => {
    const cases = [
      { method: "PUT", path: "/api/configuration", status: 422 },
      { method: "POST", path: "/api/reports/generate", status: 404 },
      { method: "GET", path: "/api/reports/0ee4e5e4-635b-4ba9-9329-f4d395cd5e75", status: 404 },
      { method: "GET", path: "/api/reports/0ee4e5e4-635b-4ba9-9329-f4d395cd5e75/markdown", status: 404 },
      { method: "POST", path: "/api/reports/0ee4e5e4-635b-4ba9-9329-f4d395cd5e75/review", status: 422 },
      { method: "POST", path: "/api/reports/0ee4e5e4-635b-4ba9-9329-f4d395cd5e75/retry", status: 501 },
      { method: "POST", path: "/api/reports/generations/0ee4e5e4-635b-4ba9-9329-f4d395cd5e75/cancel", status: 409 },
    ];

    for (const route of cases) {
      const response = await fetch(`${baseUrl}${route.path}`, { method: route.method });
      const body = await response.json() as {
        error: { code: string; message: string; field: string | null; requestId: string };
        requestId: string;
      };
      expect(response.status, `${route.method} ${route.path}`).toBe(route.status);
      expect(body.error.code).toBeTruthy();
      expect(body.error.message).toBeTruthy();
      expect(body.error.requestId).toBe(body.requestId);
      expect(response.headers.get("x-request-id")).toBe(body.requestId);
    }
  });
});
