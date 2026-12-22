// Server-only quote intake. The short request is sufficient: never invent a
// template, price or service just to satisfy the older, full-brief contract.
import { randomInt, randomUUID } from "node:crypto";

const services = {
  "editorial-strategy": ["Stratégie éditoriale", "Editorial strategy"],
  "digital-communication": ["Communication et visibilité", "Communication and visibility"],
  "content-creation": ["Création de contenu", "Content creation"],
  "visual-identity": ["Identité visuelle", "Visual identity"],
  "ai-advisory": ["Conseil et accompagnement IA", "AI Advisory for Communications"],
};
const timing = {
  soon: ["Dès que possible", "As soon as possible"],
  month: ["Dans le mois", "Within a month"],
  later: ["Plus tard", "Later"],
  fixed: ["À une date précise", "On a specific date"],
  unknown: ["À préciser ensemble", "To discuss together"],
};
const invalid = { ok: false, status: 422, error: "invalid_quote" };
const unavailable = { status: 503, body: { error: "brief_service_unavailable" } };
const limited = { status: 429, body: { error: "rate_limited" } };
const token = /^[a-zA-Z0-9_-]{20,128}$/;
const imagePath = /^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(?:png|jpg|webp)$/;
const isText = (s, limit, optional = false) => typeof s === "string" && s.length <= limit
  && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(s) && (optional || !!s.trim());
const single = (s, limit, optional) => isText(s, limit, optional) && !/[\r\n]/.test(s);
const pairs = (entries, max) => Array.isArray(entries) && entries.length <= max
  && entries.every(pair => Array.isArray(pair) && pair.length === 2 && single(pair[0], 250) && isText(pair[1], 6000));

export function validateQuote(body) {
  const { action, sessionToken, idempotencyKey } = body;
  if (body.version !== 1 || !single(sessionToken, 128) || !token.test(sessionToken)
    || !single(idempotencyKey, 128) || !token.test(idempotencyKey)) return invalid;
  const common = { action, sessionToken, idempotencyKey };
  if (action === "request-quote-copy") return { ok: true, value: common };
  if (action === "confirm-quote-copy") {
    if (!single(body.code, 6) || !/^\d{6}$/.test(body.code)) return invalid;
    return { ok: true, value: { ...common, code: body.code } };
  }
  const { serviceKey, locale, name, email, phone, copy, project, brief, context } = body;
  if (action !== "submit-quote" || !["fr", "en"].includes(locale)
    || !(serviceKey === null || (typeof serviceKey === "string" && Object.hasOwn(services, serviceKey)))
    || !single(name, 180) || !single(email, 254) || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)
    || !single(phone, 32, true) || typeof copy !== "boolean" || !pairs(context, 14)
    || !isText(project?.description, 3000) || !single(project.projectName, 180, true)
    || typeof project.timeline !== "string" || !Object.hasOwn(timing, project.timeline)
    || (project.timeline === "fixed" ? !single(project.startDate, 180) : project.startDate !== undefined)) return invalid;

  const assets = [];
  let details = null;
  if (brief !== null) {
    if (!serviceKey || !["guided", "free"].includes(brief?.mode) || !pairs(brief.fields, 48)
      || !Array.isArray(brief.references) || brief.references.length > 10
      || (serviceKey !== "visual-identity" && brief.references.length)) return invalid;
    const references = [];
    for (const ref of brief.references) {
      if (!isText(ref?.notes, 12000, true) || !single(ref.like, 1000, true) || !single(ref.avoid, 1000, true)
        || !Array.isArray(ref.images) || ref.images.length > 5) return invalid;
      const images = [];
      for (const image of ref.images) {
        if (!single(image?.path, 100) || !imagePath.test(image.path) || !single(image.caption, 500, true)
          || assets.includes(image.path) || assets.length >= 8) return invalid;
        images.push({ index: assets.length, caption: image.caption });
        assets.push(image.path);
      }
      references.push({ notes: ref.notes, like: ref.like, avoid: ref.avoid, images });
    }
    details = { mode: brief.mode, fields: brief.fields, references };
  }
  const answers = {
    projectName: project.projectName.trim(), description: project.description.trim(),
    timeline: project.timeline, ...(project.timeline === "fixed" ? { startDate: project.startDate.trim() } : {}),
  };
  const quote = {
    kind: "quote-v1", service_key: serviceKey, locale, name: name.trim(), email: email.toLowerCase(),
    phone: phone.trim(), copy_requested: copy, answers, context, brief: details, asset_paths: assets,
  };
  return { ok: true, value: { ...common, quote } };
}

function serviceName(quote, en = false) {
  return quote.service_key ? services[quote.service_key][en ? 1 : 0] : en ? "Service to discuss" : "Service à préciser";
}

