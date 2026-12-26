import { useEffect, useMemo, useState } from "react";
import { canUseDemoDashboard, isSupabaseConfigured } from "../lib/supabase";
import { useCmsSingleton } from "./cmsContent";
import { publishedDemoFooter, seasonStatus, untilNextMidnight } from "./seasonalFooter";
import type { CmsSiteSettings } from "./types";

// Use the same clock for the public scene, the overview and the settings form.
export function useSeason(mode: unknown) {
  const [date, setDate] = useState(() => new Date());
  useEffect(() => {
    let timer: number;
    const refresh = () => {
      window.clearTimeout(timer);
      if (document.hidden) return;
      const now = new Date();
      setDate(now);
      timer = window.setTimeout(refresh, untilNextMidnight(now));
    };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  return seasonStatus(mode, date);
}

export function usePublishedSeason(publishedAt?: string) {
  const { data: siteData, loading, error } = useCmsSingleton<CmsSiteSettings | null>("siteSettings", null, publishedAt);
  const demoFooter = useMemo(() =>
    !isSupabaseConfigured && canUseDemoDashboard() ? publishedDemoFooter() : undefined,
    [publishedAt],
  );
  const seasonal = siteData?.seasonalFooter ?? demoFooter;
  return { siteData, seasonal, loading, error, ...useSeason(seasonal?.mode) };
}
