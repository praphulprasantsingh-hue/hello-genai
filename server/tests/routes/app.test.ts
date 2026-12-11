import { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../src/models/database", () => ({
  pingDatabase: vi.fn(),
}));

import { pingDatabase } from "../../src/models/database";
import { createApp } from "../../src/app";

describe("Express application foundation", () => {
  let server: ReturnType<ReturnType<typeof createApp>["listen"]>;
  let baseUrl: string;

  beforeEach(async () => {
    vi.mocked(pingDatabase).mockResolvedValue(undefined);
    server = createApp().listen(0);
    await new Promise<void>((resolve) => server.once("listening", resolve));
    const address = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterEach(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  });

  it("returns readiness and a request ID on the health route", async () => {
    const response = await fetch(`${baseUrl}/api/health`, {
      headers: { "x-request-id": "health-check-1" },
    });
    const body = await response.json() as {
      data: { application: string; database: string; checkedAt: string };
      requestId: string;
    };

    expect(response.status).toBe(200);
    expect(response.headers.get("x-request-id")).toBe("health-check-1");
    expect(body.data).toMatchObject({ application: "ready", database: "ready" });
    expect(Number.isNaN(Date.parse(body.data.checkedAt))).toBe(false);
    expect(body.requestId).toBe("health-check-1");
  });

  it("reports database readiness without exposing connection errors", async () => {
    vi.mocked(pingDatabase).mockRejectedValueOnce(new Error("private connection details"));
    const response = await fetch(`${baseUrl}/api/health`);
    const body = await response.json() as {
      data: { application: string; database: string };
      warnings: Array<{ code: string }>;
      requestId: string;
    };

    expect(response.status).toBe(503);
    expect(body.data.database).toBe("unavailable");
    expect(body.warnings[0].code).toBe("DATABASE_UNAVAILABLE");
    expect(JSON.stringify(body)).not.toContain("private connection details");
  });

  it("rejects JSON bodies larger than one megabyte", async () => {
    const response = await fetch(`${baseUrl}/api/unknown`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ payload: "x".repeat(1_100_000) }),
    });
    const body = await response.json() as {
      error: { code: string; requestId: string };
      requestId: string;
    };

    expect(response.status).toBe(413);
    expect(body.error.code).toBe("PAYLOAD_TOO_LARGE");
    expect(body.requestId).toBeTruthy();
    expect(response.headers.get("x-request-id")).toBe(body.requestId);
  });

  it("returns the standard safe error envelope for unknown routes", async () => {
    const response = await fetch(`${baseUrl}/api/missing`);
    const body = await response.json() as {
      error: { code: string; message: string; field: null; requestId: string };
      requestId: string;
    };

    expect(response.status).toBe(404);
    expect(body.error).toMatchObject({
      code: "NOT_FOUND",
      message: "The requested resource was not found.",
      field: null,
    });
    expect(body.error.requestId).toBe(body.requestId);
    expect(response.headers.get("x-request-id")).toBe(body.requestId);
  });
});
