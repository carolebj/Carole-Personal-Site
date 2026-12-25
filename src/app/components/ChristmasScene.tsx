import { useInView } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import type { SeasonalFooter } from "../../cms/seasonalFooter";
import panorama from "../../assets/noel/esplanade.webp";
import monument from "../../assets/noel/amazone.webp";
import type { ScenePlayer, Subject } from "./christmasMotion";
import { MediaImage } from "./MediaImage";
import "./ChristmasScene.css";

type Press = {
  id: number | "keyboard";
  timer: number;
  active: boolean;
  x: number;
  y: number;
  target?: ReturnType<ScenePlayer["pick"]>;
};

export default function ChristmasScene({ settings }: { settings?: SeasonalFooter }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language.startsWith("en") ? "en" : "fr";
  const landscape = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const veil = useRef<HTMLCanvasElement>(null);
  const play = useRef<HTMLButtonElement>(null);
  const player = useRef<ScenePlayer | null>(null);
  const press = useRef<Press | null>(null);
  const hint = useRef<HTMLSpanElement>(null);
  const [subject, setSubject] = useState<Subject>("snow");
  const [ready, setReady] = useState(false);
  const near = useInView(landscape, { once: true, margin: "500px 0px" });
  // A closed spring can leave a fraction of the first row in the viewport.
  const visible = useInView(landscape, { margin: "-4px 0px" });

  function endPress(commit: boolean) {
    const current = press.current;
    if (!current) return;
    window.clearTimeout(current.timer);
    press.current = null;
    if (current.active) player.current?.release();
    else if (commit) player.current?.tap(current.target);
  }

  function clearGesture() {
    endPress(false);
    if (hint.current) hint.current.hidden = true;
  }

  useEffect(() => {
    const context = canvas.current?.getContext("2d");
    const overlay = veil.current;
    if (!near || !context || !overlay) return;
    let cancelled = false;
    import("./christmasMotion").then(async ({ createScene }) => {
      const scene = await createScene(context, overlay);
      if (cancelled) return;
      player.current = scene;
      scene.resize();
      setReady(true);
    }).catch(() => {
      // The panorama, monument and greeting stand alone if the motion chunk fails.
    });
    return () => {
      cancelled = true;
      clearGesture();
      player.current?.sync(false, true);
      player.current = null;
    };
  }, [near]);

  useEffect(() => {
    const scene = player.current;
    if (!scene || !ready || !canvas.current) return;
    const observer = new ResizeObserver(scene.resize);
    observer.observe(canvas.current);
    return () => observer.disconnect();
  }, [ready]);

  useEffect(() => {
    const scene = player.current;
    if (!scene || !ready) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      clearGesture();
      scene.sync(visible && !document.hidden, preference.matches);
    };
    sync();
    if (!visible) return;
    if (window.location.hash === "#noel" && document.activeElement?.matches(".christmas-ornament:focus-visible")) {
      play.current?.focus({ preventScroll: true });
    }
    const cancel = () => {
      clearGesture();
      scene.cancel();
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") cancel();
    };
    const wipe = (event: globalThis.PointerEvent) => {
      if (veil.current && !veil.current.hidden) scene.wipe(event.clientX, event.clientY);
    };
    window.addEventListener("pointermove", wipe, { passive: true });
    window.addEventListener("blur", cancel);
    window.addEventListener("keydown", escape);
    preference.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.removeEventListener("blur", cancel);
      window.removeEventListener("pointermove", wipe);
      window.removeEventListener("keydown", escape);
      preference.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [ready, visible]);

  function beginPress(id: Press["id"], x = 0, y = 0) {
    const scene = player.current;
    if (!scene || press.current) return;
    if (hint.current) hint.current.hidden = true;
    // Capture a moving subject on contact, not after it has already driven away.
    const target = id === "keyboard" ? undefined : scene.pick(x, y);
    const current: Press = {
      id, x, y, target, active: false,
      timer: window.setTimeout(() => {
        current.active = true;
        scene.hold();
      }, 320),
    };
    press.current = current;
  }

  function move(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary) return;
    const { clientX, clientY, pointerType } = event;
    const current = press.current;
    if (current && !current.active && Math.hypot(clientX - current.x, clientY - current.y) > 12) {
      endPress(false);
    }
    const hit = player.current?.move(clientX, clientY);
    if (!hit || pointerType === "touch" || press.current || !hint.current || !veil.current?.hidden) return;
    setSubject(hit);
    const bounds = event.currentTarget.getBoundingClientRect();
    hint.current.style.left = (clientX - bounds.left) + "px";
    hint.current.style.top = (clientY - bounds.top) + "px";
    hint.current.dataset.side = clientX > bounds.left + bounds.width / 2 ? "left" : "right";
    hint.current.dataset.above = String(clientY > bounds.bottom - 80);
    hint.current.hidden = false;
  }

  const label = subject === "star" ? "footer.shootStar"
    : subject === "rider" ? "footer.greetRider"
    : subject !== "snow" ? "footer.greetWalker" : "footer.holdForSnow";

  return (
    <div id="noel" className="christmas">
      <div ref={landscape} className="christmas-landscape" aria-hidden="true">
        {near && <>
          <MediaImage src={panorama} alt="" className="absolute inset-0 size-full" />
          <MediaImage src={monument} alt="" className="christmas-monument" />
          <canvas ref={canvas} className="absolute inset-0 size-full" />
        </>}
      </div>
      <p className="christmas-message font-liberation-serif italic">
        {settings?.line1?.[lang]?.trim() || t("footer.christmasLine1")}
        <br />
        {settings?.line2?.[lang]?.trim() || t("footer.christmasLine2")}
      </p>
      {ready && (
        <>
          <button
            type="button"
            ref={play}
            className="christmas-play"
            aria-label={t("footer.playSnow")}
            aria-keyshortcuts="Enter Space Escape"
            onPointerMove={move}
            onPointerLeave={clearGesture}
            onPointerCancel={clearGesture}
            onContextMenu={event => { if (press.current) event.preventDefault(); }}
            onPointerDown={event => {
              if (event.button === 0 && event.isPrimary) {
                beginPress(event.pointerId, event.clientX, event.clientY);
              }
            }}
            onPointerUp={event => {
              if (press.current?.id === event.pointerId) endPress(true);
            }}
            onFocus={event => {
              if (event.currentTarget.matches(":focus-visible")) {
                const panel = event.currentTarget.parentElement;
                panel?.scrollIntoView({ block: panel.clientHeight > window.innerHeight ? "start" : "end", behavior: "instant" });
              }
            }}
            onBlur={clearGesture}
            onKeyDown={event => {
              if (event.key !== " ") return;
              event.preventDefault();
              if (!event.repeat) beginPress("keyboard");
            }}
            onKeyUp={event => {
              if (event.key !== " ") return;
              event.preventDefault();
              if (press.current?.id === "keyboard") endPress(true);
            }}
            onClick={event => {
              // Keyboard Enter and assistive technology send a click with no pointer.
              if (event.detail === 0) player.current?.tap();
            }}
          >
            <span className="christmas-instructions" aria-hidden="true">{t("footer.playSnow")}</span>
          </button>
          <span ref={hint} aria-hidden="true" hidden className="christmas-hint">{t(label)}</span>
          <span className="christmas-touch" aria-hidden="true">{t("footer.touchSnow")}</span>
        </>
      )}
      {near && createPortal(
        <canvas ref={veil} className="christmas-frost" width={1} height={1} hidden aria-hidden="true" />,
        document.body,
      )}
    </div>
  );
}
