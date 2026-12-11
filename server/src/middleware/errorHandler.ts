import { ErrorRequestHandler } from "express";

interface HttpError extends Error {
  status?: number;
  statusCode?: number;
  type?: string;
  code?: string;
  fieldErrors?: Array<{ field: string; message: string }>;
  errors?: Array<{ field: string; message: string; code?: string }>;
}

export const errorHandler: ErrorRequestHandler = (error: HttpError, _request, response, _next) => {
  const requestId = String(response.locals.requestId ?? "unknown");
  const status = error.statusCode ?? error.status;

  if (error.type === "entity.too.large") {
    response.status(413).json({
      error: {
        code: "PAYLOAD_TOO_LARGE",
        message: "The request body exceeds the allowed size.",
        field: null,
        requestId,
      },
      requestId,
    });
    return;
  }

  if (error instanceof SyntaxError && status === 400) {
    response.status(400).json({
      error: {
        code: "INVALID_JSON",
        message: "The request body must contain valid JSON.",
        field: null,
        requestId,
      },
      requestId,
    });
    return;
  }

  if (status === 422) {
    const issues = error.fieldErrors ?? error.errors?.map(({ field, message }) => ({ field, message })) ?? [];
    response.status(422).json({
      error: {
        code: error.code ?? "VALIDATION_FAILED",
        message: "Request validation failed.",
        field: issues[0]?.field || null,
        requestId,
      },
      errors: issues,
      requestId,
    });
    return;
  }

  const safeStatus = status && status >= 400 && status < 500 ? status : 500;
  const safeBusinessError = safeStatus < 500 && typeof error.code === "string" && /^[A-Z0-9_]+$/.test(error.code);
  response.status(safeStatus).json({
    error: {
      code: safeStatus === 404 ? error.code ?? "NOT_FOUND" : safeBusinessError ? error.code : "INTERNAL_ERROR",
      message: safeStatus === 404 ? "The requested resource was not found." : safeBusinessError ? error.message : "An internal error occurred.",
      field: null,
      requestId,
    },
    requestId,
  });
};
