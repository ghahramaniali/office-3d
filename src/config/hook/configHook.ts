import type { AppConfig } from "@/config/type/appConfig";
import devConfig from "@/config/config.dev.json";
import prodConfig from "@/config/config.prod.json";

export function getAppConfig(): AppConfig {
  const envUrl = process.env.NEXT_PUBLIC_AUTH_API_URL;
  const base = process.env.NODE_ENV === "production" ? prodConfig : devConfig;

  if (!envUrl) return base;

  return {
    ...base,
    apiServer: {
      ...base.apiServer,
      url: envUrl,
    },
  };
}

export function useAppConfig(): AppConfig {
  return getAppConfig();
}
