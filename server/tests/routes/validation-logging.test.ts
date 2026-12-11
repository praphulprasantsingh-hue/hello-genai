import express from "express";
import { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { errorHandler } from "../../src/middleware/errorHandler";
import { requestIdMiddleware } from "../../src/middleware/requestId";
import { validateBody } from "../../src/middleware/validation";
import { formatLogRecord } from "../../src/utils/logger";
import { z } from "zod";

describe("request validation and secret-safe logging", () => {
  let server: ReturnType<ReturnType<typeof express>["listen"]>;
  let baseUrl: string;

  beforeEach(async () => {
    const app = express();
    app.use(requestIdMiddleware);
    app.use(express.json());
    app.post(
      "/configuration",
      validateBody(z.object({ teamName: z.string().min(1) })),
      (_request, response) => response.json({ data: response.locals.validatedBody }),
    );
    app.use(errorHandler);
    server = app.listen(0);
    await new Promise<void>((resolve) => server.once("listening", resolve));
    const address = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterEach(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  });

  it("returns field-specific 422 errors without reflecting invalid values", async () => {
    const response = await fetch(`${baseUrl}/configuration`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ teamName: "", apiToken: "must-not-echo" }),
    });
    const body = await response.json() as {
      error: { code: string; field: string; requestId: string };
      errors: Array<{ field: string; message: string }>;
    };

    expect(response.status).toBe(422);
    expect(body.error.code).toBe("VALIDATION_FAILED");
    expect(body.error.field).toBe("teamName");
    expect(body.errors[0].field).toBe("teamName");
    expect(JSON.stringify(body)).not.toContain("must-not-echo");
  });

  it("redacts credential and contact fields from structured logs", () => {
    const record = JSON.parse(formatLogRecord("info", "Authorization: Basic abc123", {
      requestId: "request-1",
      authorization: "Bearer hidden-value",
      email: "person@example.invalid",
      detail: "token=secret-value",
    })) as Record<string, unknown>;

    expect(record.authorization).toBe("[REDACTED]");
    expect(record.email).toBe("[REDACTED]");
    expect(record.detail).toBe("token=[REDACTED]");
    expect(JSON.stringify(record)).not.toContain("hidden-value");
    expect(JSON.stringify(record)).not.toContain("example.invalid");
    expect(JSON.stringify(record)).not.toContain("secret-value");
  });
});
