import type { CvSection } from "./cvSections";
import type { CmsCvPage } from "./types";

const key = "admin-demo-cv-published-v1-";
export function demoCv(type: "cvSection"): CvSection[] | null;
export function demoCv(type: "cvPage"): CmsCvPage | null;
export function demoCv(type: string) {
  try { return JSON.parse(localStorage.getItem(key + type) ?? "null"); }
  catch { return null; }
}
export function saveDemoCv(type: string, value: unknown) {
  localStorage.setItem(key + type, JSON.stringify(value));
}
