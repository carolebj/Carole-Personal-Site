type StoryDates = { originDate?: unknown; revisionDate?: unknown; publishedAt?: unknown };

function day(value: unknown) {
  if (typeof value !== "string" || !/^\d{4}-\d\d-\d\d(?:T|$)/.test(value)) return "";
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value.slice(0, 10)
    ? value.slice(0, 10) : "";
}

// Never infer a publication or a revision from the dashboard's last save.
export function articleDates(source: StoryDates) {
  const published = day(source.publishedAt);
  const origin = day(source.originDate);
  const revision = day(source.revisionDate);
  return {
    published,
    origin: origin && (!published || origin < published) ? origin : "",
    revision: revision > (published || origin) ? revision : "",
  };
}

export function blogDates(
  source: StoryDates,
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
  const dates = articleDates(source);
  const revision = format(dates.revision);
  return {
    date: format(dates.published || dates.origin),
    revision: revision ? (english ? "Updated " : "Mis à jour le ") + revision : "",
  };
}
