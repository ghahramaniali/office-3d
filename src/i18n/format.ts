export function formatMessage(
  template: string,
  values: Record<string, string | number> = {},
) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    values[key] == null ? "" : String(values[key]),
  );
}

export function numberLocale(locale: "fa" | "en") {
  return locale === "fa" ? "fa-IR" : "en-US";
}
