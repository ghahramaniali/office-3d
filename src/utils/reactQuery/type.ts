import type { requestParamsInterface } from "@/utils/api/type";

export interface InputInterface<TInput = unknown> {
  input?: TInput;
  params?: requestParamsInterface;
}
