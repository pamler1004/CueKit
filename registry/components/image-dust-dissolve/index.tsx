import * as React from "react";

/** Paints the artwork in CSS pixels. The context is already DPR-scaled and clipped to a 16px rounded rect. */
export type DustPainter = (ctx: CanvasRenderingContext2D, width: number, height: number) => void;

export interface ImageDustDissolveProps {
  /** Controlled state. `true` blows the artwork away, `false` reassembles it. */
  dissolved?: boolean;
  /** Initial state when uncontrolled. */
  defaultDissolved?: boolean;
  /** Fires when the user clicks or presses Enter / Space on the artwork. */
  onDissolvedChange?: (dissolved: boolean) => void;
  /** Fires once the particles have fully settled in either direction. */
  onSettled?: (dissolved: boolean) => void;
  /** Optional image URL (same-origin or CORS-enabled) sampled directly into wind-blown dust particles. */
  src?: string;
  /** Custom procedural painter fallback when `src` is not provided. Defaults to the built-in "Atrium" study. */
  paint?: DustPainter;
  /** Particle edge length in CSS pixels (1–6). Smaller is finer and heavier. */
  grain?: number;
  /** Duration of a full sweep in milliseconds. */
  duration?: number;
  /** Width / height ratio of the artwork. */
  aspectRatio?: number;
  disabled?: boolean;
  /** Accessible name of the toggle. */
  label?: string;
  /** Content shown inside the empty frame once fully dissolved. */
  placeholder?: React.ReactNode;
  className?: string;
}

