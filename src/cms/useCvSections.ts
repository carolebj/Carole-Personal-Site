import { useCmsCollection } from "./cmsContent";
import { buildCvSections, readCv, type CvSection } from "./cvSections";
import fr from "../app/i18n/locales/fr";
import en from "../app/i18n/locales/en";
import { isSupabaseConfigured } from "../lib/supabase";
import { demoCv } from "./demoCv";

const defaults = buildCvSections(fr.cv, en.cv);

export function useCvSections(language: "fr" | "en") {
  const state = useCmsCollection<CvSection>("cvSection", defaults);
  const rows = import.meta.env.DEV && !isSupabaseConfigured ? demoCv("cvSection") ?? state.data : state.data;
  return { ...readCv(rows, language), loading: state.loading, error: state.error };
}
