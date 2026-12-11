import { RequestHandler } from "express";
import { ZodIssue, ZodType } from "zod";

export interface FieldValidationError {
  field: string;
  message: string;
}

export class RequestValidationError extends Error {
  readonly status = 422;
  readonly code = "VALIDATION_FAILED";
  readonly fieldErrors: FieldValidationError[];

  constructor(issues: ZodIssue[]) {
    super("Request validation failed.");
    this.name = "RequestValidationError";
    this.fieldErrors = issues.map((issue) => ({
      field: issue.path.map(String).join("."),
      message: issue.message,
    }));
  }
}

type ValidatedLocals = {
  validatedBody?: unknown;
  validatedParams?: unknown;
  validatedQuery?: unknown;
};

function validateIntoLocals(
  schema: ZodType,
  source: "body" | "params" | "query",
): RequestHandler<Record<string, string>, unknown, unknown, Record<string, unknown>, ValidatedLocals> {
  return (request, response, next) => {
    const input = source === "body"
      ? request.body
      : source === "params"
        ? request.params
        : request.query;
    const result = schema.safeParse(input);
    if (!result.success) {
      next(new RequestValidationError(result.error.issues));
      return;
    }

    if (source === "body") response.locals.validatedBody = result.data;
    if (source === "params") response.locals.validatedParams = result.data;
    if (source === "query") response.locals.validatedQuery = result.data;
    next();
  };
}

export const validateBody = (schema: ZodType): ReturnType<typeof validateIntoLocals> =>
  validateIntoLocals(schema, "body");

export const validateParams = (schema: ZodType): ReturnType<typeof validateIntoLocals> =>
  validateIntoLocals(schema, "params");

export const validateQuery = (schema: ZodType): ReturnType<typeof validateIntoLocals> =>
  validateIntoLocals(schema, "query");
