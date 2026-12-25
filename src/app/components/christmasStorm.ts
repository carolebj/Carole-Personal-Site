// One extra, non-interactive layer crosses the clipped edge of the footer only
// during a deliberate hold. Its clock is the scene's, never a second RAF.
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (n: number) => n * n * (3 - 2 * n);
const buildup = 4.2;
const melt = 1.75;
const drift = Array.from({ length: 1024 }, () => ({
  x: Math.random(),
  y: Math.random(),
  speed: 175 + Math.random() * 380,
  radius: 0.8 + Math.random() ** 2 * 4.9,
  sway: 13 + Math.random() * 65,
}));

export function createStorm(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d");
  const frost = document.createElement("canvas");
  let held = false;
  let depth = 0;
  let cleared = 0;
  let fall = 0;
  let viewWidth = 0;
  let viewHeight = 0;
  const wipes: { x: number; y: number }[] = [];

  function clear() {
    held = false;
    depth = cleared = fall = 0;
    wipes.length = 0;
    if (!viewWidth) return;
    canvas.hidden = true;
    // Give back both backing stores on low-memory devices.
    canvas.width = canvas.height = frost.width = frost.height = 1;
    viewWidth = 0;
  }

  function prepare() {
    viewWidth = window.innerWidth;
    viewHeight = window.innerHeight;
    const ratio = Math.min(1.5, 1450 / Math.max(viewWidth, viewHeight));
    canvas.width = Math.round(viewWidth * ratio);
    canvas.height = Math.round(viewHeight * ratio);
    canvas.hidden = false;
    wipes.length = 0;
    // Build a soft mottled paper texture once, not a viewport blur per frame.
    frost.width = Math.ceil(canvas.width / 3);
    frost.height = Math.ceil(canvas.height / 3);
    const ice = frost.getContext("2d");
    if (!ice) return;
    const wash = ice.createLinearGradient(0, 0, frost.width, frost.height);
    wash.addColorStop(0, "#efdae1");
    wash.addColorStop(0.55, "#fff7ed");
    wash.addColorStop(1, "#e0d6e4");
    ice.fillStyle = wash;
    ice.fillRect(0, 0, frost.width, frost.height);
    for (let i = 0; i < 64; i++) {
      const x = Math.random() * frost.width;
      const y = Math.random() * frost.height;
      const r = 12 + Math.random() * 64;
      const cloud = ice.createRadialGradient(x, y, 0, x, y, r);
      cloud.addColorStop(0, i % 4 ? "#ffffff88" : "#b58d9c36");
      cloud.addColorStop(1, "#fff0");
      ice.fillStyle = cloud;
      ice.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }

  function draw() {
    if (!ctx || !depth) return;
    if (viewWidth !== window.innerWidth || viewHeight !== window.innerHeight) prepare();
    const { width, height } = canvas;
    const level = smooth(depth);
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.globalAlpha = smooth(clamp((depth - 0.18) / 0.82));
    ctx.drawImage(frost, 0, 0, width, height);
    ctx.globalAlpha = 1;

    // Flakes rise into view from the panorama as their delivery rate rises.
    const count = Math.min(1024, Math.round(0.00084 * width * height * level));
    const scale = Math.min(1.3, width / viewWidth);
    for (let i = 0; i < count; i++) {
      const flake = drift[i];
      const sweep = flake.sway * Math.sin(i + fall * 0.7);
      const x = (flake.x * width + fall * flake.speed * 0.21 + sweep + 78) % (width + 32) - 16;
      const y = (flake.y * height + flake.speed * scale * fall) % (height + 32) - 16;
      const r = flake.radius * scale;
      ctx.fillStyle = i % 8 === 0 ? "#af799849" : i % 3 ? "#ffffffcf" : "#fff8eeaa";
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * (1 + level * flake.speed / 820), -0.21, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "destination-out";
    if (depth < 1) {
      const top = height * (1 - 1.35 * level);
      const limit = ctx.createLinearGradient(0, top, 0, top + height * 0.35);
      limit.addColorStop(0, "#000");
      limit.addColorStop(1, "#0000");
      ctx.fillStyle = limit;
      ctx.fillRect(0, 0, width, height);
    }
    if (cleared > 0) {
      // The first pass follows the visitor. A diagonal thaw always finishes
      // the job, even if they let go and never move the pointer again.
      const radius = Math.min(width, height) * 0.2;
      for (const { x, y } of wipes) {
        const brush = ctx.createRadialGradient(x, y, 0, x, y, radius);
        brush.addColorStop(0, "#000");
        brush.addColorStop(1, "#0000");
        ctx.fillStyle = brush;
        ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
      }
      const edge = (width + height * 0.25) * (smooth(cleared) * 1.42 - 0.42);
      const feather = width * 0.35;
      const thaw = ctx.createLinearGradient(edge, 0, edge + feather, feather * 0.25);
      thaw.addColorStop(0, "#000");
      thaw.addColorStop(1, "#0000");
      ctx.fillStyle = thaw;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "rgba(0,0,0," + cleared + ")";
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
  }

  return {
    get active() { return held || depth > 0; },
    hold() {
      depth *= 1 - cleared;
      if (depth <= 0.08) clear();
      cleared = 0;
      wipes.length = 0;
      held = true;
    },
    release() { held = false; },
    wipe(clientX: number, clientY: number) {
      if (held || !viewWidth || !cleared) return;
      const x = clientX * canvas.width / viewWidth;
      const y = clientY * canvas.height / viewHeight;
      const prev = wipes[wipes.length - 1];
      if (prev && Math.hypot(prev.x - x, prev.y - y) < 14) return;
      if (wipes.length === 44) wipes.shift();
      wipes.push({ x, y });
    },
    advance(dt: number) {
      if (held) depth = clamp(depth + dt / buildup);
      else if (depth > 0) {
        cleared = clamp(cleared + dt / (0.42 + (melt - 0.42) * depth));
        if (cleared === 1) clear();
      }
      const energy = depth * (1 - cleared);
      fall += dt * (0.65 + 1.55 * energy);
      if (depth > 0.08) draw();
      return energy;
    },
    clear,
  };
}
