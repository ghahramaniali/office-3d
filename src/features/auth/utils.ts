import axios from "axios";
import type { Dictionary } from "@/i18n/types";

const INCOMPLETE = "AUTH_INCOMPLETE";

export function loginErrorMessage(error: unknown, copy: Dictionary["auth"]) {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; title?: string }
      | undefined;
    const apiMessage = data?.message || data?.title;
    if (apiMessage && apiMessage !== "One or more validation errors occurred.") {
      return apiMessage;
    }

    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return copy.timeout;
    }

    if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
      return copy.network;
    }
  }

  if (error instanceof Error && error.message === INCOMPLETE) {
    return copy.notCompleted;
  }

  if (
    error instanceof Error &&
    error.message &&
    error.message !== "Login failed" &&
    error.message !== INCOMPLETE
  ) {
    return error.message;
  }

  return copy.failed;
}
