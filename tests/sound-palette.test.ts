import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { soundPalette, SOUND_LEVEL } from "../src/app/interactions/soundPalette.ts";

test("synthesized fallback retains bounded headroom", () => {
  assert.deepEqual(Object.keys(soundPalette), ["primary", "secondary", "select", "open", "close", "on", "off"]);
  assert.equal(SOUND_LEVEL, .35);
  for (const spec of Object.values(soundPalette)) {
    assert.ok(spec.duration <= .11);
    assert.ok((spec.notes.reduce((sum, note) => sum + note.gain, 0) + spec.noise) * SOUND_LEVEL < .05);
  }
  assert.equal(soundPalette.primary.notes[0].f, 275);
  assert.equal(soundPalette.select.notes[0].f, 590);
  assert.ok(soundPalette.on.notes[1].f > soundPalette.on.notes[0].f);
  assert.ok(soundPalette.off.notes[1].f < soundPalette.off.notes[0].f);
});

test("dropdown cues belong to clicks, never to hover-driven state changes", () => {
  const source = readFileSync(new URL("../src/app/interactions/HapticContext.tsx", import.meta.url), "utf8");
  assert.ok(!source.includes('addEventListener("pointerover"'));
  assert.ok(!source.includes('play("click")'));
  assert.ok(source.includes('getAttribute("data-sound")'));
  assert.ok(source.includes('request !== requestRef.current'));
  assert.ok(source.includes('if (nextEnabled) playCue("on")'));
  assert.ok(source.includes('getItem(STORAGE_KEY) !== "off"'));
  assert.ok(source.includes('else playCue("secondary")'));
  assert.ok(source.includes('target.hasAttribute("aria-expanded")'));
  assert.ok(source.includes('target.getAttribute("aria-expanded") === "true" ? "close" : "open"'));
  assert.doesNotMatch(source, /HOVER_GAIN|pendingTransitionsRef|previous\.current !== open/);
  assert.ok(soundPalette.open.notes[0].end > soundPalette.open.notes[0].f);
  assert.ok(soundPalette.close.notes[0].end < soundPalette.close.notes[0].f);
  assert.ok(!source.includes('SOUND_CADENCE_MS'));
});
