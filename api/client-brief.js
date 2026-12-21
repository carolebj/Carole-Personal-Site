import { createHash, createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { processQuote, validateQuote } from "../shared/quote-request.js";
import { createClient } from "@supabase/supabase-js";

const MAX_BODY_BYTES = 256_000;
const CONTACT_EMAIL = "caroletonoukouen@gmail.com";
const QUOTE_ACTIONS = new Set(["submit-quote", "request-quote-copy", "confirm-quote-copy"]);
const ASSET_MIME_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

function json(response, status, body) { return response.status(status).setHeader("Cache-Control", "no-store").json(body); }
function clean(value, maximum = 320) {
  return typeof value === "string"
    ? value.trim().replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").slice(0, maximum)
    : "";
}
function sha256(value) { return createHash("sha256").update(value).digest("hex"); }
function hmac(secret, purpose, value) { return createHmac("sha256", secret).update(`${purpose}\0${value}`).digest("hex"); }
function safeEqual(left, right) {
  if (typeof left !== "string" || typeof right !== "string" || left.length !== right.length) return false;
  return timingSafeEqual(Buffer.from(left), Buffer.from(right));
}
function isRecord(value) { return Boolean(value) && typeof value === "object" && !Array.isArray(value); }
function requestHeader(request, name) { return request.headers?.[name] || request.headers?.[name.toLowerCase()] || ""; }
function clientAddress(request) { return String(requestHeader(request, "x-vercel-forwarded-for") || requestHeader(request, "x-forwarded-for") || request.socket?.remoteAddress || "unknown").split(",")[0].trim().slice(0, 200); }

export function validateClientBriefPayload(body) {
  if (!isRecord(body)) return { ok: false, status: 422, error: "invalid_payload" };
  if (clean(body.website, 200)) return { ok: false, status: 422, error: "invalid_payload" };
  const action = clean(body.action, 40);
  if (QUOTE_ACTIONS.has(action)) return validateQuote(body);
  if (action !== "prepare-asset" || body.serviceKey !== "visual-identity" || body.version !== 1) {
    return { ok: false, status: 422, error: "invalid_action" };
  }
  const locale = body.locale === "en" ? "en" : body.locale === "fr" ? "fr" : null;
  const sessionToken = clean(body.sessionToken, 200);
  if (!locale || !/^[A-Za-z0-9._:-]{16,200}$/.test(sessionToken)) return { ok: false, status: 422, error: "invalid_session" };
  const file = isRecord(body.file) ? { name: clean(body.file.name, 180), mimeType: clean(body.file.mimeType, 100), size: Number(body.file.size) } : null;
  if (!file?.name || !ASSET_MIME_TYPES.has(file.mimeType) || !Number.isInteger(file.size) || file.size < 1 || file.size > 5_242_880) return { ok: false, status: 422, error: "invalid_asset" };
  return { ok: true, value: { action, locale, sessionToken, file } };
}

function headers(serviceRoleKey, extra = {}) {
  return { apikey: serviceRoleKey, Authorization: `Bearer ${serviceRoleKey}`, "Content-Type": "application/json", ...extra };
}

function createDataClient(supabaseUrl, serviceRoleKey, fetchImpl = fetch) {
  const supabase = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } });
  async function rest(path, options = {}) {
    const response = await fetchImpl(new URL(`/rest/v1/${path}`, supabaseUrl), {
      ...options,
      headers: headers(serviceRoleKey, options.headers),
      signal: AbortSignal.timeout(10_000),
    });
    const body = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) throw new Error(`supabase:${response.status}:${path}`);
    return body;
  }
  return {
    rest,
    async createSignedAssetUpload(path) {
      const { data, error } = await supabase.storage.from("brief-assets").createSignedUploadUrl(path, { upsert: false });
      if (error || !data?.token) throw new Error("asset_upload_unavailable");
      return { path: data.path, token: data.token };
    },
    async listAssets(instanceId) {
      const { data, error } = await supabase.storage.from("brief-assets").list(instanceId, { limit: 100 });
      if (error) throw new Error("asset_list_unavailable");
      return data ?? [];
    },
  };
}

// Quote attachments are private, scoped to a fresh browser session and an active identity template.
async function ensureInstance(data, payload) {
  const templates = await data.rest(`brief_templates?service_key=eq.visual-identity&status=eq.active&select=id&limit=1`);
  const templateId = templates?.[0]?.id;
  if (!templateId) throw new Error("template_unavailable");
  const versions = await data.rest(`brief_template_versions?template_id=eq.${templateId}&locale=eq.${payload.locale}&status=eq.published&select=id,version&order=version.desc&limit=1`);
  const version = versions?.[0];
  if (!version) throw new Error("template_unavailable");
  const sessionHash = sha256(payload.sessionToken);
  let packages = await data.rest(`brief_packages?session_token_hash=eq.${sessionHash}&select=id&order=created_at.desc&limit=1`);
  if (!packages?.[0]) {
    packages = await data.rest("brief_packages", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ session_token_hash: sessionHash, status: "active" }) });
  }
  const packageId = packages?.[0]?.id;
  if (!packageId) throw new Error("package_unavailable");
  let instances = await data.rest(`brief_instances?package_id=eq.${packageId}&template_id=eq.${templateId}&template_version_id=eq.${version.id}&locale=eq.${payload.locale}&select=id&limit=1`);
  if (!instances?.[0]) instances = await data.rest("brief_instances", { method: "POST", headers: { Prefer: "return=representation" }, body: JSON.stringify({ package_id: packageId, template_id: templateId, template_version_id: version.id, locale: payload.locale, status: "draft", answers: {} }) });
  const instanceId = instances?.[0]?.id;
  if (!instanceId) throw new Error("instance_unavailable");
  return { instanceId };
}

