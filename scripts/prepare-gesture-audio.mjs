import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

// Provision the mixed sprite only. Never expose its signed source URL to Vite.
const target = new URL("../src/assets/private-gestures.wav", import.meta.url);
const expected = "0d185f1b931754f3283883977bceff4df6690195f6c068175dbfca716c9d5da0";
const source = process.env.GESTURE_AUDIO_URL;
const local = existsSync(target);
if (local || source) {
  let data;
  if (local) {
    data = readFileSync(target);
  } else {
    try {
      const url = new URL(source);
      if (url.protocol !== "https:") throw new Error();
      const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(15000) });
      if (!response.ok) throw new Error();
      data = Buffer.from(await response.arrayBuffer());
    } catch {
      throw new Error("Cannot retrieve gesture audio. Check the private build configuration.");
    }
  }
  if (createHash("sha256").update(data).digest("hex") !== expected) {
    throw new Error("Unexpected gesture audio. Check the approved sprite.");
  }
  if (!local) writeFileSync(target, data, { flag: "wx" });
} else {
  console.warn("No gesture sprite provided; using synthesized feedback.");
}