// Only use paths reserved for this request and present in private Storage.
// A retry must not delete or replace a previous submission's attachments.
async function resolveImages(data, instanceId, paths) {
  if (paths.some(path => !path.startsWith(instanceId + "/"))) return null;
  const [rows, files] = await Promise.all([
    data.rest(`brief_assets?instance_id=eq.${instanceId}&deleted_at=is.null&storage_bucket=eq.brief-assets&select=storage_path,original_filename,mime_type,size_bytes`),
    data.listAssets(instanceId),
  ]);
  const names = [];
  for (const path of paths) {
    const row = rows.find(r => r.storage_path === path);
    const file = files.find(f => f.name === path.slice(instanceId.length + 1));
    if (!row || !file?.metadata || file.metadata.mimetype !== row.mime_type
      || Number(file.metadata.size) !== row.size_bytes || row.size_bytes > 5242880
      || !["image/jpeg", "image/png", "image/webp"].includes(row.mime_type)) return null;
    names.push(row.original_filename);
  }
  return names;
}

async function alertOwner(row, { data, mail, owner }) {
  if (row.notification_sent_at) return "sent";
  const path = "brief_submissions?id=eq." + row.id;
  const stale = encodeURIComponent(new Date(Date.now() - 10 * 60000).toISOString());
  const now = new Date().toISOString();
  const patch = (filter, fields) => data.rest(path + filter, {
    method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify(fields),
  });
  const claim = await patch(`&notification_sent_at=is.null&or=(notification_claimed_at.is.null,notification_claimed_at.lt.${stale})`,
    { notification_claimed_at: now, notification_error: null });
  if (!claim?.length) return "pending";
  const q = row.payload;
  const match = "&notification_claimed_at=eq." + encodeURIComponent(now);
  try {
    await mail({
      to: owner, key: "quote-owner/" + row.id,
      subject: "[Demande de devis] " + serviceName(q),
      text: [
        q.brief ? "Demande de devis avec brief" : "Demande de devis",
        serviceName(q), "Contact : " + q.name + " · " + q.email,
        "Référence : " + row.id, "Retrouvez la demande dans Devis et briefs : https://www.carolebj.com/dashboard",
      ].join("\n"),
    });
    const confirmed = await patch(match, { notification_sent_at: new Date().toISOString() });
    return confirmed?.length ? "sent" : "pending";
  } catch {
    await patch(match, { notification_claimed_at: null, notification_error: "delivery_failed" }).catch(() => null);
    return "pending";
  }
}

function copyText(q, id) {
  const en = q.locale === "en";
  const a = q.answers;
  const lines = [
    en ? "Your quote request" : "Votre demande de devis", id, serviceName(q, en), a.projectName,
    a.description, timing[a.timeline][en ? 1 : 0], a.startDate, q.name, q.email, q.phone,
    ...[...q.context, ...(q.brief?.fields ?? [])].map(([label, value]) => label + " : " + value),
  ];
  for (const ref of q.brief?.references ?? []) {
    lines.push(en ? "Reference" : "Référence", ref.notes,
      ref.like && (en ? "What I like: " : "Ce que j’aime : ") + ref.like,
      ref.avoid && (en ? "Avoid: " : "À éviter : ") + ref.avoid);
    for (const img of ref.images) lines.push([q.asset_names[img.index], img.caption].filter(Boolean).join(" — "));
  }
  return lines.filter(Boolean).join("\n\n");
}

