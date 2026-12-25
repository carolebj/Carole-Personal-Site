import { useSeoOverrideState } from "../seo/SeoOverrideContext";
import { ChristmasTrim } from "./ChristmasTrim";
import { usePublicOffers } from "../usePublicOffers";
import {
  ArrowUpIcon,
  EnvelopeIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
} from "@heroicons/react/24/outline";
import { animate, motion, useReducedMotion, type AnimationPlaybackControls } from "motion/react";
import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { Link, SiteLink } from "../routing/LocalizedLink";
import { langLabels, useLang } from "../i18n/LanguageContext";
import { useHaptics } from "../interactions/HapticContext";
import { useTheme } from "../theme/ThemeContext";
import { useSeasonalFooter } from "./ChristmasOrnament";
import ChristmasScene from "./ChristmasScene";

const languages = ["fr", "en"] as const;
const FOOTER_REVEAL_DELAY_MS = 650;
const FOOTER_REVEAL_DEEP_DELAY_MS = 900;
const FOOTER_REVEAL_PEEK_PX = 56;
const FOOTER_REVEAL_INTENT_THRESHOLD = 260;
const FOOTER_REVEAL_INTENT_RESET_MS = 420;
const FOOTER_REVERSE_IDLE_MS = 100;
const SHADER_LONG_PRESS_MS = 320;
const CAROLE_BEHANCE_URL = "https://www.behance.net/caroletonoukouen";
const CAROLE_LINKEDIN_URL = "https://www.linkedin.com/in/caroletonoukouen/";

type SocialLink = {
  label: string;
  href: string;
};

const FOOTER_FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[color:var(--surface-page)]";

function FooterColumn({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`min-w-0 ${className}`.trim()}>
      <h2 className="border-b border-border-subtle pb-3 text-[11px] font-semibold uppercase tracking-[3px] text-text-primary">
        {title}
      </h2>
      <div className="mt-5">{children}</div>
    </div>
  );
}

function FooterLink({ to, children }: { to: string; children: ReactNode }) {
  const className =
    `flex min-h-12 items-center break-words text-[15px] leading-7 text-text-secondary transition-colors hover:text-text-accent ${FOOTER_FOCUS_RING}`;

  return <Link to={to} className={className}>{children}</Link>;
}

function SocialRow({ href, icon, label }: {
  href: string;
  icon: ReactNode;
  label: string;
}) {
  const className =
    `group flex min-h-12 min-w-0 items-center gap-3 text-[15px] leading-7 text-text-secondary transition-colors hover:text-text-accent ${FOOTER_FOCUS_RING}`;

  const content = (
    <>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border-accent-muted bg-surface-accent-muted text-text-accent transition group-hover:border-border-accent group-hover:bg-surface-accent">
        {icon}
      </span>
      <span className="min-w-0 break-words">{label}</span>
    </>
  );

  return <SiteLink href={href} className={className}>{content}</SiteLink>;
}

function socialIconForLabel(label: string) {
  const normalized = label.toLowerCase();
  if (normalized.includes("behance")) {
    return <BehanceMark />;
  }
  if (normalized.includes("linkedin")) {
    return <LinkedInMark />;
  }
  return <EnvelopeIcon className="size-4" />;
}

function BehanceMark() {
  return <span className="text-[11px] font-bold tracking-[0.08em]">Bē</span>;
}

function LinkedInMark() {
  return <span className="text-[11px] font-bold tracking-[0.04em]">in</span>;
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) {
    return null;
  }

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }

  return shader;
}

