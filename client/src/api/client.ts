import type { ApiErrorResponse, ApiSuccess } from "@weekly-jira-report/shared";

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly code: string, readonly requestId?: string) {
    super(message);
    this.name = "ApiError";
  }
}

const API_BASE = import.meta.env.VITE_API_BASE ?? "/api";

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<ApiSuccess<T>> {
  const requestId = globalThis.crypto?.randomUUID?.() ?? `req-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  headers.set("X-Request-Id", requestId);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...init, headers });
  } catch {
    throw new ApiError("The server could not be reached. Check your connection and try again.", 0, "NETWORK_ERROR", requestId);
  }
  const responseId = response.headers.get("X-Request-Id") ?? requestId;
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const payload = body as Partial<ApiErrorResponse> | null;
    throw new ApiError(payload?.error?.message ?? `Request failed (${response.status}).`, response.status, payload?.error?.code ?? "HTTP_ERROR", responseId);
  }
  if (!body || typeof body !== "object" || !("data" in body)) {
    throw new ApiError("The server returned an invalid response.", response.status, "INVALID_RESPONSE", responseId);
  }
  return body as ApiSuccess<T>;
}
