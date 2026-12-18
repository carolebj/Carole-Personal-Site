import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

// Only the mixed playback asset is emitted. Never put the build input in Git.
const target = new URL("../src/assets/private-gestures.mp3", import.meta.url);
const expected = "b20b5ae8ace687387b2662ebe3f7d665b61f29415bfd6a97e97996549554bc6b";
const source = process.env.GESTURE_AUDIO_BASE64;
if (source || existsSync(target)) {
  const data = source ? Buffer.from(source, "base64") : readFileSync(target);
  if (createHash("sha256").update(data).digest("hex") !== expected) {
    throw new Error("Unexpected gesture audio. Check the approved sprite.");
  }
  if (source) writeFileSync(target, data);
} else if (process.env.VERCEL_ENV === "production") {
  throw new Error("Production requires the approved gesture audio.");
} else {
  console.warn("No gesture sprite provided; using synthesized feedback.");
}
