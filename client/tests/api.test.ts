import { describe, expect, it, vi } from "vitest";
import { ApiError, apiRequest } from "../src/api/client";

describe("typed API client", () => {
  it("sends JSON and request identifiers and parses success envelopes", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: { ready: true }, warnings: [], requestId: "response-id" }), { status: 200, headers: { "X-Request-Id": "response-id" } }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(apiRequest<{ ready: boolean }>("/health", { method: "POST", body: "{}" })).resolves.toMatchObject({ data: { ready: true } });
    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(new Headers(init.headers).get("X-Request-Id")).toBeTruthy();
    expect(new Headers(init.headers).get("Content-Type")).toBe("application/json");
  });
  it("maps safe server failures and hides raw network details", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: { code: "VALIDATION_FAILED", message: "Request validation failed." } }), { status: 422 })));
    await expect(apiRequest("/broken")).rejects.toMatchObject({ name: "ApiError", code: "VALIDATION_FAILED", status: 422 });
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("socket secret")));
    await expect(apiRequest("/offline")).rejects.toEqual(expect.objectContaining({ message: expect.not.stringContaining("socket secret"), code: "NETWORK_ERROR" } satisfies Partial<ApiError>));
  });
});