async function prepareAsset({ data, payload, secret, request }) {
  const allowed = await consumeLimit(data, secret, "asset-ip", clientAddress(request), 20, 3600);
  if (allowed !== true) return { status: allowed === false ? 429 : 503, body: { error: allowed === false ? "rate_limited" : "brief_service_unavailable" } };
  const instance = await ensureInstance(data, payload);
  const extensions = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
  const path = `${instance.instanceId}/${randomUUID()}.${extensions[payload.file.mimeType]}`;
  const signed = await data.createSignedAssetUpload(path);
  await data.rest("brief_assets", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ instance_id: instance.instanceId, storage_bucket: "brief-assets", storage_path: path, original_filename: payload.file.name, mime_type: payload.file.mimeType, size_bytes: payload.file.size }) });
  return { status: 201, body: { ...signed, expiresInSeconds: 7200 } };
}

async function upsertContact(data, email) {
  const id = await data.rest("rpc/upsert_estimator_contact", { method: "POST", body: JSON.stringify({ p_email: email }) });
  return id;
}

async function sendEmail({ apiKey, from, to, subject, html, text, key }) {
  const response = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", ...(key ? { "Idempotency-Key": key } : {}) }, body: JSON.stringify({ from, to: [to], subject, html, text }), signal: AbortSignal.timeout(8_000) });
  if (!response.ok) throw new Error("delivery_failed");
  // A successful HTTP status without a provider receipt is not proof of dispatch.
  if (key) {
    const receipt = await response.json().catch(() => null);
    if (typeof receipt?.id !== "string" || !receipt.id.trim()) throw new Error("delivery_failed");
  }
}

async function consumeLimit(data, secret, purpose, value, limit, windowSeconds) {
  const scope = hmac(secret, `brief-rate:${purpose}`, value);
  return data.rest("rpc/consume_estimator_rate_limit", { method: "POST", body: JSON.stringify({ p_scope_hash: scope, p_limit: limit, p_window_seconds: windowSeconds }) });
}

export default async function handler(request, response) {
  if (request.method !== "POST") { response.setHeader("Allow", "POST"); return json(response, 405, { error: "method_not_allowed" }); }
  if (!String(requestHeader(request, "content-type")).includes("application/json")) return json(response, 415, { error: "unsupported_media_type" });
  if (Number(requestHeader(request, "content-length") || 0) > MAX_BODY_BYTES) return json(response, 413, { error: "payload_too_large" });
  try {
    if (Buffer.byteLength(JSON.stringify(request.body) ?? "") > MAX_BODY_BYTES) return json(response, 413, { error: "payload_too_large" });
  } catch {
    return json(response, 422, { error: "invalid_payload" });
  }
  const payload = validateClientBriefPayload(request.body);
  if (!payload.ok) return json(response, payload.status, { error: payload.error, details: payload.details });
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const secret = process.env.BRIEF_VERIFICATION_SECRET;
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.BRIEF_FROM_EMAIL || process.env.CONTACT_FROM_EMAIL;
  const isQuote = QUOTE_ACTIONS.has(payload.value.action);
  // Store the request even when the mail provider is offline or unconfigured.
  // Private uploads do not require an email provider either.
  if (!supabaseUrl || !serviceRoleKey || !secret || secret.length < 32) {
    return json(response, 503, { error: "brief_service_unavailable" });
  }
  const data = createDataClient(supabaseUrl, serviceRoleKey);
  try {
    if (isQuote) {
      const result = await processQuote({
        data, payload: payload.value, owner: CONTACT_EMAIL, ip: clientAddress(request), safeEqual,
        digest: (purpose, value) => hmac(secret, purpose, value),
        limit: async (...args) => {
          const allowed = await consumeLimit(data, secret, ...args);
          if (typeof allowed !== "boolean") throw new Error("rate_limit_unavailable");
          return allowed;
        },
        mail: async message => {
          if (!apiKey || !from) throw new Error("delivery_failed");
          return sendEmail({ apiKey, from, ...message });
        },
        contact: email => upsertContact(data, email),
        instanceForImages: async () => (await ensureInstance(data, {
          sessionToken: payload.value.sessionToken, locale: payload.value.quote.locale,
        })).instanceId,
      });
      return json(response, result.status, result.body);
    }
    const result = await prepareAsset({ data, payload: payload.value, secret, request });
    return json(response, result.status, result.body);
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    return json(response, code === "delivery_failed" ? 502 : 503, { error: code === "delivery_failed" ? "delivery_failed" : code === "template_unavailable" ? "brief_templates_unavailable" : "brief_service_unavailable" });
  }
}