function FooterShaderCanvas({
  reducedMotion,
  speedMultiplier,
  darkMode,
}: {
  reducedMotion: boolean | null;
  speedMultiplier: number;
  darkMode: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const speedMultiplierRef = useRef(speedMultiplier);
  const darkModeRef = useRef(darkMode);

  useEffect(() => {
    speedMultiplierRef.current = speedMultiplier;
  }, [speedMultiplier]);

  useEffect(() => {
    darkModeRef.current = darkMode;
  }, [darkMode]);

  useEffect(() => {
    if (reducedMotion) {
      return;
    }

    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl", {
      alpha: false,
      antialias: true,
      premultipliedAlpha: false,
    });

    if (!canvas || !gl) {
      return;
    }

    const vertexShader = compileShader(
      gl,
      gl.VERTEX_SHADER,
      `
        attribute vec2 aPosition;
        varying vec2 vUv;

        void main() {
          vUv = aPosition * 0.5 + 0.5;
          gl_Position = vec4(aPosition, 0.0, 1.0);
        }
      `,
    );

    const fragmentShader = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      `
        precision highp float;

        uniform vec2 iResolution;
        uniform float iTime;
        uniform float uDarkMode;
        varying vec2 vUv;

        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);

          float a = hash(i);
          float b = hash(i + vec2(1.0, 0.0));
          float c = hash(i + vec2(0.0, 1.0));
          float d = hash(i + vec2(1.0, 1.0));

          return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
        }

        float fbm(vec2 p) {
          float value = 0.0;
          float amplitude = 0.5;
          for (int i = 0; i < 5; i++) {
            value += amplitude * noise(p);
            p *= 2.02;
            amplitude *= 0.5;
          }
          return value;
        }

        vec3 palette(float t) {
          vec3 cream = vec3(1.0, 0.93, 0.92);
          vec3 blush = vec3(1.0, 0.78, 0.84);
          vec3 coral = vec3(1.0, 0.52, 0.55);
          vec3 peach = vec3(1.0, 0.82, 0.68);
          vec3 violet = vec3(0.58, 0.45, 0.92);
          vec3 lavender = vec3(0.88, 0.80, 1.0);

          vec3 lightColor = mix(cream, blush, smoothstep(0.0, 0.32, t));
          lightColor = mix(lightColor, peach, smoothstep(0.18, 0.52, t) * 0.34);
          lightColor = mix(lightColor, coral, smoothstep(0.36, 0.62, t) * (1.0 - smoothstep(0.58, 0.78, vUv.x)) * 0.72);
          lightColor = mix(lightColor, violet, smoothstep(0.58, 0.96, vUv.x) * smoothstep(0.24, 0.88, t) * 0.68);
          lightColor = mix(lightColor, lavender, smoothstep(0.65, 1.0, vUv.y) * 0.18);

          vec3 darkBg = vec3(0.08, 0.06, 0.05);
          vec3 deepPlum = vec3(0.22, 0.08, 0.15);
          vec3 burgundy = vec3(0.30, 0.08, 0.12);
          vec3 darkWarm = vec3(0.18, 0.10, 0.08);
          vec3 deepViolet = vec3(0.20, 0.12, 0.35);
          vec3 mutedLavender = vec3(0.30, 0.25, 0.40);

          vec3 darkColor = mix(darkBg, deepPlum, smoothstep(0.0, 0.32, t));
          darkColor = mix(darkColor, darkWarm, smoothstep(0.18, 0.52, t) * 0.34);
          darkColor = mix(darkColor, burgundy, smoothstep(0.36, 0.62, t) * (1.0 - smoothstep(0.58, 0.78, vUv.x)) * 0.72);
          darkColor = mix(darkColor, deepViolet, smoothstep(0.58, 0.96, vUv.x) * smoothstep(0.24, 0.88, t) * 0.68);
          darkColor = mix(darkColor, mutedLavender, smoothstep(0.65, 1.0, vUv.y) * 0.18);

          return mix(lightColor, darkColor, uDarkMode);
        }

        void main() {
          vec2 uv = vUv;
          float aspect = iResolution.x / max(iResolution.y, 1.0);
          vec2 p = vec2((uv.x - 0.5) * aspect, uv.y);

          float time = iTime * 0.14;
          // Carry both layers together while their contours evolve at different rates.
          vec2 drift = p - vec2(time * 0.84, time * 0.16);
          vec2 q = vec2(
            fbm(drift * 1.22 + vec2(time * 0.28, -time * 0.28)),
            fbm(drift * 1.08 + vec2(-time * 0.34, time * 0.92))
          );
          vec2 r = vec2(
            fbm(drift * 1.55 + 2.0 * q + vec2(time * 0.62, 0.0)),
            fbm(drift * 1.35 + 1.7 * q + vec2(0.0, -time * 0.48))
          );

          float wave = sin((drift.x + r.x * 0.42) * 4.8 + time * 1.2) * 0.14;
          wave += sin((drift.x - r.y * 0.32) * 8.2 - time * 1.7) * 0.045;
          float arch = -0.44 * (uv.x - 0.5) * (uv.x - 0.5) + 0.22;
          float field = smoothstep(0.08, 1.02, uv.y + wave + arch + (r.x - 0.5) * 0.68);

          vec3 color = palette(field);
          float topLight = smoothstep(0.02, 0.78, uv.y);
          vec3 topTint = mix(vec3(1.0, 0.94, 0.93), vec3(0.06, 0.04, 0.03), uDarkMode);
          color = mix(topTint, color, topLight * 0.95);

          vec3 glowColor = mix(vec3(1.0, 0.92, 0.88), vec3(0.15, 0.08, 0.12), uDarkMode);
          float glow = 0.14 * exp(-3.6 * abs(uv.y - (0.42 + wave * 0.9)));
          color += glowColor * glow * 0.55;
          float mist = smoothstep(0.32, 0.76, mix(r.y, q.x, 0.36));
          vec3 plume = mix(vec3(0.91, 0.36, 0.51), vec3(0.72, 0.38, 0.59), uDarkMode);
          color = mix(color, plume, mist * topLight * 0.32);

          float grain = hash(uv * iResolution.xy + iTime * 14.0) - 0.5;
          float grainStrength = mix(0.014, 0.006, uDarkMode);
          color += grain * grainStrength;

          vec3 finalTint = mix(vec3(1.0, 0.91, 0.92), vec3(0.10, 0.06, 0.08), uDarkMode);
          float tintStrength = mix(0.14, 0.08, uDarkMode);
          color = mix(color, finalTint, tintStrength);

          gl_FragColor = vec4(color, 1.0);
        }
      `,
    );

    if (!vertexShader || !fragmentShader) {
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      return;
    }

    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      return;
    }

    const buffer = gl.createBuffer();
    const positionLocation = gl.getAttribLocation(program, "aPosition");
    const resolutionLocation = gl.getUniformLocation(program, "iResolution");
    const timeLocation = gl.getUniformLocation(program, "iTime");
    const darkModeLocation = gl.getUniformLocation(program, "uDarkMode");

    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );

    let animationFrame = 0;
    let lastFrameAt = performance.now();
    let shaderTime = 0;
    let speed = speedMultiplierRef.current;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.floor(rect.width * pixelRatio));
      const height = Math.max(1, Math.floor(rect.height * pixelRatio));
      if (canvas.width === width && canvas.height === height) return;
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const render = () => {
      const now = performance.now();
      const delta = Math.min(0.05, (now - lastFrameAt) / 1000);
      lastFrameAt = now;
      const target = speedMultiplierRef.current;
      speed += (target - speed) * (1 - Math.exp(-delta * (target > speed ? 6 : 2.8)));
      shaderTime += reducedMotion ? 0 : delta * speed;

      gl.useProgram(program);
      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
      gl.uniform1f(timeLocation, shaderTime);
      gl.uniform1f(darkModeLocation, darkModeRef.current ? 1.0 : 0.0);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(positionLocation);
      gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (!reducedMotion) {
        animationFrame = window.requestAnimationFrame(render);
      }
    };

    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    render();

    return () => {
      window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    return (
      <div
        aria-hidden
        className="absolute inset-0 h-full w-full bg-[linear-gradient(135deg,#ffd9e4_0%,#fff3ee_38%,#ffdcbd_72%,#f7f6f4_100%)] dark:bg-[linear-gradient(135deg,#2a1a22_0%,#1a1413_45%,#211a19_100%)]"
      />
    );
  }

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}