// The code authorizes only a text copy of the immutable request, not access to
// the dashboard, private files, other records or an opt-in to marketing.
async function handleCopy(row, { payload, data, mail, digest, limit, safeEqual }) {
  const q = row.payload;
  if (!q.copy_requested) return { status: 422, body: { error: "copy_not_requested" } };
  const sent = { status: 200, body: { copy: "sent" } };
  if (q.copy_sent_at) return sent;
  const en = q.locale === "en";
  if (q.copy_lock > Date.now()) return unavailable;
  const unlocked = "&payload->>copy_lock=" + (q.copy_lock ? "eq." + q.copy_lock : "is.null");
  const update = async (filter, changes, locked = false) => data.rest(
    `brief_submissions?id=eq.${row.id}&payload->>copy_sent_at=is.null${filter}${locked ? "" : unlocked}`,
    { method: "PATCH", headers: { Prefer: "return=representation" }, body: JSON.stringify({ payload: { ...q, ...changes } }) },
  );
  const codeHash = (nonce, code) => digest("quote-copy", [row.id, nonce, code].join("\0"));
  if (payload.action === "request-quote-copy") {
    if (!await limit("quote-copy-email", q.email, 3, 3600)) return limited;
    const nonce = randomUUID();
    const code = String(randomInt(100000, 1000000));
    const changed = await update(q.copy_nonce ? "&payload->>copy_nonce=eq." + q.copy_nonce : "&payload->>copy_nonce=is.null", {
      copy_nonce: nonce, copy_code_hash: codeHash(nonce, code), copy_expiry: Date.now() + 600000,
    });
    if (!changed?.length) return unavailable;
    await mail({
      to: q.email, key: "quote-code/" + nonce,
      subject: en ? "Verify your email address" : "Vérifiez votre adresse e-mail",
      text: en ? `Your code is ${code}. It expires in 10 minutes. Ignore this email if you didn’t ask for a copy.`
        : `Votre code est ${code}. Il expire dans 10 minutes. Si vous n’avez pas demandé de copie, ignorez cet e-mail.`,
    });
    return { status: 201, body: { copy: "verify" } };
  }

  if (!await limit("quote-copy-confirm", row.id, 6, 600)) return limited;
  if (!q.copy_nonce || q.copy_expiry <= Date.now() || !q.copy_code_hash
    || !safeEqual(q.copy_code_hash, codeHash(q.copy_nonce, payload.code))) {
    return { status: 422, body: { error: "invalid_code" } };
  }
  const match = "&payload->>copy_nonce=eq." + q.copy_nonce;
  const lock = Date.now() + 30000;
  const claim = match + "&payload->>copy_lock=eq." + lock;
  const claimed = await update(match, { copy_lock: lock });
  if (!claimed?.length) return unavailable;
  try {
    await mail({
      to: q.email, key: "quote-copy/" + row.id,
      subject: en ? "A copy of your quote request" : "Copie de votre demande de devis",
      text: copyText(q, row.id),
    });
    const confirmed = await update(claim, {
      copy_sent_at: new Date().toISOString(), copy_nonce: null, copy_code_hash: null,
      copy_expiry: null, copy_lock: null,
    }, true);
    return confirmed?.length ? sent : unavailable;
  } catch (error) {
    await update(claim, { copy_lock: null }, true).catch(() => null);
    throw error;
  }
}

export async function processQuote(ctx) {
  const { data, payload, digest, ip, limit, contact, instanceForImages } = ctx;
  const submit = payload.action === "submit-quote";
  if (!await limit(submit ? "submit-ip" : "quote-verification-ip", ip, submit ? 10 : 25, 3600)) return limited;
  const key = digest("quote-idempotency", payload.sessionToken + "\0" + payload.idempotencyKey);
  const find = async () => (await data.rest(
    `brief_submissions?idempotency_key_hash=eq.${key}&select=id,payload,instance_id,notification_sent_at&limit=1`,
  ))?.[0];
  let row = await find();
  if (!submit) {
    if (row?.payload?.kind !== "quote-v1") return { status: 404, body: { error: "request_not_found" } };
    return handleCopy(row, ctx);
  }

  const { quote } = payload;
  const signature = digest("quote-contents", JSON.stringify(quote));
  const existing = Boolean(row);
  if (!row) {
    if (!await limit("submit-email", quote.email, 3, 3600)) return limited;
    const instanceId = quote.asset_paths.length ? await instanceForImages() : null;
    if (quote.asset_paths.length && !instanceId) return unavailable;
    const names = instanceId ? await resolveImages(data, instanceId, quote.asset_paths) : [];
    if (!names) return { status: 422, body: { error: "invalid_asset" } };
    const contactId = await contact(quote.email);
    if (!contactId) return unavailable;
    // A duplicate (including concurrent retries) must not overwrite an existing
    // review status, customer data or ownership of its attachments.
    const rows = await data.rest("brief_submissions?on_conflict=idempotency_key_hash", {
      method: "POST", headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
      body: JSON.stringify({
        instance_id: instanceId, contact_id: contactId, idempotency_key_hash: key,
        payload: { ...quote, service_label: serviceName(quote), timing_label: timing[quote.answers.timeline][0], request_hash: signature, asset_names: names },
      }),
    });
    row = rows?.[0] ?? await find();
  }
  if (!row?.id) return unavailable;
  if (row.payload?.request_hash !== signature) return { status: 409, body: { error: "request_changed" } };
  // The instance only owns the private images. The saved quote is authoritative
  // even if the ancillary status update needs to be retried later.
  if (row.instance_id) {
    await data.rest(`brief_instances?id=eq.${row.instance_id}&status=eq.draft`, {
      method: "PATCH", body: JSON.stringify({ status: "submitted", finalized_at: new Date().toISOString() }),
    }).catch(() => null);
  }
  const notification = await alertOwner(row, ctx).catch(() => "pending");
  return { status: existing ? 200 : 201, body: { submissionId: row.id, notification } };
}
