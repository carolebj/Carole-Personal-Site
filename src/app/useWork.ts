import { useTranslation } from "react-i18next";
import { useCmsCollection } from "../cms/cmsContent";
import { buildWorkDocuments, readWork, type WorkDocument } from "./portfolioWork";
import fr from "./i18n/locales/fr";
import en from "./i18n/locales/en";
import { isSupabaseConfigured } from "../lib/supabase";
import { demoPortfolio } from "../cms/demoPortfolio";

const defaults = buildWorkDocuments(fr.work.projects, en.work.projects);

export function useWork(attempt = 0) {
  const { i18n } = useTranslation();
  const { data, loading, error } = useCmsCollection<WorkDocument>("workProject", defaults, attempt);
  const rows = import.meta.env.DEV && !isSupabaseConfigured ? demoPortfolio() ?? data : data;
  const locale = i18n.language.startsWith("en") ? "en" : "fr";
  return { loading, error, projects: rows.map(row => readWork(row, locale)) };
}
