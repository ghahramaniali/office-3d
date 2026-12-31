"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
  type UseMutationOptions,
  type UseQueryOptions,
} from "@tanstack/react-query";
import { ApiUtility } from "@/utils/api";
import type { ApiResponse, requestParamsInterface } from "@/utils/api/type";
import type { InputInterface } from "./type";

export function useFetch<T>(
  url: string,
  requestparams: requestParamsInterface = {},
  config?: Omit<UseQueryOptions<ApiResponse<T>, Error>, "queryKey" | "queryFn">,
  callback?: (response: ApiResponse<T>) => ApiResponse<T> | T,
) {
  return useQuery({
    queryKey: [url, requestparams],
    queryFn: async () => {
      const response = await ApiUtility.get<T>(url, requestparams);
      return callback ? callback(response) : response;
    },
    ...config,
  });
}

interface GenericMutationOptions<TData, TInput> {
  mutationFn: (
    input: TInput | undefined,
    params?: requestParamsInterface,
  ) => Promise<TData>;
  queryKey: QueryKey;
  updater?: (variables: InputInterface<TInput>) => void;
  mutationOptions?: Omit<
    UseMutationOptions<TData, Error, InputInterface<TInput>, { previous: unknown }>,
    "mutationFn" | "onMutate" | "onError" | "onSettled"
  >;
}

export function useGenericMutation<TData, TInput = unknown>({
  mutationFn,
  queryKey,
  updater,
  mutationOptions,
}: GenericMutationOptions<TData, TInput>) {
  const queryClient = useQueryClient();

  return useMutation<TData, Error, InputInterface<TInput>, { previous: unknown }>({
    mutationFn: ({ input, params }) => mutationFn(input, params),
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData(queryKey);
      updater?.(variables);
      return { previous };
    },
    onError: (error, _variables, context) => {
      ApiUtility.handleError(error);
      if (context) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey });
    },
    ...mutationOptions,
  });
}

export function usePost<TData, TInput = unknown>(
  url: string,
  queryKey: QueryKey,
  updater?: (variables: InputInterface<TInput>) => void,
) {
  return useGenericMutation<ApiResponse<TData>, TInput>({
    queryKey,
    updater,
    mutationFn: (input, params) => ApiUtility.post<TData>(url, input, params),
  });
}

export function useUpdate<TData, TInput = unknown>(
  url: string,
  queryKey: QueryKey,
  updater?: (variables: InputInterface<TInput>) => void,
) {
  return useGenericMutation<ApiResponse<TData>, TInput>({
    queryKey,
    updater,
    mutationFn: (input, params) => ApiUtility.put<TData>(url, input, params),
  });
}

export function usePatch<TData, TInput = unknown>(
  url: string,
  queryKey: QueryKey,
  updater?: (variables: InputInterface<TInput>) => void,
) {
  return useGenericMutation<ApiResponse<TData>, TInput>({
    queryKey,
    updater,
    mutationFn: (input, params) => ApiUtility.patch<TData>(url, input, params),
  });
}

export function useDelete<TData = unknown>(
  url: string,
  queryKey: QueryKey,
  updater?: (variables: InputInterface<void>) => void,
) {
  return useGenericMutation<ApiResponse<TData>, void>({
    queryKey,
    updater,
    mutationFn: (_input, params) => ApiUtility.delete<TData>(url, params),
  });
}

export function useDeleteWithBody<TData, TInput = unknown>(
  url: string,
  queryKey: QueryKey,
  updater?: (variables: InputInterface<TInput>) => void,
) {
  return useGenericMutation<ApiResponse<TData>, TInput>({
    queryKey,
    updater,
    mutationFn: (input, params) => ApiUtility.delete<TData>(url, params, input),
  });
}