const RADIUS = 16;
const BLEED_LEFT = 0.06;
const BLEED_RIGHT = 0.55;
const BLEED_Y = 0.32;
const SPREAD = 0.5;
const WINDOW = 0.38;
const MAX_DELAY = 1 - WINDOW;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function seeded(seed: number) {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/** Built-in artwork: a warm architectural study with an arch gate, monolith, sphere and long low-sun shadows. */
export const paintAtrium: DustPainter = (ctx, w, h) => {
  const rand = seeded(20261229);
  const horizon = h * 0.64;

  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, "#c6ccd0");
  sky.addColorStop(0.58, "#e6ded2");
  sky.addColorStop(1, "#f3e5cf");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, horizon + 1);

  const sx = w * 0.7;
  const sy = horizon - h * 0.16;
  const sr = h * 0.12;
  const glow = ctx.createRadialGradient(sx, sy, sr * 0.3, sx, sy, sr * 3.4);
  glow.addColorStop(0, "rgba(255,241,216,0.95)");
  glow.addColorStop(1, "rgba(255,241,216,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, horizon);
  ctx.fillStyle = "#fcf4e7";
  ctx.beginPath();
  ctx.arc(sx, sy, sr, 0, Math.PI * 2);
  ctx.fill();

  const terrace = (steps: number[][], color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, horizon + 1);
    for (const [x, y] of steps) ctx.lineTo(x * w, y * h);
    ctx.lineTo(w, horizon + 1);
    ctx.closePath();
    ctx.fill();
  };
  terrace([[0, 0.5], [0.1, 0.5], [0.1, 0.45], [0.24, 0.45], [0.24, 0.53], [0.38, 0.53], [0.38, 0.49], [0.53, 0.49], [0.53, 0.56], [0.84, 0.56], [0.84, 0.51], [1, 0.51]], "rgba(158,150,140,0.5)");
  terrace([[0, 0.58], [0.18, 0.58], [0.18, 0.555], [0.33, 0.555], [0.33, 0.6], [0.62, 0.6], [0.62, 0.585], [0.9, 0.585], [0.9, 0.6], [1, 0.6]], "rgba(126,118,109,0.55)");

  const ground = ctx.createLinearGradient(0, horizon, 0, h);
  ground.addColorStop(0, "#cbbeac");
  ground.addColorStop(1, "#8a7d70");
  ctx.fillStyle = ground;
  ctx.fillRect(0, horizon, w, h - horizon);

  const shine = ctx.createRadialGradient(sx, horizon + 2, 0, sx, horizon + 2, w * 0.32);
  shine.addColorStop(0, "rgba(255,238,210,0.42)");
  shine.addColorStop(1, "rgba(255,238,210,0)");
  ctx.fillStyle = shine;
  ctx.fillRect(0, horizon, w, h - horizon);

  ctx.strokeStyle = "rgba(255,255,255,0.13)";
  ctx.lineWidth = 0.6;
  for (let i = -9; i <= 9; i += 1) {
    ctx.beginPath();
    ctx.moveTo(sx, horizon);
    ctx.lineTo(sx + i * w * 0.15, h);
    ctx.stroke();
  }
  for (let k = 1; k <= 6; k += 1) {
    const y = horizon + (h - horizon) * Math.pow(k / 6, 1.8);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  const shadow = "rgba(52,43,36,0.28)";
  const castX = -w * 0.26;
  const castY = h * 0.07;

  // Arch gate
  const ax = w * 0.1;
  const aw = w * 0.2;
  const at = h * 0.24;
  const ab = horizon + h * 0.08;
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.moveTo(ax, ab);
  ctx.lineTo(ax + aw, ab);
  ctx.lineTo(ax + aw + castX * 0.7, ab + castY);
  ctx.lineTo(ax + castX * 0.7, ab + castY);
  ctx.closePath();
  ctx.fill();
  const arch = (dx: number, dy: number) => {
    const ow = aw * 0.5;
    const ox = ax + dx + (aw - ow) / 2;
    const springLine = at + dy + aw * 0.42;
    ctx.beginPath();
    ctx.rect(ax + dx, at + dy, aw, ab - at);
    ctx.moveTo(ox, ab + dy);
    ctx.lineTo(ox, springLine);
    ctx.arc(ox + ow / 2, springLine, ow / 2, Math.PI, 0);
    ctx.lineTo(ox + ow, ab + dy);
    ctx.closePath();
  };
  ctx.fillStyle = "#968b7e";
  arch(-w * 0.022, -h * 0.012);
  ctx.fill("evenodd");
  const archFace = ctx.createLinearGradient(ax, 0, ax + aw, 0);
  archFace.addColorStop(0, "#ddd3c5");
  archFace.addColorStop(1, "#f4ece0");
  ctx.fillStyle = archFace;
  arch(0, 0);
  ctx.fill("evenodd");

  // Monolith
  const mx = w * 0.46;
  const mw = w * 0.075;
  const mt = h * 0.2;
  const mb = horizon + h * 0.12;
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.moveTo(mx, mb);
  ctx.lineTo(mx + mw, mb);
  ctx.lineTo(mx + mw + castX * 1.3, mb + castY * 1.1);
  ctx.lineTo(mx + castX * 1.3, mb + castY * 1.1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#7b7166";
  ctx.beginPath();
  ctx.moveTo(mx, mt);
  ctx.lineTo(mx - w * 0.024, mt + h * 0.018);
  ctx.lineTo(mx - w * 0.024, mb - h * 0.006);
  ctx.lineTo(mx, mb);
  ctx.closePath();
  ctx.fill();
  const slab = ctx.createLinearGradient(0, mt, 0, mb);
  slab.addColorStop(0, "#f6efe4");
  slab.addColorStop(1, "#cdc1b0");
  ctx.fillStyle = slab;
  ctx.fillRect(mx, mt, mw, mb - mt);
  ctx.fillStyle = "rgba(255,250,240,0.7)";
  ctx.fillRect(mx + mw - 1.2, mt, 1.2, mb - mt);

  // Sphere
  const base = horizon + h * 0.19;
  const r = h * 0.075;
  const cx = w * 0.85;
  const cy = base - r;
  ctx.fillStyle = "rgba(52,43,36,0.3)";
  ctx.beginPath();
  ctx.ellipse(cx - r * 1.3, base, r * 1.8, r * 0.3, 0, 0, Math.PI * 2);
  ctx.fill();
  const orb = ctx.createRadialGradient(cx + r * 0.4, cy - r * 0.4, r * 0.08, cx, cy, r);
  orb.addColorStop(0, "#fff8ec");
  orb.addColorStop(0.55, "#cbbda9");
  orb.addColorStop(1, "#6e6458");
  ctx.fillStyle = orb;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Foreground steps
  for (let s = 0; s < 3; s += 1) {
    const sh = h * 0.05;
    const y = h - (s + 1) * sh;
    const sw = w * (0.36 - s * 0.085);
    ctx.fillStyle = "#b2a592";
    ctx.fillRect(0, y, sw, sh);
    ctx.fillStyle = "#e5dacb";
    ctx.fillRect(0, y, sw, Math.max(1.5, sh * 0.18));
    ctx.fillStyle = "rgba(52,43,36,0.22)";
    ctx.fillRect(sw, y + sh * 0.18, w * 0.05, sh * 0.82);
  }

  // Film grain
  const grains = Math.round(w * h * 0.035);
  for (let i = 0; i < grains; i += 1) {
    ctx.fillStyle = rand() < 0.5 ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.07)";
    ctx.fillRect(rand() * w, rand() * h, 1, 1);
  }

  const vignette = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.72);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(30,24,20,0.24)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);
};