export default function Footer() {
  const { t } = useTranslation();
  const { lang, setLang } = useLang();
  const canSwitchLanguage = useSeoOverrideState()?.bilingual !== false;
  const { enabled: hapticsEnabled, toggleEnabled: toggleHaptics } = useHaptics();
  const { resolvedTheme } = useTheme();
  const shouldReduceMotion = useReducedMotion();
  const { siteData, seasonal, christmas } = useSeasonalFooter();
  const { hash, key } = useLocation();
  const year = new Date().getFullYear();
  const footerRef = useRef<HTMLElement>(null);
  const shaderSectionRef = useRef<HTMLElement>(null);
  const returnTimeoutRef = useRef<number | undefined>(undefined);
  const returnAnimationRef = useRef<AnimationPlaybackControls | null>(null);
  const scheduleReturnRef = useRef<(delay?: number) => void>(() => undefined);
  const cancelReturnRef = useRef<() => void>(() => undefined);
  const revealIntentRef = useRef(0);
  const revealIntentResetRef = useRef<number | undefined>(undefined);
  const revealUnlockedUntilRef = useRef(0);
  const lastTouchYRef = useRef<number | null>(null);
  const longPressTimeoutRef = useRef<number | undefined>(undefined);
  const isShaderPressingRef = useRef(false);
  const isShaderHoveredRef = useRef(false);
  const isReturningRef = useRef(false);
  const [isShaderHovered, setIsShaderHovered] = useState(false);
  const [isShaderAccelerated, setIsShaderAccelerated] = useState(false);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });

  const socialLinks = useMemo((): SocialLink[] => {
    const contactLink: SocialLink = {
      label: t("footer.contactEmail"),
      href: "/contact",
    };

    const cmsLinks: SocialLink[] =
      siteData?.socialLinks
        ?.filter((link) => link.label && link.url && !link.label.toLowerCase().includes("instagram"))
        .map((link) => ({
          label: link.label!,
          href: link.url!,
        })) ?? [];

    if (cmsLinks.length > 0) {
      const linkedinLink = cmsLinks.find((link) =>
        link.label.toLowerCase().includes("linkedin"),
      ) ?? {
        label: t("footer.linkedin"),
        href: siteData?.linkedin || CAROLE_LINKEDIN_URL,
      };
      const behanceLink = cmsLinks.find((link) =>
        link.label.toLowerCase().includes("behance"),
      ) ?? {
        label: t("footer.behance"),
        href: siteData?.behance || CAROLE_BEHANCE_URL,
      };
      const otherLinks = cmsLinks.filter((link) => {
        const label = link.label.toLowerCase();
        return !label.includes("linkedin") && !label.includes("behance");
      });
      return [
        linkedinLink,
        behanceLink,
        ...otherLinks,
        contactLink,
      ];
    }

    const flatLinks: SocialLink[] = [
      {
        label: t("footer.linkedin"),
        href: siteData?.linkedin || CAROLE_LINKEDIN_URL,
      },
      {
        label: t("footer.behance"),
        href: siteData?.behance || CAROLE_BEHANCE_URL,
      },
    ].filter((link): link is SocialLink => link !== null);

    return flatLinks.concat([contactLink]);
  }, [siteData, t]);

  const serviceLinks = usePublicOffers().map(item => ({
    label: `${item.title} ${item.accent}`.trim(),
    href: `/services/${item.slug}`,
  }));

  useEffect(() => {
    const getFooterRestY = () => {
      const footer = footerRef.current;
      if (!footer) return null;
      // Rounding top and height independently can leave a visible strip of the next scene.
      return Math.max(0, Math.floor(footer.getBoundingClientRect().bottom + window.scrollY - window.innerHeight));
    };

    const heldOpen = () => isShaderHoveredRef.current || isShaderPressingRef.current ||
      shaderSectionRef.current?.querySelector(":focus-visible");

    const returnToFooter = (force = false) => {
      const restY = getFooterRestY();
      if (
        restY === null ||
        window.scrollY <= restY + 2 ||
        (!force && heldOpen())
      ) {
        return;
      }

      returnAnimationRef.current?.stop();
      isReturningRef.current = true;
      if (shouldReduceMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        window.scrollTo({ top: restY, behavior: "instant" });
        isReturningRef.current = false;
        return;
      }

      returnAnimationRef.current = animate(window.scrollY, restY, {
        type: "spring",
        stiffness: 270,
        damping: 36,
        mass: 0.72,
        restDelta: 0.35,
        restSpeed: 10,
        onUpdate: (latest) => window.scrollTo(0, latest),
        onComplete: () => {
          window.scrollTo({ top: restY, behavior: "instant" });
          isReturningRef.current = false;
        },
      });
    };

    // A direct visit or touch gesture needs a little time to find the scene.
    // Ordinary scrolling retains the same timed return as the original shader.
    let graceUntil = 0;
    const scheduleReturn = (delay = FOOTER_REVEAL_DELAY_MS) => {
      window.clearTimeout(returnTimeoutRef.current);
      if (isReturningRef.current || heldOpen()) return;
      returnTimeoutRef.current = window.setTimeout(returnToFooter, Math.max(delay, graceUntil - performance.now()));
    };
    scheduleReturnRef.current = scheduleReturn;

    const handleScroll = () => {
      if (isReturningRef.current || isShaderHoveredRef.current) return;
      const restY = getFooterRestY();
      if (restY !== null && window.scrollY > restY + 2) {
        const revealDepth = window.scrollY - restY;
        scheduleReturn(
          revealDepth > window.innerHeight * 0.18
            ? FOOTER_REVEAL_DEEP_DELAY_MS
            : FOOTER_REVEAL_DELAY_MS,
        );
      }
    };

    let reverseIdleTimer: number | undefined;
    const cancelReturn = () => {
      window.clearTimeout(returnTimeoutRef.current);
      window.clearTimeout(reverseIdleTimer);
      if (isReturningRef.current) {
        returnAnimationRef.current?.stop();
        isReturningRef.current = false;
      }
    };

    cancelReturnRef.current = cancelReturn;

    // A single large delta can start above the footer and cross its entire
    // lower edge. Only the part past that edge should meet resistance.
    const resist = (restY: number, delta: number, touch: boolean) => {
      const remaining = restY - window.scrollY;
      if (
        delta <= 0 || delta <= remaining ||
        remaining < -FOOTER_REVEAL_PEEK_PX - 2 ||
        performance.now() < revealUnlockedUntilRef.current
      ) return false;

      window.clearTimeout(revealIntentResetRef.current);
      revealIntentRef.current += Math.min(delta - Math.max(0, remaining), touch ? 80 : 100);
      const progress = Math.min(1, revealIntentRef.current / FOOTER_REVEAL_INTENT_THRESHOLD);
      window.scrollTo(0, restY + FOOTER_REVEAL_PEEK_PX * progress);
      if (progress === 1) {
        revealIntentRef.current = 0;
        revealUnlockedUntilRef.current = performance.now() + (touch ? 900 : 700);
      } else {
        revealIntentResetRef.current = window.setTimeout(() => {
          revealIntentRef.current = 0;
          scheduleReturn();
        }, FOOTER_REVEAL_INTENT_RESET_MS);
      }
      return true;
    };

    const reverse = () => {
      graceUntil = 0;
      window.clearTimeout(revealIntentResetRef.current);
      revealIntentRef.current = 0;
      revealUnlockedUntilRef.current = 0;
    };

    const handleWheelIntent = (event: WheelEvent) => {
      if (event.ctrlKey || event.deltaY === 0 || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      const restY = getFooterRestY();
      if (restY === null) return;
      const delta = event.deltaY * (event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16
        : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? window.innerHeight : 1);
      if (window.scrollY + Math.max(0, delta) < restY - 2 && !isReturningRef.current) return;

      cancelReturn();
      if (delta < 0) {
        // Never cancel the browser's native return, including trackpad momentum.
        reverse();
        if (window.scrollY > restY + 2) {
          reverseIdleTimer = window.setTimeout(() => returnToFooter(true), FOOTER_REVERSE_IDLE_MS);
        }
        return;
      }
      graceUntil = 0;
      if (event.cancelable && resist(restY, delta, false)) {
        event.preventDefault();
      } else if (window.scrollY > restY + 2) {
        scheduleReturn(delta > 28 ? FOOTER_REVEAL_DEEP_DELAY_MS : FOOTER_REVEAL_DELAY_MS);
      }
    };

    let returningByTouch = false;
    const handleTouchStart = (event: TouchEvent) => {
      cancelReturn();
      returningByTouch = false;
      lastTouchYRef.current = event.touches.length === 1 ? event.touches[0].clientY : null;
    };

    const handleTouchMove = (event: TouchEvent) => {
      const currentY = event.touches[0]?.clientY;
      const previousY = lastTouchYRef.current;
      if (event.touches.length !== 1 || previousY === null) return;
      lastTouchYRef.current = currentY;
      const delta = previousY - currentY;
      const restY = getFooterRestY();
      if (restY === null || !delta) return;
      cancelReturn();
      returningByTouch = delta < 0;
      if (returningByTouch) reverse();
      else if (event.cancelable && resist(restY, delta, true)) event.preventDefault();
    };

    const handleTouchEnd = () => {
      lastTouchYRef.current = null;
      revealIntentRef.current = 0;
      const bottom = shaderSectionRef.current?.getBoundingClientRect().bottom;
      if (christmas && !returningByTouch && bottom && bottom <= window.innerHeight + 4) {
        graceUntil = performance.now() + 5000;
      }
      scheduleReturn();
    };

    // Fonts and content above a direct #noel visit can settle after the router
    // has scrolled. Hold the bottom only until the visitor takes control.
    const anchor = new AbortController();
    if (christmas && hash === "#noel") {
      graceUntil = performance.now() + 7500;
      const align = new ResizeObserver(() => {
        if (anchor.signal.aborted || window.location.hash !== "#noel") return;
        cancelReturn();
        shaderSectionRef.current?.scrollIntoView({ block: "end", behavior: "instant" });
        scheduleReturn();
      });
      align.observe(document.body);
      const settle = window.setTimeout(() => anchor.abort(), 2500);
      anchor.signal.addEventListener("abort", () => window.clearTimeout(settle), { once: true });
      anchor.signal.addEventListener("abort", () => align.disconnect(), { once: true });
      for (const event of ["wheel", "pointerdown", "keydown", "touchstart"]) {
        window.addEventListener(event, () => anchor.abort(), { passive: true, signal: anchor.signal });
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("wheel", handleWheelIntent, { passive: false });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("touchcancel", handleTouchEnd, { passive: true });
    window.addEventListener("blur", handleShaderPointerLeave);

    return () => {
      anchor.abort();
      cancelReturn();
      window.clearTimeout(longPressTimeoutRef.current);
      window.clearTimeout(revealIntentResetRef.current);
      scheduleReturnRef.current = () => undefined;
      cancelReturnRef.current = () => undefined;
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("wheel", handleWheelIntent);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchEnd);
      window.removeEventListener("blur", handleShaderPointerLeave);
    };
  }, [shouldReduceMotion, christmas, hash, key]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: shouldReduceMotion ? "auto" : "smooth" });
  };

  const resetShaderReturnTimer = () => {
    window.clearTimeout(returnTimeoutRef.current);
    if (!isShaderPressingRef.current && !isShaderHoveredRef.current) {
      scheduleReturnRef.current();
    }
  };

  const handleShaderPointerMove = (event: PointerEvent<HTMLElement>) => {
    const section = shaderSectionRef.current;
    if (!section || !event.isPrimary || event.pointerType === "touch") return;
    isShaderHoveredRef.current = true;
    if (isReturningRef.current) cancelReturnRef.current();
    else window.clearTimeout(returnTimeoutRef.current);
    if (christmas) return;
    const rect = section.getBoundingClientRect();
    setTooltipPosition({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    });
    setIsShaderHovered(true);
  };

  const handleShaderPointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0 || !event.isPrimary) return;
    cancelReturnRef.current();
    isShaderPressingRef.current = true;
    if (christmas) return;
    window.clearTimeout(returnTimeoutRef.current);
    window.clearTimeout(longPressTimeoutRef.current);
    longPressTimeoutRef.current = window.setTimeout(() => {
      setIsShaderAccelerated(true);
    }, SHADER_LONG_PRESS_MS);
  };

  const endShaderLongPress = () => {
    isShaderPressingRef.current = false;
    window.clearTimeout(longPressTimeoutRef.current);
    setIsShaderAccelerated(false);
    resetShaderReturnTimer();
  };

  const handleShaderPointerLeave = () => {
    isShaderPressingRef.current = false;
    isShaderHoveredRef.current = false;
    window.clearTimeout(longPressTimeoutRef.current);
    setIsShaderHovered(false);
    setIsShaderAccelerated(false);
    scheduleReturnRef.current(FOOTER_REVEAL_DEEP_DELAY_MS);
  };

  return (
    <div>
      <footer
        ref={footerRef}
        className="relative border-t border-border-subtle bg-surface-page"
      >
        <div className="mx-auto max-w-[1680px] px-6 pb-12 pt-16 sm:px-8 lg:px-12 lg:pb-12 lg:pt-20 xl:px-16">
          <div className="grid grid-cols-1 gap-12 min-[480px]:grid-cols-2 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-12 xl:gap-x-12">
            <div className="min-w-0 min-[480px]:col-span-2 lg:col-span-12 xl:col-span-4">
              <p className="font-serif text-[clamp(2.35rem,3.2vw,3.35rem)] italic leading-none tracking-[-0.01em] text-text-primary">
                Carole T.
              </p>
              <p className="mt-4 text-[11px] font-semibold uppercase tracking-[3px] text-text-accent">
                {t("footer.role")}
              </p>
              <p className="mt-5 max-w-[22rem] text-[15px] leading-7 text-text-secondary">
                {t("footer.tagline")}
              </p>
              <span className="mt-8 block h-px w-14 bg-border-accent" />
              <div className="mt-7 flex flex-wrap items-center gap-3 [--focus-ring:var(--text-accent)]">
                <div role="group" aria-label={t("nav.language")} className="inline-flex rounded-full border border-border-subtle p-0.5">
                  {languages.map((language) => (
                    <button
                      key={language}
                      type="button"
                      lang={language}
                      disabled={!canSwitchLanguage && lang !== language}
                      onClick={() => setLang(language)}
                      aria-pressed={lang === language}
                      className={`inline-flex min-h-11 items-center justify-center px-3 text-xs font-semibold transition-colors disabled:opacity-50 first:rounded-l-full last:rounded-r-full focus-visible:z-10 ${FOOTER_FOCUS_RING} ${lang === language
                        ? "bg-surface-accent text-text-accent"
                        : "text-text-secondary hover:bg-surface-accent-muted hover:text-text-accent"}`}
                    >
                      {langLabels[language]}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={toggleHaptics}
                  data-haptic-silent="true"
                  className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-border-subtle px-3 text-xs font-semibold text-text-secondary transition-colors hover:border-border-accent hover:text-text-accent ${FOOTER_FOCUS_RING}`}
                >
                  {hapticsEnabled ? (
                    <SpeakerWaveIcon className="size-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <SpeakerXMarkIcon className="size-4 shrink-0" aria-hidden="true" />
                  )}
                  {t(hapticsEnabled ? "footer.muteSound" : "footer.enableSound")}
                </button>
              </div>
            </div>

            <FooterColumn
              title={t("footer.navTitle")}
              className="md:col-span-1 lg:col-span-6 xl:col-span-2"
            >
              <ul className="space-y-2">
                <li>
                  <FooterLink to="/">{t("nav.home")}</FooterLink>
                </li>
                <li>
                  <FooterLink to="/about">{t("nav.about")}</FooterLink>
                </li>
                <li>
                  <FooterLink to="/services">{t("nav.services")}</FooterLink>
                </li>
                <li>
                  <FooterLink to="/carnet/outils-inspirations">{t("nav.carnet")}</FooterLink>
                </li>
              </ul>
            </FooterColumn>

            <FooterColumn
              title={t("footer.servicesTitle")}
              className="md:col-span-1 lg:col-span-6 xl:col-span-2"
            >
              <ul className="space-y-2">
                {serviceLinks.map((link) => (
                  <li key={link.href}>
                    <FooterLink to={link.href}>{link.label}</FooterLink>
                  </li>
                ))}
              </ul>
            </FooterColumn>

            <FooterColumn
              title={t("footer.carnetTitle")}
              className="md:col-span-1 lg:col-span-6 xl:col-span-2"
            >
              <ul className="space-y-2">
                <li>
                  <FooterLink to="/carnet/outils-inspirations">
                    {t("nav.toolsAndInspirations")}
                  </FooterLink>
                </li>
                <li>
                  <FooterLink to="/carnet/lectures-references">
                    {t("nav.readingsAndReferences")}
                  </FooterLink>
                </li>
              </ul>
            </FooterColumn>

            <FooterColumn
              title={t("footer.socialTitle")}
              className="min-[480px]:col-span-1 lg:col-span-6 xl:col-span-2"
            >
              <ul className="space-y-4">
                {socialLinks.map((link) => (
                  <li key={`${link.label}-${link.href}`}>
                    <SocialRow
                      href={link.href}
                      icon={socialIconForLabel(link.label)}
                      label={link.label}
                    />
                  </li>
                ))}
              </ul>
            </FooterColumn>
          </div>

          <div className={`relative flex flex-col gap-4 border-t border-border-subtle pt-7 sm:flex-row sm:items-center sm:justify-between ${christmas ? "mt-[5rem] lg:mt-28" : "mt-14"}`}>
            {christmas && (
              <Link
                to="#noel"
                className="christmas-ornament absolute bottom-full left-1/2 w-28 -translate-x-1/2 rounded-lg focus-visible:outline-offset-2 lg:w-40"
                aria-label={t("footer.visitSnow")}
                title={t("footer.visitSnow")}
              >
                <ChristmasTrim motif="snowman" className="!relative w-full" />
              </Link>
            )}
            <p className="text-[11px] font-semibold uppercase tracking-[2.5px] text-text-muted">
              © {year} {t("footer.copyright")}
            </p>
            <button
              type="button"
              onClick={scrollToTop}
              className={`inline-flex min-h-12 items-center gap-2 text-[11px] font-semibold uppercase tracking-[2.5px] text-text-muted transition-colors hover:text-text-accent active:scale-[0.96] ${FOOTER_FOCUS_RING}`}
            >
              {t("footer.backToTop")}
              <ArrowUpIcon className="size-4" />
            </button>
          </div>
        </div>
      </footer>

      <section
        ref={shaderSectionRef}
        aria-hidden={christmas ? undefined : true}
        className={christmas ? "relative overflow-hidden" : "relative h-[clamp(16rem,32vh,22rem)] overflow-hidden border-t border-border-accent-muted"}
        onFocusCapture={() => cancelReturnRef.current()}
        onBlurCapture={() => scheduleReturnRef.current(FOOTER_REVEAL_DEEP_DELAY_MS)}
        onPointerEnter={christmas ? undefined : handleShaderPointerMove}
        onPointerMove={handleShaderPointerMove}
        onPointerDown={handleShaderPointerDown}
        onPointerUp={endShaderLongPress}
        onPointerCancel={endShaderLongPress}
        onPointerLeave={handleShaderPointerLeave}
      >
        {christmas ? (
          <ChristmasScene settings={seasonal} />
        ) : (
          <>
            <FooterShaderCanvas
              reducedMotion={shouldReduceMotion}
              speedMultiplier={isShaderAccelerated ? 4.8 : 0.72}
              darkMode={resolvedTheme === "dark"}
            />

            <svg
              className="pointer-events-none absolute inset-x-0 top-[32%] z-[2] h-[8rem] w-full opacity-70"
              viewBox="0 0 1200 72"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0 60 C190 76, 300 58, 430 28 C530 -2, 620 88, 735 40 C850 -8, 940 8, 1040 46 C1108 72, 1154 54, 1200 38"
                fill="none"
                stroke="rgba(255,255,255,0.78)"
                strokeWidth="1.15"
              />
            </svg>

            <svg
              className="pointer-events-none absolute inset-x-0 top-[26%] z-[2] h-[7rem] w-full opacity-35"
              viewBox="0 0 1200 72"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M0 30 C165 82, 310 52, 468 20 C620 -10, 704 78, 860 44 C1000 14, 1084 38, 1200 20"
                fill="none"
                stroke="rgba(255,255,255,0.58)"
                strokeWidth="0.9"
              />
            </svg>

            <div className="relative z-[3] flex h-full items-center px-6 sm:px-10 lg:px-16">
              <motion.div
                className="relative mx-auto w-full max-w-[1680px]"
                initial={false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <svg
                  className="absolute -top-7 left-[min(100%,20rem)] size-5 text-text-accent/35"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 0l2.2 7.8L22 10l-7.8 2.2L12 20l-2.2-7.8L2 10l7.8-2.2L12 0z" />
                </svg>
                <p className="font-serif text-[clamp(1.45rem,2.5vw,2.25rem)] italic leading-[1.2] tracking-[-0.01em] text-text-primary drop-shadow-[0_2px_18px_rgba(255,255,255,0.45)]">
                  {t("footer.overscrollLine1")}
                  <br />
                  {t("footer.overscrollLine2")}
                </p>
              </motion.div>
            </div>

            <motion.div
              className="pointer-events-none absolute left-0 top-0 z-[4] hidden rounded-md border border-white/70 bg-white/88 px-4 py-2 text-[13px] font-semibold tracking-[-0.01em] text-[#1c1b1b] shadow-[0_16px_36px_rgba(28,27,27,0.16)] backdrop-blur-md md:block"
              animate={{
                opacity: isShaderHovered ? 1 : 0,
                scale: isShaderAccelerated ? 1.04 : 1,
                x: tooltipPosition.x + 28,
                y: tooltipPosition.y > 112 ? tooltipPosition.y - 62 : tooltipPosition.y + 24,
              }}
              transition={{
                opacity: { duration: 0.16 },
                scale: { type: "spring", stiffness: 420, damping: 30 },
                x: { type: "spring", stiffness: 520, damping: 38, mass: 0.35 },
                y: { type: "spring", stiffness: 520, damping: 38, mass: 0.35 },
              }}
            >
              {t("footer.holdToAccelerate")}
            </motion.div>
          </>
        )}
      </section>
    </div>
  );
}
