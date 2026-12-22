import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import test from "node:test";
import { validateClientBriefPayload } from "../api/client-brief.js";
import { processQuote } from "../shared/quote-request.js";

function shortRequest() {
  return {
    action: "submit-quote", version: 1, locale: "fr",
    sessionToken: randomUUID(), idempotencyKey: randomUUID(),
    serviceKey: null, name: "Camille", email: "camille@example.invalid", phone: "", copy: false,
    project: { projectName: "", description: "Préparer un lancement.", timeline: "soon" },
    context: [], brief: null,
  };
}

test("a quote needs neither an estimate nor a full brief, but does need a real project and contact", () => {
  const input = shortRequest();
  for (const serviceKey of [null, "visual-identity", "digital-communication", "editorial-strategy", "content-creation", "ai-advisory"]) {
    const payload = validateClientBriefPayload({ ...input, serviceKey, price: 500, notification_sent_at: "forged" });
    assert.equal(payload.ok, true);
    assert.equal(payload.value.quote.service_key, serviceKey);
    assert.equal(payload.value.quote.kind, "quote-v1");
    assert.equal("price" in payload.value.quote || "notification_sent_at" in payload.value.quote, false);
  }
  for (const change of [
    { name: " " }, { email: "bad" }, { email: "x@y.io,z@a.io" }, { serviceKey: "audit-advice" },
    { project: { ...input.project, timeline: "fixed" } }, { project: { ...input.project, description: "" } },
    { brief: { mode: "free", references: [], fields: [] } }, { context: [["incomplete"]] },
    { version: 2 }, { copy: "false" }, { website: "spam" },
  ]) assert.equal(validateClientBriefPayload({ ...input, ...change }).ok, false);
});

type Mail = { to: string; key: string; subject: string; text: string };
type Stored = { id: string; payload: Record<string, unknown>; notification_sent_at?: string };

// Unit tests keep persistence and transport separate so a lost email cannot
// accidentally pass as a successful database write (or the reverse).
function receiptStore(input = shortRequest()) {
  const saved: Stored[] = [];
  const messages: Mail[] = [];
  const owner = "owner@example.invalid";
  const run = (change: object = {}, options: object = {}) => {
    const validated = validateClientBriefPayload({ ...input, ...change });
    assert.equal(validated.ok, true);
    return processQuote({
      payload: validated.value, owner, ip: "127.0.0.1",
      digest: (scope: string, str: string) => createHash("sha256").update(scope + str).digest("hex"),
      safeEqual: (a: string, b: string) => a === b,
      limit: async () => true,
      contact: async () => randomUUID(),
      mail: async (message: Mail) => {
        assert.equal(saved.length, 1, "persist before notifying");
        messages.push(message);
      },
      data: {
        rest: async (path: string, opts: { method?: string; body?: string } = {}) => {
          assert.match(path, /^brief_submissions\?/);
          if (!opts.method) return structuredClone(saved);
          const changes = JSON.parse(opts.body!);
          if (opts.method === "POST") {
            assert.match(path, /on_conflict=idempotency_key_hash/);
            saved.push({ id: randomUUID(), ...changes });
          } else {
            assert.equal(opts.method, "PATCH");
            assert.ok(path.includes("id=eq." + saved[0].id));
            Object.assign(saved[0], changes);
          }
          return structuredClone(saved);
        },
      },
      ...options,
    });
  };
  return { run, saved, messages, owner };
}

test("a saved quote survives notification failure, retries only once and never changes on replay", async () => {
  const { run, messages, saved, owner } = receiptStore();
  const first = await run({}, { mail: async () => { throw Error("unreachable"); } });
  assert.equal(first.status, 201);
  assert.equal(first.body.notification, "pending");
  assert.equal(saved.length, 1);
  assert.equal(saved[0].payload.service_key, null);
  assert.equal(saved[0].payload.service_label, "Service à préciser");
  const retry = await run();
  assert.deepEqual(retry.body, { notification: "sent", submissionId: first.body.submissionId });
  assert.equal((await run()).body.submissionId, retry.body.submissionId);
  assert.equal((await run({ name: "Camille modifié" })).status, 409);
  assert.equal((await run({ action: "request-quote-copy" })).status, 422);
  assert.equal(saved.length, 1);
  assert.equal(messages.length, 1);
  assert.equal(messages[0].to, owner);
  assert.equal(messages[0].key, "quote-owner/" + first.body.submissionId);
  assert.doesNotMatch(messages[0].text, /Préparer un lancement/);
});

test("no notification when saving is impossible or when the request exceeds the quota", async () => {
  const { run, saved, messages } = receiptStore();
  assert.equal((await run({}, { limit: async () => false })).status, 429);
  assert.equal((await run({}, { contact: async () => null })).status, 503);
  await assert.rejects(run({}, { data: { rest: async () => { throw Error("offline"); } } }), /offline/);
  assert.equal(saved.length, 0);
  assert.equal(messages.length, 0);
});

test("a copy uses the saved address and requires the current code, without notifying the owner again", async () => {
  const request = { ...shortRequest(), copy: true, locale: "en" };
  const { run, messages, saved } = receiptStore(request);
  await run();
  const verify = (code: string) => run({ action: "confirm-quote-copy", code, email: "other@example.invalid" });
  assert.equal((await verify("000000")).status, 422);
  assert.equal((await run({ action: "request-quote-copy" })).body.copy, "verify");
  const code = messages[1].text.match(/\d{6}/)?.[0];
  assert.ok(code);
  assert.notEqual(saved[0].payload.copy_code_hash, code);
  assert.equal((await verify("000000")).status, 422);
  assert.equal(messages.length, 2);
  saved[0].payload.copy_expiry = 0;
  assert.equal((await verify(code)).status, 422);
  await run({ action: "request-quote-copy" });
  const freshCode = messages[2].text.match(/\d{6}/)?.[0];
  assert.ok(freshCode);
  assert.equal((await verify(freshCode)).body.copy, "sent");
  assert.equal((await verify(freshCode)).body.copy, "sent");
  assert.equal(messages.length, 4);
  assert.equal(messages[3].to, request.email);
  assert.match(messages[3].text, /Préparer un lancement/);
  assert.equal(saved[0].payload.copy_code_hash, null);
  assert.equal(saved[0].payload.copy_nonce, null);
});

test("references stay attached to this visual identity request and are private", async () => {
  const path = randomUUID() + "/" + randomUUID() + ".png";
  const ref = { notes: "Carnet", like: "Formes", avoid: "", images: [{ path, caption: "Le tracé" }] };
  const brief = { mode: "guided", fields: [["Logo", "Oui"]], references: [ref] };
  const change = { serviceKey: "visual-identity", brief };
  const validate = (patch: object) => validateClientBriefPayload({ ...shortRequest(), ...change, ...patch }).ok;
  assert.equal(validate({}), true);
  assert.equal(validate({ serviceKey: "content-creation" }), false);
  assert.equal(validate({ brief: { ...brief, references: [ref, ref] } }), false);
  const { run, saved, messages } = receiptStore();
  const result = await run(change, { instanceForImages: async () => randomUUID() });
  assert.equal(result.body.error, "invalid_asset");
  assert.equal(saved.length, 0);
  assert.equal(messages.length, 0);
});