interface DustField {
  dpr: number;
  W: number;
  H: number;
  CW: number;
  CH: number;
  padL: number;
  padT: number;
  block: number;
  count: number;
  hx: Int32Array;
  hy: Int32Array;
  color: Uint32Array;
  delay: Float32Array;
  drift: Float32Array;
  lift: Float32Array;
  wobble: Float32Array;
  phase: Float32Array;
  spin: Float32Array;
  src: Uint32Array;
  out: Uint32Array;
  image: ImageData;
  offscreen: HTMLCanvasElement;
}

function buildField(width: number, height: number, grain: number, paint: DustPainter): DustField | null {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = Math.max(1, Math.round(width * dpr));
  const H = Math.max(1, Math.round(height * dpr));
  const offscreen = document.createElement("canvas");
  offscreen.width = W;
  offscreen.height = H;
  const octx = offscreen.getContext("2d", { willReadFrequently: true });
  if (!octx) return null;
  octx.scale(dpr, dpr);
  octx.save();
  roundedRect(octx, 0, 0, width, height, RADIUS);
  octx.clip();
  paint(octx, width, height);
  octx.restore();

  const data = octx.getImageData(0, 0, W, H).data;
  const src = new Uint32Array(data.buffer.slice(0));
  const padL = Math.round(width * BLEED_LEFT * dpr);
  const padR = Math.round(width * BLEED_RIGHT * dpr);
  const padT = Math.round(height * BLEED_Y * dpr);
  const CW = W + padL + padR;
  const CH = H + padT * 2;
  const block = Math.max(1, Math.round(clamp(grain, 1, 6) * dpr));
  const cols = Math.ceil(W / block);
  const rows = Math.ceil(H / block);
  const max = cols * rows;
  const field: DustField = {
    dpr, W, H, CW, CH, padL, padT, block, count: 0,
    hx: new Int32Array(max), hy: new Int32Array(max), color: new Uint32Array(max),
    delay: new Float32Array(max), drift: new Float32Array(max), lift: new Float32Array(max),
    wobble: new Float32Array(max), phase: new Float32Array(max), spin: new Float32Array(max),
    src, image: new ImageData(CW, CH), out: new Uint32Array(0), offscreen,
  };
  field.out = new Uint32Array(field.image.data.buffer);

  const rand = seeded(0x9e3779b9 ^ (W * 31 + H));
  let n = 0;
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const x0 = col * block;
      const y0 = row * block;
      const x1 = Math.min(W, x0 + block);
      const y1 = Math.min(H, y0 + block);
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let y = y0; y < y1; y += 1) {
        for (let x = x0; x < x1; x += 1) {
          const i = (y * W + x) * 4;
          const alpha = data[i + 3];
          r += data[i] * alpha;
          g += data[i + 1] * alpha;
          b += data[i + 2] * alpha;
          a += alpha;
        }
      }
      const area = (x1 - x0) * (y1 - y0);
      if (a / area < 8) continue;
      // Packed as little-endian RGBA so it can be written straight into the ImageData buffer.
      field.color[n] = ((Math.round(a / area) << 24) | (Math.round(b / a) << 16) | (Math.round(g / a) << 8) | Math.round(r / a)) >>> 0;
      const nx = x0 / W;
      const ny = y0 / H;
      field.hx[n] = x0;
      field.hy[n] = y0;
      field.delay[n] = clamp(nx * SPREAD + Math.sin(ny * 6.3 + 1.1) * 0.045 + rand() * 0.11, 0, MAX_DELAY);
      field.drift[n] = (0.26 + rand() * 0.42 + nx * 0.08) * width * dpr;
      field.lift[n] = (rand() - 0.62) * 0.55 * height * dpr;
      field.wobble[n] = (5 + rand() * 16) * dpr;
      field.phase[n] = rand() * Math.PI * 2;
      field.spin[n] = 2 + rand() * 7;
      n += 1;
    }
  }
  field.count = n;
  return field;
}

