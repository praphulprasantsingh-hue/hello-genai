import { vi } from "vitest";

export function mockApi(data: unknown, status = 200): ReturnType<typeof vi.fn> {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ data, warnings: [], requestId: "test-request" }), {
    status,
    headers: { "Content-Type": "application/json", "X-Request-Id": "test-request" },
  }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}
