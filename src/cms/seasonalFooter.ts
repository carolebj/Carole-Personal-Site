import type { CmsSiteSettings } from "./types";

export type SeasonalFooter = NonNullable<CmsSiteSettings["seasonalFooter"]>;

const timeZone = "Africa/Porto-Novo";

export function isChristmas(mode?: SeasonalFooter["mode"], now = new Date()) {
  if (mode === "christmas" || mode === "standard") return mode === "christmas";
  const local = new Intl.DateTimeFormat("en", {
    timeZone, month: "numeric", day: "numeric",
  }).formatToParts(now);
  const month = Number(local.find(part => part.type === "month")?.value);
  const day = Number(local.find(part => part.type === "day")?.value);
  return (month === 12 && day >= 15) || (month === 1 && day === 1);
}

// Cotonou does not observe daylight saving. Schedule one check at local
// midnight rather than polling or using the visitor's calendar.
export function untilNextMidnight(now: Date) {
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone, hourCycle: "h23", hour: "2-digit", minute: "2-digit", second: "2-digit",
  });
  const [hours, minutes, seconds] = time.format(now).split(":").map(Number);
  return ((24 - hours) * 3600 - minutes * 60 - seconds) * 1000 - now.getMilliseconds();
}

// The local dashboard must never expose its working copy to a visitor.
const key = "admin-demo-seasonal-footer-published-v1";

export function publishedDemoFooter(): SeasonalFooter | undefined {
  try { return JSON.parse(localStorage.getItem(key) ?? "null") ?? undefined; }
  catch { return undefined; }
}

export function saveDemoFooter(settings?: unknown) {
  localStorage.setItem(key, JSON.stringify(settings ?? null));
}
