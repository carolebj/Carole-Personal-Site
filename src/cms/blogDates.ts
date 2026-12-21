// Editorial dates describe the story. They never change publication status or ordering.
export function blogDates(
  source: { originDate?: unknown; revisionDate?: unknown; publishedAt?: unknown },
  locale: string,
) {
  const english = locale.startsWith("en");
  const formatter = new Intl.DateTimeFormat(english ? "en" : "fr", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  });
  function format(value: unknown) {
    if (typeof value !== "string" || !value) return "";
    const date = new Date(value);
    return Number.isFinite(date.getTime()) ? formatter.format(date) : "";
  }
  const origin = format(source.originDate);
  const revision = format(source.revisionDate);
  return {
    date: origin ? (english ? "Origin · " : "Origine · ") + origin : format(source.publishedAt),
    revision: revision ? (english ? "Updated " : "Mis à jour le ") + revision : "",
  };
}
