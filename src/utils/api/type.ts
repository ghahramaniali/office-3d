export interface PaginationHeaderInfo {
  TotalCount?: number;
  PageSize?: number;
  CurrentPage?: number;
  PageIndex?: number;
  TotalPages?: number;
  HasNextPage?: boolean;
  HasPreviousPage?: boolean;
}

export interface ApiResponse<T> {
  data: T;
  isSuccess: boolean;
  message: string;
  statusCode: number;
  pagination?: PaginationHeaderInfo;
}

export interface requestParamsInterface {
  isAnonymous?: boolean;
  showError?: boolean;
  queryParams?: object | null;
  routeParams?: object | null;
  headers?: Record<string, string> | null;
}
