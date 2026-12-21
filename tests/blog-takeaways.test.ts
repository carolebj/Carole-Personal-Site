import assert from "node:assert/strict";
import test from "node:test";
import { timingSafeEqual } from "node:crypto";
import worker from "../cloudflare/translate-worker/src/index.js";
import { validPoints } from "../cloudflare/translate-worker/src/takeaways.js";

test("Le résumé refuse les réponses vides, répétées, trop longues ou incomplètes", () => {
  for (const bad of [null, [], ["a","b"], ["a","a","b"], ["a","b"," "], ["a","b","c".repeat(451)]]) {
    assert.equal(validPoints(bad), false);
  }
});

test("Worker protégé, résumé structuré, échec sans fuite et traduction préservée", async t => {
  Object.defineProperty(crypto.subtle, "timingSafeEqual", { value: timingSafeEqual, configurable:true });
  t.after(() => Reflect.deleteProperty(crypto.subtle, "timingSafeEqual"));
  const env = { TRANSLATE_WORKER_TOKEN:"test", OPENAI_API_KEY:"test", CLOUDFLARE_ACCOUNT_ID:"test", AI_GATEWAY_SLUG:"test" };
  const send = (body:object, token="test") => worker.fetch(new Request("https://worker.invalid", {
    method:"POST", headers:{"Content-Type":"application/json", Authorization:"Bearer "+token},body:JSON.stringify(body)
  }),env);
  const body = { task:"blogTakeaways", article:"Article ".repeat(1200) };
  const points = ["Une idée","Une autre idée","Une troisième idée"];
  let output = JSON.stringify({points});
  const calls: any[] = [];
  t.mock.method(globalThis,"fetch",async (_url,options) => {
    calls.push(JSON.parse(options.body));
    return Response.json({output:[{content:[{type:"output_text",text:output}]}]});
  });
  assert.equal((await send(body,"nope")).status,401);
  assert.equal((await send({...body,article:"x".repeat(40001)})).status,400);
  assert.equal(calls.length,0);
  assert.deepEqual(await (await send(body)).json(),{points});
  assert.equal(calls[0].store,false);
  assert.equal(calls[0].text.format.strict,true);
  assert.equal(calls[0].input,body.article.trim());
  output="résultat incomplet";
  const failure=await send(body);
  assert.equal(failure.status,502);
  assert.ok(!(await failure.text()).includes(output));
  output="Hello";
  assert.deepEqual(await (await send({text:"Bonjour"})).json(),{translation:"Hello"});
});
