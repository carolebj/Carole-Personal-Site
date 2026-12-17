import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

// Provision the mixed sprite only. Never expose its signed source URL to Vite.
const target = new URL("../src/assets/private-gestures.mp3", import.meta.url);
const expected = "d9a62e433078f3107cab43b15109fff478625e2cbf39c731d92aa61dfbb13fdf";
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
