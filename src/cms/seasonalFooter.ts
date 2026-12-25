import type { CmsSiteSettings } from "./types";

export type SeasonalFooter = NonNullable<CmsSiteSettings["seasonalFooter"]>;

const timeZone = "Africa/Porto-Novo";

// An early start belongs to one December, never to future seasons. Treat
// an expired or unknown setting like an omitted one, without writing to the CMS.
export function seasonStatus(mode: unknown, now = new Date()) {
  const date = new Intl.DateTimeFormat("en", {
    timeZone, year: "numeric", month: "numeric", day: "numeric",
  }).formatToParts(now);
  const part = (name: string) => Number(date.find(p => p.type === name)?.value);
  const month = part("month");
  const day = part("day");
  const januaryFirst = month === 1 && day === 1;
  const showShortcut = month === 12 || januaryFirst;
  const earlyOption = month === 12 && day < 15 ? `early-${part("year")}` as const : null;
  const selected = mode === "standard" ? mode : earlyOption && mode === earlyOption ? earlyOption : "auto";
  const active = selected !== "standard" && showShortcut && (!earlyOption || selected === earlyOption);
  return { active, selected, showShortcut, earlyOption };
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
