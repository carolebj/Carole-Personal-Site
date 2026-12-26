import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { publishedDocument, supportsLanguage, type PublicRow } from "./publishedDocuments";
import { getSupabase, isSupabaseConfigured } from "../lib/supabase";
import { cmsFallback, cmsSuccess, type CmsState } from "./cmsState";

// Public-site reader for the dashboard-managed content (Supabase).
//
// Public pages read only the last published snapshot. Drafts and revisions live
// in authenticated tables and are never exposed through this reader.

const TABLE = "cms_public_documents";

type Row = Omit<PublicRow, "type">;

// Per response, never global: concurrent requests may use different publications.
export type PublishedSnapshot = Record<string, unknown[]>;
export const InitialContent = createContext<PublishedSnapshot | null>(null);
const cache = new Map<string, unknown[]>();
const inflight = new Map<string, Promise<unknown[]>>();
const CMS_FAILURE_COOLDOWN_MS = 30_000;
let cmsUnavailableUntil = 0;
let lastCmsError = "Le contenu distant est temporairement indisponible.";

async function fetchType(type: string, retry = false): Promise<unknown[]> {
  if (type !== "cvSection" && type !== "cvPage" && cache.has(type)) {
    return cache.get(type) as unknown[];
  }
  const existing = inflight.get(type);
  if (existing) {
    return existing;
  }
  if (!retry && Date.now() < cmsUnavailableUntil) {
    throw new Error(lastCmsError);
  }

  const sb = getSupabase();
  if (!sb) {
    return [];
  }

  const promise = (async () => {
    const query = sb
      .from(TABLE)
      .select("doc_id, data, position, slug, published_at")
      .eq("type", type)
      .order("position", { ascending: true })
      .order("doc_id", { ascending: true });
    const { data, error } = await (["service", "blogPost", "workProject"].includes(type)
      ? query.abortSignal(AbortSignal.timeout(15000))
      : query);
    if (error) {
      throw new Error(error.message);
    }
    const rows = ((data ?? []) as Row[])
      .map(row => publishedDocument({ ...row, type }))
      .filter(row => row !== null);
    cache.set(type, rows);
    inflight.delete(type);
    cmsUnavailableUntil = 0;
    return rows;
  })().catch((error: unknown) => {
    inflight.delete(type);
    lastCmsError = error instanceof Error ? error.message : String(error);
    cmsUnavailableUntil = Date.now() + CMS_FAILURE_COOLDOWN_MS;
    throw error;
  });

  inflight.set(type, promise);
  return promise;
}

/** Resolve a dashboard-managed image to its public URL (Supabase Storage or seeded asset). */
export function cmsImageUrl(image?: { url?: string } | null): string | undefined {
  return image?.url || undefined;
}

/** Invalidate the in-memory cache (used after dashboard writes if needed). */
export function clearCmsCache(type?: string) {
  if (type) {
    cache.delete(type);
  } else {
    cache.clear();
  }
}

type CollectionState<T> = CmsState<T[]>;

export function useCmsCollection<T>(type: string, fallback: T[], attempt = 0): CollectionState<T> {
  const published = useContext(InitialContent)?.[type] as T[] | undefined;
  const [state, setState] = useState<CollectionState<T>>(() => published ? cmsSuccess(published) : ({
    data: fallback,
    loading: isSupabaseConfigured,
    usingCms: false,
    error: null,
  }));
  const fallbackRef = useRef(fallback);
  fallbackRef.current = fallback;

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setState(cmsFallback(fallbackRef.current));
      return;
    }

    let cancelled = false;
    if (attempt) setState(previous => ({ ...previous, loading: true, error: null }));
    fetchType(type, attempt > 0)
      .then((rows) => {
        if (cancelled) return;
        // Supabase is configured and the fetch succeeded: treat CMS as source of
        // truth even when the collection is empty (e.g. after deleting all items).
        setState(cmsSuccess(rows as T[]));
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          // Content already served in the published document survives a failed
          // revalidation. A successful empty response is still authoritative.
          setState(previous => previous.usingCms ? previous : cmsFallback(fallbackRef.current, error));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [type, attempt]);

  const { i18n } = useTranslation();
  const language = i18n.language.startsWith("en") ? "en" : "fr";
  return useMemo(() => state.usingCms
    ? { ...state, data: state.data.filter(row => supportsLanguage(row, language)) }
    : state, [state, language]);
}

type SingletonState<T> = CmsState<T>;

export function useCmsSingleton<T>(type: string, fallback: T, publishedAt?: string): SingletonState<T> {
  const published = useContext(InitialContent)?.[type]?.[0] as T | undefined;
  const [state, setState] = useState<SingletonState<T>>(() => published ? cmsSuccess(published) : ({
    data: fallback,
    loading: isSupabaseConfigured,
    usingCms: false,
    error: null,
  }));
  const fallbackRef = useRef(fallback);
  fallbackRef.current = fallback;

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setState(cmsFallback(fallbackRef.current));
      return;
    }

    let cancelled = false;
    fetchType(type)
      .then((rows) => {
        if (cancelled) return;
        const first = rows[0] as T | undefined;
        if (first) {
          setState(cmsSuccess(first));
        } else {
          setState(cmsFallback(fallbackRef.current));
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState(previous => previous.usingCms ? previous : cmsFallback(fallbackRef.current, error));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [type, publishedAt]);

  return state;
}
