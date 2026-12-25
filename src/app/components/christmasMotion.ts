import { createStorm } from "./christmasStorm";
import taxi from "../../assets/noel/zem.webp";
import woman from "../../assets/noel/passante.webp";
import man from "../../assets/noel/passant.webp";

// All positions use the panorama's intrinsic coordinates. The mobile crop moves
// the whole stage, so the light sources, kerb and moon never drift apart.
const WIDTH = 2172;
const HEIGHT = 724;
const TAU = Math.PI * 2;
const stars = [[770, 165], [1379, 86]];

type Point = { x: number; y: number };
type Gust = Point & { dx: number; dy: number };
export type Subject = "snow" | "star" | "rider" | "woman" | "man";
type Target = Point & { subject: Subject };
type Surprise = Target & { age: number };
type Context = CanvasRenderingContext2D;
type Sprite = HTMLImageElement | null;

async function loadSprite(url: string): Promise<Sprite> {
  const image = new Image();
  image.src = url;
  try { await image.decode(); return image; }
  catch { return null; }
}

function glow(ctx: Context, x: number, y: number, width: number, height: number, strength: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(width, height);
  const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  light.addColorStop(0, "#fff5ad");
  light.addColorStop(0.25, "#ffb445a0");
  light.addColorStop(1, "#ff7a1900");
  ctx.globalAlpha *= strength;
  ctx.fillStyle = light;
  ctx.fillRect(-1, -1, 2, 2);
  ctx.restore();
}

// The original frames have uneven spacing. Anchor each by its torso, not
// its bounding box: the reaching hand and foot change the width of a stride.
const dress = [[0, 153, 324], [324, 433, 554], [554, 705, 820], [820, 972, 1084],
  [1084, 1245, 1416], [1416, 1516, 1654], [1654, 1790, 1920], [1920, 2058, 2172]];
const shirt = [[0, 225, 440], [440, 586, 760], [760, 911, 1065],
  [1065, 1263, 1500], [1500, 1630, 1810], [1810, 1980, 2172]];

function pedestrian(time: number, far: boolean) {
  const phase = far ? (time / 10 + 0.6) % 1 : (time / 15 + 0.36) % 1;
  return {
    phase,
    x: far ? 2200 - 435 * phase : 615 + 888 * phase,
    y: (far ? 589 : 605) - phase * 14,
    height: (far ? 83 : 116) * (1 - 0.22 * phase),
    opacity: Math.min(1, phase * 14, (1 - phase) * 10),
  };
}

function walker(ctx: Context, image: Sprite, time: number, far: boolean, hop: number) {
  if (!image) return;
  const { x, y, height, phase, opacity } = pedestrian(time, far);
  const frames = far ? shirt : dress;
  const stride = phase * (far ? 7 : 11);
  const [left, center, right] = frames[Math.floor(stride * frames.length) % frames.length];
  const top = far ? 42 : 56;
  const base = far ? 666 : 632;
  const scale = height / (base - top);
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(x, y);
  ctx.scale(far ? -scale : scale, scale);
  ctx.fillStyle = "#37071f80";
  ctx.beginPath();
  ctx.ellipse(0, 0, 160, 12, 0, 0, TAU);
  ctx.fill();
  ctx.translate(0, -hop / scale);
  const ratio = image.naturalWidth / WIDTH;
  ctx.drawImage(image, left * ratio, top * ratio, (right - left) * ratio, (base - top) * ratio,
    left - center, top - base, right - left, base - top);
  ctx.restore();
}

function rider(time: number) {
  // Reverse only while completely outside the frame, after a short break.
  const leg = (time + 7.3) / 14;
  const direction = Math.floor(leg) % 2 ? -1 : 1;
  const distance = (leg % 1) * 14 * 213;
  const x = direction === 1 ? distance - 195 : WIDTH + 195 - distance;
  const y = 698 + Math.sin(distance / 31) * 0.75;
  return { x, y, direction, distance };
}

