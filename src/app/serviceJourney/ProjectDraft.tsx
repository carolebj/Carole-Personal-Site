import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type SetStateAction } from "react";
import type { Answers, OfferSlug } from "./offerModel";
import type { newAttempt, Receipt } from "./quoteRequest";
import type { ManualScope } from "./offerBriefPlan";
import type { IdentityReference } from "./VisualIdentityReferences";
import type { Deliverable, ProjectFocus, ProjectIntent } from "./visualIdentityScope";

export type BriefMode = "free" | "guided";
export type RequestSlug = OfferSlug | "orientation";

type Project = {
  orientation: { goal: string; need: string; detail: string; chosen?: OfferSlug };
  essentials: Answers;
  contact: { email: string; phone: string; copy: boolean };
};

type Detail = {
  answers: Answers;
  mode?: BriefMode;
  included: boolean;
  adjustments: Partial<Record<BriefMode, ManualScope>>;
};

type Identity = {
  intent?: ProjectIntent;
  focuses: Partial<Record<ProjectIntent, ProjectFocus>>;
  confirmed?: boolean;
  scope: Partial<Record<string, { items: Deliverable[]; signature: string }>>;
  text: Record<string, string>;
  picks: Record<string, number[]>;
  logos: number[];
  colors: string[];
  references: IdentityReference[];
};

const initialProject: Project = {
  orientation: { goal: "", need: "", detail: "" },
  essentials: {},
  contact: { email: "", phone: "", copy: false },
};
const initialDetail: Detail = { answers: {}, included: false, adjustments: {} };
const initialIdentity: Identity = { focuses: {}, scope: {}, text: {}, picks: {}, logos: [], colors: [""], references: [{ id: 0, notes: "", like: "", avoid: "", images: [] }] };

function useDraft() {
  const [project, setProject] = useState(initialProject);
  const [details, setDetails] = useState<Partial<Record<RequestSlug, Detail>>>({});
  const [identity, setIdentity] = useState(initialIdentity);
  const urls = useRef(new Set<string>());
  const nextId = useRef(1);
  // A route/language change must not recreate a request after a network timeout.
  const attempt = useRef<ReturnType<typeof newAttempt> | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [sending, setSending] = useState(false);
  const clearImages = () => {
    urls.current.forEach(url => URL.revokeObjectURL(url));
    urls.current.clear();
  };
  useEffect(() => clearImages, []);
  const reset = () => {
    clearImages();
    attempt.current = null;
    setReceipt(null);
    setSending(false);
    setProject(initialProject);
    setDetails({});
    setIdentity(initialIdentity);
  };
  const updateDetail = (slug: RequestSlug, update: (prev: Detail) => Detail) => {
    setDetails(old => ({ ...old, [slug]: update(old[slug] ?? initialDetail) }));
  };
  return { project, setProject, details, updateDetail, identity, setIdentity, urls, nextId, reset, attempt, receipt, setReceipt, sending, setSending };
}

// One tab, one project. Keep only common facts across offers. Incompatible
// answers (and private images) stay scoped to their own optional detail.
const Context = createContext<ReturnType<typeof useDraft> | null>(null);
export function ProjectDraftProvider({ children }: { children: ReactNode }) {
  return <Context.Provider value={useDraft()}>{children}</Context.Provider>;
}

export function useProject() {
  const draft = useContext(Context);
  if (!draft) throw new Error("Missing ProjectDraftProvider");
  return draft;
}

export function useDetail(slug: RequestSlug) {
  const { details, updateDetail } = useProject();
  const data = details[slug] ?? initialDetail;
  const update = (patch: Partial<Detail>) => updateDetail(slug, old => ({ ...old, ...patch }));
  return { ...data, update };
}

export function useIdentityField<K extends keyof Identity>(key: K) {
  const { identity, setIdentity } = useProject();
  const set = (action: SetStateAction<Identity[K]>) =>
    setIdentity(old => ({ ...old, [key]: typeof action === "function" ? action(old[key]) : action }));
  return [identity[key], set] as const;
}
