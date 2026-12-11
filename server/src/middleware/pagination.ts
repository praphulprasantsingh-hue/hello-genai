import { RequestHandler } from "express";
import type { Pagination, PaginationParams } from "@weekly-jira-report/shared";

export const DEFAULT_PAGE = 1;
export const DEFAULT_PAGE_SIZE = 25;
export const MAX_PAGE_SIZE = 100;

export interface ParsedPagination extends Required<PaginationParams> {}

export class PaginationValidationError extends Error {
  readonly status = 422;
  readonly code = "VALIDATION_FAILED";
  readonly fieldErrors: Array<{ field: string; message: string }>;

  constructor(field: "page" | "pageSize", message: string) {
    super("Pagination parameters are invalid.");
    this.name = "PaginationValidationError";
    this.fieldErrors = [{ field, message }];
  }
}

function parsePositiveInteger(
  value: unknown,
  field: "page" | "pageSize",
  fallback: number,
  maximum = Number.MAX_SAFE_INTEGER,
): number {
  if (value === undefined) return fallback;
  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    throw new PaginationValidationError(field, `${field} must be a positive integer.`);
  }
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > maximum) {
    const bound = maximum === Number.MAX_SAFE_INTEGER
      ? "a positive integer"
      : `an integer between 1 and ${maximum}`;
    throw new PaginationValidationError(field, `${field} must be ${bound}.`);
  }
  return parsed;
}

export function parsePagination(input: Record<string, unknown>): ParsedPagination {
  return {
    page: parsePositiveInteger(input.page, "page", DEFAULT_PAGE),
    pageSize: parsePositiveInteger(input.pageSize, "pageSize", DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE),
  };
}

export function paginationMetadata(totalItems: number, page: number, pageSize: number): Pagination {
  return {
    page,
    pageSize,
    totalItems,
    totalPages: totalItems === 0 ? 0 : Math.ceil(totalItems / pageSize),
  };
}

export const paginationMiddleware: RequestHandler = (request, response, next) => {
  try {
    response.locals.pagination = parsePagination(request.query as Record<string, unknown>);
    next();
  } catch (error) {
    next(error);
  }
};