function ride(ctx: Context, image: Sprite, time: number, hop: number) {
  if (!image) return;
  const { x, y, direction, distance } = rider(time);
  if (distance > WIDTH + 620) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(direction, 1);
  ctx.rotate(-hop / 200);
  ctx.fillStyle = "#2c021ba8";
  ctx.beginPath();
  ctx.ellipse(-2, 0, 131, 6, 0, 0, TAU);
  ctx.fill();
  // Low rippled reflection on the wet asphalt follows the wheels.
  ctx.save();
  ctx.scale(1, -0.42);
  ctx.globalAlpha = 0.29;
  ctx.drawImage(image, -141, -188, 282, 188);
  ctx.restore();
  ctx.globalCompositeOperation = "screen";
  glow(ctx, 198, -2, 215, 16, 0.96);
  glow(ctx, 92, 8, 58, 17, 0.65);
  glow(ctx, -114, -4, 46, 8, 0.38);
  ctx.fillStyle = "#ffcf671c";
  ctx.beginPath();
  ctx.moveTo(76, -96);
  ctx.lineTo(410, -3);
  ctx.lineTo(120, -3);
  ctx.closePath();
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
  ctx.drawImage(image, -141, -188, 282, 188);
  glow(ctx, 76, -92, 35, 36, 0.9);
  // A flicker of reflected light on the spokes ties rotation to road speed.
  for (const wheel of [-67, 79]) {
    ctx.save();
    ctx.translate(wheel, -33);
    ctx.rotate(distance / 34);
    ctx.strokeStyle = "#ffc77b85";
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const angle = i * TAU / 3;
      ctx.moveTo(26 * Math.cos(angle), 26 * Math.sin(angle));
      ctx.arc(0, 0, 26, angle, angle + 0.38);
    }
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

const palms = [[1006, 584, 1050, 224], [1194, 565, 1221, 380],
  [1349, 562, 1357, 367], [1976, 565, 1956, 425], [2117, 575, 2094, 273], [738, 568, 738, 487]];

function lights(ctx: Context, time: number) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  glow(ctx, 1629, 198, 194, 192, 0.09 + Math.sin(time * 0.65) * 0.04);
  for (const [x, y] of stars) {
    glow(ctx, x, y, 32, 33, 0.5 + 0.44 * Math.sin(time * 1.8 + x));
  }
  for (const [x, y, topX, topY] of palms) {
    for (let i = 0; i < 1; i += 35 / (y - topY)) {
      const pulse = Math.sin(x + time * 1.95 + i * 14);
      glow(ctx, topX + (x - topX) * i, topY + (y - topY) * i, 15, 16, 0.43 + pulse * 0.42);
    }
    const flicker = Math.sin(time * 1.2 + x);
    glow(ctx, x, 651, 35 + flicker * 5, 71, 0.22 + 0.1 * flicker);
    ctx.fillStyle = "#ffd294";
    for (let i = 0; i < 9; i++) {
      ctx.globalAlpha = 0.13 + 0.12 * Math.sin(time * 3 + i * x);
      ctx.fillRect(x - 18 + Math.sin(x * i) * 16, 606 + i * 14, 32 + 12 * Math.cos(i + time), 2);
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

// Stable starting positions on every visit, without a visible grid or fresh
// random allocations in the draw loop.
const flakes = Array.from({ length: 320 }, (_, i) => {
  const near = i >= 235;
  return {
    x: (Math.sin(753 * i) + 1) * 9743 % WIDTH,
    y: (Math.sin(419 * i) + 1) * 3643 % HEIGHT,
    speed: (near ? 62 : 27) + (i * 67) % 30,
    radius: (near ? 2.6 : 1.15) * (0.68 + (i % 9) / 10),
  };
});

function comet(ctx: Context, origin: Point, progress: number, left: number) {
  const end = origin.x < (left + WIDTH) / 2 ? WIDTH + 24 : left - 24;
  const at = (t: number) => ({
    x: origin.x + (end - origin.x) * t,
    y: origin.y - 56 * Math.sin(Math.PI * t) + t * t * 110,
  });
  const head = at(progress);
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.lineCap = "round";
  ctx.strokeStyle = "#ffe898";
  for (let i = 1; i <= 26; i++) {
    const t = progress - i * 0.012;
    if (t < 0) break;
    const from = at(t);
    const to = at(t + 0.013);
    ctx.globalAlpha = 1 - i / 27;
    ctx.lineWidth = 1 + 5 * ctx.globalAlpha;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.fillStyle = "#ffeba6";
    ctx.fillRect(from.x, from.y + Math.sin(t * 213) * 0.84 * i, 4, 4);
  }
  ctx.globalAlpha = 1;
  glow(ctx, head.x, head.y, 58, 58, 1);
  glow(ctx, head.x, head.y, 41, 7, 1);
  glow(ctx, head.x, head.y, 7, 37, 1);
  ctx.restore();
}

function keepsake(ctx: Context, rider: boolean, scale: number) {
  ctx.scale(scale, scale);
  glow(ctx, 0, 0, 87, 87, 0.8);
  ctx.strokeStyle = "#fff4c8";
  ctx.lineWidth = 3;
  ctx.fillStyle = "#bd1647";
  if (rider) {
    ctx.fillStyle = "#ffbf46";
    ctx.fillRect(-25, -15, 50, 43);
    ctx.strokeRect(-25, -15, 50, 43);
    ctx.fillStyle = ctx.strokeStyle = "#c7243a";
    ctx.fillRect(-5, -16, 10, 44);
    ctx.fillRect(-26, -7, 52, 6);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, -15);
    for (const dir of [1, -1]) {
      ctx.bezierCurveTo(25 * dir, -55, 36 * dir, -15, 0, -15);
    }
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(0, 25);
    ctx.bezierCurveTo(-63, -12, -17, -43, 0, -15);
    ctx.bezierCurveTo(17, -43, 63, -12, 0, 25);
    ctx.fill();
    ctx.stroke();
  }
}

// Each click owns a short-lived, bounded spray. Characters carry the little
// paper gift/heart with them; the snow itself stays where the visitor clicked.
function surprise(ctx: Context, event: Surprise, time: number, left: number, scale: number) {
  const { x, y, subject, age } = event;
  const progress = age / 1.18;
  if (subject === "star") {
    comet(ctx, event, progress, left);
    return;
  }
  ctx.save();
  const p = Math.min(1, age / 0.82);
  if (p < 1) {
    ctx.globalAlpha = 1 - p * p;
    for (let i = 0; i < 34; i++) {
      const angle = i * 2.4;
      const distance = (54 + i * 79 % 124) * (1 - (1 - p) ** 3) * scale;
      ctx.fillStyle = i % 5 ? "#fff9f1" : "#ffd58f";
      ctx.beginPath();
      ctx.arc(x + Math.sin(angle) * distance,
        y + Math.cos(angle) * distance - (128 - 163 * p) * p * scale,
        (2 + i % 5) * scale, 0, TAU);
      ctx.fill();
    }
  }
  if (subject !== "snow") {
    const bike = subject === "rider";
    const actor = bike ? rider(time) : pedestrian(time, subject === "man");
    ctx.globalAlpha = Math.min(1, (1 - progress) * 3);
    ctx.translate(actor.x, actor.y - (bike ? 193 : 123) - 108 * (1 - (1 - progress) ** 3));
    ctx.rotate(0.18 * Math.sin(progress * TAU));
    keepsake(ctx, bike, Math.min(1, age * 6) * scale);
  }
  ctx.restore();
}

function snow(ctx: Context, time: number, near: boolean, gust: Gust) {
  ctx.fillStyle = "#fff6e9";
  const end = near ? flakes.length : 235;
  for (let i = near ? 235 : 0; i < end; i++) {
    const flake = flakes[i];
    const y = ((flake.y + time * flake.speed) % (HEIGHT + 14)) - 7;
    const x = (flake.x + 53 * Math.sin(i * 28 + time * 0.52) + 12 * time + 72) % (WIDTH + 16) - 8;
    const alpha = (near ? 0.83 : 0.57) + Math.cos(time + i * 5) * 0.13;
    // Keep the left-hand reading area calm.
    ctx.globalAlpha = alpha * (x < 865 && y > 150 && y < 480 ? 0.21 : 1);
    ctx.beginPath();
    const range = ((x - gust.x) ** 2 + (y - gust.y) ** 2) / (310 ** 2);
    const push = range < 1 ? (1 - range) ** 2 * (near ? 1 : 0.57) : 0;
    ctx.arc(x + gust.dx * push, y + gust.dy * push, flake.radius, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export type ScenePlayer = {
  sync(visible: boolean, reduced: boolean): void;
  resize(): void;
  move(x: number, y: number): Subject;
  wipe(x: number, y: number): void;
  pick(x: number, y: number): Target;
  tap(target?: Target): void;
  hold(): void;
  release(): void;
  cancel(): void;
};

export async function createScene(ctx: Context, veil: HTMLCanvasElement): Promise<ScenePlayer> {
  const [bike, red, yellow] = await Promise.all([taxi, woman, man].map(loadSprite));
  const storm = createStorm(veil);
  const gust = { x: 0, y: 0, dx: 0, dy: 0 };
  const events: Surprise[] = [];
  let frame = 0;
  let last = 0;
  let elapsed = 0;
  let weather = 0;
  let awake = false;
  let reduced = false;
  let left = 0;
  let units = 1;
  let latestMove = 0;

  function pick(clientX: number, clientY: number): Target {
    const bounds = ctx.canvas.getBoundingClientRect();
    const x = (clientX - bounds.left) * units;
    const y = Math.max(0, (clientY - bounds.top) * units);
    const radius = 23 * units;
    for (const [sx, sy] of stars) {
      if (Math.hypot(x - sx, y - sy) <= Math.max(36, radius)) {
        return { x: sx, y: sy, subject: "star" };
      }
    }
    const zem = rider(elapsed);
    if (bike && Math.abs(x - zem.x) < 128 && Math.abs(y - zem.y + 90) < 91) {
      return { x, y, subject: "rider" };
    }
    for (const far of [false, true]) {
      const pos = pedestrian(elapsed, far);
      if ((far ? yellow : red) && pos.opacity > 0.2 && Math.abs(x - pos.x) < Math.max(radius, 33)
        && Math.abs(y - pos.y + pos.height / 2) < Math.max(radius, pos.height / 2)) {
        return { x, y, subject: far ? "man" : "woman" };
      }
    }
    return { x, y, subject: "snow" };
  }

  function hop(subject: Subject) {
    const reaction = events.find(event => event.subject === subject && event.age < 0.38);
    return reaction ? Math.sin(Math.PI * reaction.age / 0.38) * 19 : 0;
  }

  function paint() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    lights(ctx, elapsed);
    snow(ctx, weather, false, gust);
    walker(ctx, yellow, elapsed, true, hop("man"));
    walker(ctx, red, elapsed, false, hop("woman"));
    ride(ctx, bike, elapsed, hop("rider"));
    snow(ctx, weather, true, gust);
    for (const event of events) surprise(ctx, event, elapsed, left, Math.max(1, units / 2));
  }

  function tick(now: number) {
    const dt = Math.max(0, Math.min(0.06, (now - last) / 1000));
    last = now;
    const intensity = storm.advance(dt);
    // Reduced motion freezes the city, not deliberate gestures. A tap only
    // advances its own effect. A hold additionally moves the snow, then stops.
    if (!reduced) elapsed += dt;
    weather += dt * ((reduced ? 0 : 1) + intensity * 8);
    gust.dx *= Math.exp(-4.7 * dt);
    gust.dy *= Math.exp(-4.7 * dt);
    for (let i = events.length - 1; i >= 0; i--) {
      events[i].age += dt;
      if (events[i].age >= (events[i].subject === "snow" ? 0.82 : 1.18)) events.splice(i, 1);
    }
    paint();
    frame = !reduced || events.length || storm.active ? requestAnimationFrame(tick) : 0;
  }

  function wake() {
    if (!awake || frame) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function cancel() {
    cancelAnimationFrame(frame);
    frame = 0;
    storm.clear();
    events.length = 0;
    latestMove = gust.dx = gust.dy = 0;
    if (awake) {
      paint();
      if (!reduced) wake();
    }
  }

  return {
    sync(visible, prefersReducedMotion) {
      awake = visible;
      reduced = prefersReducedMotion;
      cancel();
    },
    resize() {
      const { canvas } = ctx;
      const bounds = canvas.getBoundingClientRect();
      units = WIDTH / Math.max(1, bounds.width);
      left = Math.max(0, -bounds.left * units);
      const scale = Math.min(window.devicePixelRatio, 2, units);
      canvas.width = Math.max(1, Math.round(bounds.width * scale));
      canvas.height = Math.max(1, Math.round(bounds.height * scale));
      ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
      paint();
    },
    pick,
    wipe: storm.wipe,
    move(clientX, clientY) {
      const target = pick(clientX, clientY);
      const now = performance.now();
      if (!reduced && now - latestMove < 125) {
        gust.dx = Math.min(74, Math.max(-74, gust.dx + (target.x - gust.x) * 0.36));
        gust.dy = Math.min(44, Math.max(-44, gust.dy + (target.y - gust.y) * 0.28));
      }
      latestMove = now;
      gust.x = target.x;
      gust.y = target.y;
      return target.subject;
    },
    tap(target = { subject: "star", x: stars[1][0], y: stars[1][1] }) {
      if (!awake) return;
      if (events.length === 4) events.shift();
      events.push({ ...target, age: 0 });
      wake();
    },
    hold() {
      if (!awake) return;
      storm.hold();
      wake();
    },
    release: storm.release,
    cancel,
  };
}
