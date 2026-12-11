export interface RequestIdContract {
  requestId: string;
}

export interface Warning {
  code: string;
  message: string;
  field?: string;
  section?: string;
  source?: string;
}

export interface ApiSuccess<T> extends RequestIdContract {
  data: T;
  warnings: Warning[];
}

export interface ApiErrorDetails extends RequestIdContract {
  code: string;
  message: string;
  field: string | null;
}

export interface ApiErrorResponse extends RequestIdContract {
  error: ApiErrorDetails;
  errors?: Array<{ field: string; message: string }>;
}

export interface Pagination {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface PaginatedData<T> {
  items: T[];
  pagination: Pagination;
}

export type PaginatedResponse<T> = ApiSuccess<PaginatedData<T>>;

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}
