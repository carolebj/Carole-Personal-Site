import { getSupabase } from "../../lib/supabase";
import { offers } from "./offerModel";
import type { RequestSlug } from "./ProjectDraft";
import type { IdentityReference } from "./VisualIdentityReferences";

export type AnswerPair = [string, string];
export type QuoteInput = {
  slug: RequestSlug;
  locale: "fr" | "en";
  name: string;
  email: string;
  phone: string;
  copy: boolean;
  project: { description: string; timeline: string; startDate?: string; projectName: string };
  context: AnswerPair[];
  brief: { mode: "free" | "guided"; fields: AnswerPair[]; references: IdentityReference[] } | null;
};

export type Receipt = { submissionId: string; notification: "sent" | "pending" };
export type RequestKeys = { sessionToken: string; idempotencyKey: string };

export async function quoteApi(action: string, body: object) {
  const response = await fetch("/api/client-brief", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, version: 1, action }), signal: AbortSignal.timeout(45000),
  });
  const json = await response.json().catch(() => null);
  if (!response.ok || !json) throw new Error(json?.error ?? "unavailable");
  return json;
}

// Keep paragraphs and the destinations of labelled links, never send executable
// HTML or the browser's object URLs to the dashboard or the mail provider.
function noteText(html: string) {
  const template = document.createElement("template");
  template.innerHTML = html;
  template.content.querySelectorAll("a").forEach(link => {
    if (/^https?:\/\//i.test(link.href) && link.textContent !== link.href) link.append(" (" + link.href + ")");
  });
  template.content.querySelectorAll("p,div,br,li").forEach(block => block.after("\n"));
  return template.content.textContent?.trim() ?? "";
}

async function uploadImage(file: File, locale: string, sessionToken: string) {
  const sb = getSupabase();
  if (!sb) throw new Error("invalid_asset");
  const { path, token } = await quoteApi("prepare-asset", {
    serviceKey: "visual-identity", locale, sessionToken,
    file: { name: file.name, size: file.size, mimeType: file.type },
  });
  if (!path || !token) throw new Error("invalid_asset");
  const { error } = await sb.storage.from("brief-assets").uploadToSignedUrl(path, token, file, { contentType: file.type });
  if (error) throw new Error("invalid_asset");
  return path as string;
}

// Reuse this attempt after a lost response, including any private uploads.
// A changed review gets new credentials to protect an already saved request.
export function newAttempt(input: QuoteInput) {
  const keys = { sessionToken: crypto.randomUUID(), idempotencyKey: crypto.randomUUID() };
  const uploaded = new Map<number, string>();
  const signature = JSON.stringify(input);
  async function send(): Promise<Receipt> {
    const { slug, brief, ...fields } = input;
    const references = [];
    for (const ref of brief?.references ?? []) {
      const images = [];
      for (const image of ref.images) {
        let path = uploaded.get(image.id);
        if (!path) {
          path = await uploadImage(image.file, input.locale, keys.sessionToken);
          uploaded.set(image.id, path);
        }
        images.push({ path, caption: image.caption.trim() });
      }
      references.push({ notes: noteText(ref.notes), like: ref.like.trim(), avoid: ref.avoid.trim(), images });
    }
    const result = await quoteApi("submit-quote", {
      ...keys, ...fields, serviceKey: slug === "orientation" ? null : offers[slug].id,
      brief: brief && { ...brief, references },
    });
    if (typeof result.submissionId !== "string" || !/^[a-f0-9-]{36}$/i.test(result.submissionId)
      || !["sent", "pending"].includes(result.notification)) throw new Error("unavailable");
    return { submissionId: result.submissionId, notification: result.notification };
  }
  // React can remount a receipt; only a deliberate resend requests another code.
  let verification: ReturnType<typeof quoteApi> | undefined;
  function getCode(again: boolean) {
    if (again || !verification) verification = quoteApi("request-quote-copy", keys);
    return verification;
  }
  const markCopied = () => { verification = Promise.resolve({ copy: "sent" }); };
  return { keys, signature, send, copy: input.copy, getCode, markCopied };
}