function renderField(f: DustField, ctx: CanvasRenderingContext2D, t: number) {
  if (t <= 0) {
    ctx.clearRect(0, 0, f.CW, f.CH);
    ctx.drawImage(f.offscreen, f.padL, f.padT);
    return;
  }
  if (t >= 1) {
    ctx.clearRect(0, 0, f.CW, f.CH);
    return;
  }
  const { out, src, W, H, CW, CH, padL, padT, block } = f;
  out.fill(0);
  for (let i = 0; i < f.count; i += 1) {
    const p = (t - f.delay[i]) / WINDOW;
    const x0 = f.hx[i];
    const y0 = f.hy[i];
    if (p <= 0) {
      // Still at home: copy the exact source pixels so the untouched area stays perfectly crisp.
      const xe = Math.min(W, x0 + block);
      const ye = Math.min(H, y0 + block);
      for (let y = y0; y < ye; y += 1) {
        const so = y * W;
        const oo = (y + padT) * CW + padL;
        for (let x = x0; x < xe; x += 1) out[oo + x] = src[so + x];
      }
      continue;
    }
    if (p >= 1) continue;
    const e = p * p;
    const swirl = e * f.wobble[i];
    const dx = e * f.drift[i] + Math.sin(p * 5.5 + f.phase[i]) * swirl;
    const dy = e * f.lift[i] + Math.cos(p * 4.3 + f.phase[i] * 1.3) * swirl * 0.8;
    const fade = p < 0.38 ? 1 : 1 - (p - 0.38) / 0.62;
    const col = f.color[i];
    const a = ((col >>> 24) * fade * fade * (3 - 2 * fade)) | 0;
    if (a < 2) continue;
    const packed = ((col & 0x00ffffff) | (a << 24)) >>> 0;
    // A flake tumbling in 3D: its projected width breathes with the spin angle.
    const tumble = Math.abs(Math.sin(p * f.spin[i] + f.phase[i])) * Math.min(1, p * 3);
    const bw = Math.max(1, Math.round(block * (1 - 0.6 * tumble)));
    const bh = Math.max(1, Math.round(block * (1 - 0.3 * p)));
    const cx = padL + x0 + block / 2 + dx;
    const cy = padT + y0 + block / 2 + dy;
    const sx = Math.max(0, Math.round(cx - bw / 2));
    const sy = Math.max(0, Math.round(cy - bh / 2));
    const ex = Math.min(CW, Math.round(cx - bw / 2) + bw);
    const ey = Math.min(CH, Math.round(cy - bh / 2) + bh);
    for (let y = sy; y < ey; y += 1) {
      const row = y * CW;
      for (let x = sx; x < ex; x += 1) out[row + x] = packed;
    }
  }
  ctx.putImageData(f.image, 0, 0);
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  width: number,
  height: number,
) {
  const iw = img.naturalWidth || width;
  const ih = img.naturalHeight || height;
  const scale = Math.max(width / iw, height / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(img, (width - dw) / 2, (height - dh) / 2, dw, dh);
}

export function ImageDustDissolve({
  dissolved,
  defaultDissolved = false,
  onDissolvedChange,
  onSettled,
  src,
  paint = paintAtrium,
  grain = 2,
  duration = 1800,
  aspectRatio = 16 / 10,
  disabled = false,
  label = "Dissolve artwork",
  placeholder,
  className = "",
}: ImageDustDissolveProps) {
  const [inner, setInner] = React.useState(defaultDissolved);
  const isDissolved = dissolved ?? inner;
  const [settled, setSettled] = React.useState(isDissolved);
  const [size, setSize] = React.useState<{ w: number; h: number } | null>(null);
  const [loadedImage, setLoadedImage] = React.useState<{ src: string; img: HTMLImageElement } | null>(null);
  const hostRef = React.useRef<HTMLButtonElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const fieldRef = React.useRef<DustField | null>(null);
  const progress = React.useRef(isDissolved ? 1 : 0);
  const target = React.useRef(isDissolved ? 1 : 0);
  const durationRef = React.useRef(duration);
  const settleRef = React.useRef(onSettled);
  const kickRef = React.useRef<() => void>(() => {});
  durationRef.current = Math.max(200, duration);
  settleRef.current = onSettled;

  React.useEffect(() => {
    if (!src) {
      setLoadedImage(null);
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!cancelled) setLoadedImage({ src, img });
    };
    img.onerror = () => {
      if (!cancelled) setLoadedImage(null);
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  React.useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const observer = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      const h = Math.round(entry.contentRect.height);
      if (w > 0 && h > 0) setSize((prev) => (prev && prev.w === w && prev.h === h ? prev : { w, h }));
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  const effectivePaint = React.useMemo<DustPainter>(() => {
    if (src && loadedImage && loadedImage.src === src) {
      return (ctx, w, h) => drawCoverImage(ctx, loadedImage.img, w, h);
    }
    return paint;
  }, [src, loadedImage, paint]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!size || !canvas) return;
    let field: DustField | null = null;
    try {
      field = buildField(size.w, size.h, grain, effectivePaint);
    } catch {
      field = buildField(size.w, size.h, grain, paint);
    }
    fieldRef.current = field;
    if (!field) return;
    canvas.width = field.CW;
    canvas.height = field.CH;
    canvas.style.width = `${field.CW / field.dpr}px`;
    canvas.style.height = `${field.CH / field.dpr}px`;
    canvas.style.left = `${-field.padL / field.dpr}px`;
    canvas.style.top = `${-field.padT / field.dpr}px`;
    const ctx = canvas.getContext("2d");
    if (ctx) renderField(field, ctx, progress.current);
  }, [size, grain, effectivePaint, paint]);

  React.useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = media.matches;
    let frame = 0;
    let last = 0;
    let visible = true;

    const step = (now: number) => {
      frame = 0;
      const goal = target.current;
      const dt = last ? Math.min(48, now - last) : 16;
      last = now;
      let t = progress.current;
      if (reduced) t = goal;
      else if (goal > t) t = Math.min(goal, t + dt / durationRef.current);
      else t = Math.max(goal, t - dt / durationRef.current);
      progress.current = t;
      const field = fieldRef.current;
      const ctx = canvas.getContext("2d");
      if (field && ctx) renderField(field, ctx, t);
      if (t !== goal) {
        if (visible && !document.hidden) frame = requestAnimationFrame(step);
        else last = 0;
        return;
      }
      last = 0;
      setSettled(goal === 1);
      settleRef.current?.(goal === 1);
    };
    const kick = () => {
      if (frame || !visible || document.hidden) return;
      if (progress.current === target.current) return;
      last = 0;
      frame = requestAnimationFrame(step);
    };
    const pause = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    };
    kickRef.current = kick;

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
      else pause();
    });
    io.observe(host);
    const onVisibility = () => (document.hidden ? pause() : kick());
    const onMotion = () => {
      reduced = media.matches;
      kick();
    };
    document.addEventListener("visibilitychange", onVisibility);
    media.addEventListener("change", onMotion);
    return () => {
      pause();
      kickRef.current = () => {};
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      media.removeEventListener("change", onMotion);
    };
  }, []);

  React.useEffect(() => {
    target.current = isDissolved ? 1 : 0;
    if (!isDissolved) setSettled(false);
    kickRef.current();
  }, [isDissolved]);

  const toggle = () => {
    if (disabled) return;
    const next = !isDissolved;
    if (dissolved === undefined) setInner(next);
    onDissolvedChange?.(next);
  };

  return (
    <button
      ref={hostRef}
      type="button"
      aria-pressed={isDissolved}
      aria-label={label}
      disabled={disabled}
      onClick={toggle}
      style={{ aspectRatio }}
      className={`relative block w-[360px] max-w-full shrink-0 cursor-pointer rounded-2xl text-left outline-none transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-default motion-safe:active:scale-[0.99] ${className}`}
    >
      <span
        aria-hidden
        className={`pointer-events-none absolute inset-0 flex items-center justify-center rounded-2xl border border-dashed border-border bg-muted/40 px-4 text-center text-[13px] text-muted-foreground transition-opacity ${
          settled && isDissolved ? "opacity-100 duration-300" : "opacity-0 duration-150"
        }`}
      >
        {placeholder}
      </span>
      <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute" />
    </button>
  );
}

export default ImageDustDissolve;
