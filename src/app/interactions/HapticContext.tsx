import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { scheduleSound, soundPalette, type SoundCue } from "./soundPalette";

// Private build input: six half-second slots, in the listening board order.
const files = import.meta.glob<string>("../../assets/private-gestures*.mp3", { eager: true, import: "default", query: "?url" });
const sampleUrl = files["../../assets/private-gestures.mp3"];
const gestures = {
  open: [0, .82], close: [.5, .69], secondary: [1, .49], primary: [1, .49],
  card: [1.5, .39], select: [2, .28], on: [2, .28], off: [2, .28], success: [2.5, .43],
} as const;
type Gesture = keyof typeof gestures;

type HapticContextValue = {
  playSuccess: () => void;
  enabled: boolean;
  setEnabled: (enabled: boolean) => void;
  toggleEnabled: () => void;
  unlockAudio: () => Promise<boolean>;
  playDropdown: (open: boolean) => void;
};

const STORAGE_KEY = "portfolio-haptics";
const SILENT_ZONE_SELECTOR = "[data-haptic-silent]";
const HapticContext = createContext<HapticContextValue | null>(null);

function readStoredPreference() {
  if (typeof window === "undefined") return true;

  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

export function HapticProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabledState] = useState(readStoredPreference);
  const audioContextRef = useRef<AudioContext | null>(null);
  const enabledRef = useRef(enabled);
  const activeSoundsRef = useRef(new Set<() => void>());
  const requestRef = useRef(0);
  const nextSoundAtRef = useRef(0);
  const activatedRef = useRef(false);

  const samples = useRef<Promise<AudioBuffer | null> | null>(null);
  const loadSamples = (ctx: AudioContext) => {
    if (!sampleUrl) return null;
    return samples.current ??= fetch(sampleUrl).then(r => r.arrayBuffer())
      .then(bytes => ctx.decodeAudioData(bytes)).catch(() => null);
  };

  const getAudioContext = () => {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return null;

    const context = audioContextRef.current ?? new AudioContextConstructor();
    audioContextRef.current = context;
    loadSamples(context);

    return context;
  };

  const resumeAudioContext = async () => {
    if (typeof window === "undefined") return null;

    const context = getAudioContext();
    if (!context) return null;

    if (context.state === "suspended") {
      try {
        await context.resume();
      } catch {
        return null;
      }
    }

    return context.state === "running" ? context : null;
  };

  const unlockAudio = async () => {
    if (!enabled) return false;
    return (await resumeAudioContext()) !== null;
  };

  const setEnabled = (nextEnabled: boolean) => {
    enabledRef.current = nextEnabled;
    requestRef.current++;
    for (const stop of activeSoundsRef.current) stop();
    activeSoundsRef.current.clear();
    nextSoundAtRef.current = 0;
    setEnabledState(nextEnabled);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextEnabled ? "on" : "off");
    } catch {
      // ignore
    }
    if (nextEnabled) playCue("on");
  };

  const playCue = (gesture: Gesture) => {
    if (!activatedRef.current || !enabledRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const request = ++requestRef.current;
    void resumeAudioContext().then(async (context) => {
      const buffer = context && await loadSamples(context);
      if (!context || !enabledRef.current || request !== requestRef.current) return;
      if (buffer) {
        for (const stop of activeSoundsRef.current) stop();
        activeSoundsRef.current.clear();
        const [offset, level] = gestures[gesture];
        const source = context.createBufferSource();
        const gain = context.createGain();
        gain.gain.value = .65 * level;
        source.buffer = buffer;
        source.connect(gain).connect(context.destination);
        const stop = () => source.stop();
        source.onended = () => activeSoundsRef.current.delete(stop);
        activeSoundsRef.current.add(stop);
        // Leave the last 100 ms silent to avoid MP3 pre-echo from the next slot.
        source.start(0, offset, .4);
        return;
      }
      const cue: SoundCue = gesture === "card" ? "secondary" : gesture === "success" ? "on" : gesture;
      const start = Math.max(context.currentTime, nextSoundAtRef.current);
      nextSoundAtRef.current = start + soundPalette[cue].duration;
      const stop = scheduleSound(context, cue, start);
      activeSoundsRef.current.add(stop);
      window.setTimeout(() => activeSoundsRef.current.delete(stop), (start - context.currentTime + soundPalette[cue].duration + .05) * 1000);
    });
  };

  useEffect(() => {
    const selector = "a[href], button, summary, input[type='checkbox'], input[type='radio'], [role='button'], [role='radio'], [role='switch'], [role='tab'], [data-haptic]";
    const isInSilentZone = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest(SILENT_ZONE_SELECTOR));

    const handleClick = (event: MouseEvent) => {
      if (isInSilentZone(event.target)) return;

      const target = event.target instanceof Element ? event.target.closest(selector) : null;
      if (!target) return;

      if (target.closest(":disabled, [aria-disabled='true'], [inert]")) return;
      // The existing WOW badge owns a separate long-press sound.
      if (target.hasAttribute("aria-describedby") && target.getAttribute("aria-describedby") === "hero-wow-hint") return;
      if (target.querySelector("[data-wow-progress]")) return;
      activatedRef.current = true;
      // Only explicit toggles have a voice. Hover, blur and navigation may
      // change the same state, but never cause a second or incidental cue.
      if (target.hasAttribute("aria-expanded") && target.closest("[data-sound-dropdown], [data-sound-trigger]")) {
        playCue(target.getAttribute("aria-expanded") === "true" ? "close" : "open");
        return;
      }
      const explicit = target.getAttribute("data-sound");
      if (explicit === "card") return playCue("card");
      if (explicit === "close") return playCue("close");
      const selection = Boolean(target.closest("[data-sound-dropdown], [data-sound-selections]")) && target.matches("a[href], [role='radio'], [role='tab'], [role='option']");
      if (target.matches("[role='radio'][aria-checked='true'], [role='tab'][aria-selected='true']")) return;
      const languageChoice = target.matches("footer button[aria-pressed]");
      if (languageChoice && target.getAttribute("aria-pressed") === "true") return;
      if (explicit === "primary" || explicit === "select") playCue(explicit);
      else if (selection) playCue("select");
      else if (target.matches("[role='switch'], input[type='checkbox']")) {
        const current = target instanceof HTMLInputElement ? target.checked : target.getAttribute("aria-checked") !== "true";
        playCue(current ? "on" : "off");
      } else if (target.hasAttribute("aria-pressed") && !languageChoice) {
        playCue(target.getAttribute("aria-pressed") === "true" ? "off" : "on");
      } else if (languageChoice || target.matches("[role='radio'], input[type='radio']")) playCue("select");
      else playCue("secondary");
    };

    const handleActivation = () => {
      activatedRef.current = true;
      void unlockAudio();
    };

    document.addEventListener("pointerdown", handleActivation, { passive: true });
    document.addEventListener("keydown", handleActivation);
    // One closest activatable control per native click; keyboard clicks share this path.
    document.addEventListener("click", handleClick, { capture: true, passive: true });
    return () => {
      document.removeEventListener("pointerdown", handleActivation);
      document.removeEventListener("keydown", handleActivation);
      document.removeEventListener("click", handleClick, true);
    };
  }, [enabled]);

  useEffect(() => () => {
    requestRef.current++;
    for (const stop of activeSoundsRef.current) stop();
    activeSoundsRef.current.clear();
  }, []);

  const value = useMemo(
    () => ({
      enabled,
      setEnabled,
      toggleEnabled: () => setEnabled(!enabled),
      unlockAudio,
      playSuccess: () => playCue("success"),
      playDropdown: (open: boolean) => playCue(open ? "open" : "close"),
    }),
    [enabled]
  );

  return <HapticContext.Provider value={value}>{children}</HapticContext.Provider>;
}

export function useHaptics() {
  const context = useContext(HapticContext);
  if (!context) {
    throw new Error("useHaptics must be used within HapticProvider");
  }

  return context;
}

/** For explicit menu actions outside the native click path, e.g. contextmenu. */
export function useDropdownSound() {
  return useHaptics().playDropdown;
}

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}
