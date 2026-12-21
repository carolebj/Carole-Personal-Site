import type { WorkDocument } from "../app/portfolioWork";

// Keep local published copies separate from the editor's working documents.
const key = "admin-demo-work-published-v1";
export function demoPortfolio(): WorkDocument[] | null {
  try {
    const rows = JSON.parse(localStorage.getItem(key) ?? "null");
    return Array.isArray(rows) ? rows : null;
  } catch {
    return null;
  }
}

export function saveDemoPortfolio(rows: unknown[]) {
  localStorage.setItem(key, JSON.stringify(rows));
}
