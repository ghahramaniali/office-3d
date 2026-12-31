import axios, { type AxiosRequestConfig, type AxiosResponse } from "axios";
import { apiClient, ensureValidAccessToken } from "@/services/apiClient";
import { QUERY_CACHE_STORAGE_KEY, queryClient } from "@/queryClientConfig";
import { useAppStore } from "@/store/app";
import { useAuthStore } from "@/store/auth";
import { useTablePreferencesStore } from "@/store/tablePreferences";
import type {
  ApiResponse,
  PaginationHeaderInfo,
  requestParamsInterface,
} from "./type";

function applyRouteParams(url: string, routeParams?: object | null) {
  if (!routeParams) return url;

  return Object.entries(routeParams as Record<string, unknown>).reduce(
    (current, [key, value]) =>
      current.replaceAll(`{${key}}`, encodeURIComponent(String(value))),
    url,
  );
}

function buildQueryString(queryParams?: object | null) {
  if (!queryParams) return "";

  const search = new URLSearchParams();
  Object.entries(queryParams as Record<string, unknown>).forEach(([key, value]) => {
    if (value === null || value === undefined) return;
    search.set(key, String(value));
  });

  const query = search.toString();
  return query ? `?${query}` : "";
}

function parsePaginationHeader(header: unknown): PaginationHeaderInfo | undefined {
  if (typeof header !== "string" || !header) return undefined;

  try {
    return JSON.parse(header) as PaginationHeaderInfo;
  } catch {
    return undefined;
  }
}

function toApiResponse<T>(response: AxiosResponse<T>): ApiResponse<T> {
  return {
    data: response.data,
    isSuccess: response.status >= 200 && response.status < 300,
    message: "",
    statusCode: response.status,
    pagination: parsePaginationHeader(response.headers["x-pagination"]),
  };
}

function getErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; title?: string } | undefined;
    return data?.message || data?.title || error.message;
  }
  if (error instanceof Error) return error.message;
  return "Request failed";
}

class ApiUtilityClass {
  getRequestOptions({
    serviceAddress,
    queryParams,
    routeParams,
    isAnonymous,
    headers,
  }: {
    serviceAddress: string;
    queryParams?: object | null;
    routeParams?: object | null;
    isAnonymous?: boolean;
    headers?: Record<string, string> | null;
  }): AxiosRequestConfig {
    const url = `${applyRouteParams(serviceAddress, routeParams)}${buildQueryString(queryParams)}`;
    const token = useAuthStore.getState().token;

    return {
      url,
      skipAuth: Boolean(isAnonymous),
      headers: {
        ...(headers ?? {}),
        ...(!isAnonymous && token ? { Authorization: `Bearer ${token}` } : {}),
      },
    };
  }

  async get<T>(url: string, requestParams: requestParamsInterface = {}): Promise<ApiResponse<T>> {
    if (!requestParams.isAnonymous) {
      await ensureValidAccessToken();
    }

    const response = await apiClient.get<T>(
      this.getRequestOptions({
        serviceAddress: url,
        queryParams: requestParams.queryParams,
        routeParams: requestParams.routeParams,
        isAnonymous: requestParams.isAnonymous,
        headers: requestParams.headers,
      }).url!,
      this.getRequestOptions({
        serviceAddress: url,
        queryParams: requestParams.queryParams,
        routeParams: requestParams.routeParams,
        isAnonymous: requestParams.isAnonymous,
        headers: requestParams.headers,
      }),
    );

    return toApiResponse(response);
  }

  async post<T>(
    url: string,
    body?: unknown,
    requestParams: requestParamsInterface = {},
  ): Promise<ApiResponse<T>> {
    if (!requestParams.isAnonymous) {
      await ensureValidAccessToken();
    }

    const options = this.getRequestOptions({
      serviceAddress: url,
      queryParams: requestParams.queryParams,
      routeParams: requestParams.routeParams,
      isAnonymous: requestParams.isAnonymous,
      headers: requestParams.headers,
    });

    const response = await apiClient.post<T>(options.url!, body, options);
    return toApiResponse(response);
  }

  async put<T>(
    url: string,
    body?: unknown,
    requestParams: requestParamsInterface = {},
  ): Promise<ApiResponse<T>> {
    if (!requestParams.isAnonymous) {
      await ensureValidAccessToken();
    }

    const options = this.getRequestOptions({
      serviceAddress: url,
      queryParams: requestParams.queryParams,
      routeParams: requestParams.routeParams,
      isAnonymous: requestParams.isAnonymous,
      headers: requestParams.headers,
    });

    const response = await apiClient.put<T>(options.url!, body, options);
    return toApiResponse(response);
  }

  async patch<T>(
    url: string,
    body?: unknown,
    requestParams: requestParamsInterface = {},
  ): Promise<ApiResponse<T>> {
    if (!requestParams.isAnonymous) {
      await ensureValidAccessToken();
    }

    const options = this.getRequestOptions({
      serviceAddress: url,
      queryParams: requestParams.queryParams,
      routeParams: requestParams.routeParams,
      isAnonymous: requestParams.isAnonymous,
      headers: requestParams.headers,
    });

    const response = await apiClient.patch<T>(options.url!, body, options);
    return toApiResponse(response);
  }

  async delete<T>(
    url: string,
    requestParams: requestParamsInterface = {},
    body?: unknown,
  ): Promise<ApiResponse<T>> {
    if (!requestParams.isAnonymous) {
      await ensureValidAccessToken();
    }

    const options = this.getRequestOptions({
      serviceAddress: url,
      queryParams: requestParams.queryParams,
      routeParams: requestParams.routeParams,
      isAnonymous: requestParams.isAnonymous,
      headers: requestParams.headers,
    });

    const response = await apiClient.delete<T>(options.url!, { ...options, data: body });
    return toApiResponse(response);
  }

  handleError(error: unknown, showError = true) {
    const message = getErrorMessage(error);
    if (showError && typeof window !== "undefined") {
      console.error(message);
    }
    return message;
  }

  resetAllStore() {
    useAuthStore.getState().reset();
    useAppStore.getState().reset();
    useTablePreferencesStore.getState().reset();
    queryClient.clear();

    if (typeof window !== "undefined") {
      window.localStorage.removeItem(QUERY_CACHE_STORAGE_KEY);
    }
  }
}

export const ApiUtility = new ApiUtilityClass();

export function apiErrorMessage(error: unknown, fallback: string) {
  return ApiUtility.handleError(error, false) || fallback;
}

export function unwrapData<T>(payload: unknown): T {
  if (
    payload &&
    typeof payload === "object" &&
    !Array.isArray(payload) &&
    "data" in payload &&
    "isSuccess" in payload
  ) {
    return (payload as ApiResponse<T>).data;
  }

  return payload as T;
}

export function unwrapList<T>(payload: unknown): T[] {
  const data = unwrapData<unknown>(payload);
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object" && "data" in data && Array.isArray((data as { data: unknown }).data)) {
    return (data as { data: T[] }).data;
  }
  return [];
}

export { ApiRoutes } from "./routes";
export type {
  ApiResponse,
  PaginationHeaderInfo,
  requestParamsInterface,
} from "./type";
