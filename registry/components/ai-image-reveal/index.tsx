"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";
import { Check, Sparkles } from "lucide-react";

export type RevealScene = "monolith" | "alpine" | "prism";
export type RevealPreset = "mist" | "courtyard" | "observatory";

export interface AiImageRevealProps {
  progress: number;
  prompt?: string;
  src?: string;
  alt?: string;
  scene?: RevealScene;
  /** @deprecated Use scene instead. */
  preset?: RevealPreset;
  locale?: "zh" | "en";
  children?: React.ReactNode;
  className?: string;
}

const legacy = { mist: "alpine", courtyard: "monolith", observatory: "prism" } as const;
const phases = {
  zh: ["潜空间采样", "逐步去噪", "细节定影", "生成完成"],
  en: ["Sampling", "Denoising", "Refining", "Complete"],
};

function surface(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

// All artwork is drawn in a 960 × 600 space. Seeded textures survive resizes and replays.
function randomSource() {
  let seed = 75201;
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

type Paint = string | CanvasGradient;
function brushes(ctx: CanvasRenderingContext2D) {
  function ramp(gradient: CanvasGradient, colors: string[]) {
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    return gradient;
  }
  function linear(x: number, y: number, u: number, v: number, ...colors: string[]) {
    return ramp(ctx.createLinearGradient(x, y, u, v), colors);
  }
  function polygon(fill: Paint, ...points: number[]) {
    ctx.beginPath();
    for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function glow(x: number, y: number, w: number, h: number, ...colors: string[]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(w, h);
    ctx.fillStyle = ramp(ctx.createRadialGradient(0, 0, 0, 0, 0, 1), [...colors, "transparent"]);
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  return { linear, polygon, glow, random: randomSource() };
}

function monolith(ctx: CanvasRenderingContext2D) {
  const { linear, polygon, glow, random } = brushes(ctx);
  ctx.fillStyle = linear(0, 0, 0, 446, "#827d79", "#dcc1a2", "#ffdfae", "#fff1cc");
  ctx.fillRect(0, 0, 960, 600);
  glow(345, 320, 440, 350, "#fffde6", "#ffe0a994");
  for (let i = 0; i < 6; i++) {
    const y = 345 + i * 16;
    glow(random() * 440, y, 370, 12, "#f4cb9f96");
  }
  ctx.fillStyle = linear(0, 442, 0, 600, "#f6d2a5", "#b48c69", "#634e42");
  ctx.fillRect(0, 442, 960, 158);
  glow(367, 489, 217, 215, "#ffedc8d9", "#ffd69752");
  for (let i = 0; i < 3200; i++) {
    ctx.fillStyle = random() > 0.5 ? "#503b2c14" : "#fff6d21c";
    ctx.fillRect(random() * 960, 442 + random() * 158, random() * 25, 0.8);
  }
  // An oculus cut through two offset planes exposes the sunlit inner reveal.
  const wall = new Path2D();
  wall.moveTo(205, 102);
  wall.lineTo(784, -28);
  wall.lineTo(784, 493);
  wall.lineTo(205, 453);
  wall.closePath();
  wall.ellipse(427, 269, 145, 155, -0.06, 0, 2 * Math.PI);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(427, 269, 146, 156, -0.06, 0, Math.PI * 2);
  ctx.ellipse(388, 266, 145, 154, -0.06, 0, Math.PI * 2);
  ctx.clip("evenodd");
  ctx.fillStyle = linear(0, 123, 0, 427, "#251b15", "#634634", "#d49b64", "#ffe3a3");
  ctx.fillRect(281, 111, 293, 316);
  ctx.restore();
  ctx.save();
  ctx.clip(wall, "evenodd");
  ctx.fillStyle = linear(192, 238, 779, 128, "#957359", "#745743", "#443931", "#302c28");
  ctx.fillRect(0, 0, 960, 600);
  polygon(linear(244, 152, 710, 56, "#e3af77", "#ba8556"), 190, 0, 710, 0, 190, 415);
  // Recessed formwork joints, anchor holes and mineral streaks.
  for (let col = 0; col < 8; col++) {
    const x = 205 + col * 54 + col * col * 2.3;
    const next = 205 + (col + 1) * 54 + (col + 1) ** 2 * 2.3;
    const top = 102 - (x - 205) * 0.2245;
    const rowHeight = (453 + (x - 205) * 0.069 - top) / 4;
    ctx.fillStyle = "#1b141246";
    ctx.fillRect(x, 0, 1, 500);
    ctx.fillStyle = "#ffedbd26";
    ctx.fillRect(x + 1, 0, 0.65, 500);
    for (let row = 0; row < 4; row++) {
      const y = top + row * rowHeight;
      const offset = (next - x) * (-0.2245 + row * 0.0734);
      polygon("#2119144d", x, y, next, y + offset, next, y + offset + 1, x, y + 1);
      ctx.fillStyle = random() < 0.5 ? "#ffd8a306" : "#160d0a0a";
      ctx.fillRect(x, y, next - x, rowHeight);
      for (const u of [0.17, 0.83]) {
        for (const v of [0.15, 0.85]) {
          ctx.fillStyle = "#20171182";
          ctx.beginPath();
          ctx.arc(x + (next - x) * u, y + offset * u + v * rowHeight, rowHeight / 96, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }
  for (let i = 0; i < 4800; i++) {
    ctx.fillStyle = random() > 0.5 ? "#ffebc50a" : "#180e0a0d";
    ctx.fillRect(200 + random() * 590, random() * 488, 0.3 + random() * 2, 2 + random() ** 4 * 90);
  }
  ctx.restore();
  polygon(linear(784, 480, 960, 180, "#100f0e", "#302820"), 784, -28, 960, 38, 960, 470, 784, 493);
  polygon(linear(372, 448, 516, 600, "#39291f", "#191613"), 205, 453, 784, 493, 960, 470, 960, 600, 515, 600);
  polygon("#241d18", 0, 234, 125, 296, 125, 467, 0, 490);
  polygon("#493427ba", 0, 490, 125, 467, 280, 600, 0, 600);
  glow(322, 318, 206, 204, "#fff6c7b0", "#ffba6329");
  polygon(linear(311, 303, 635, 540, "#ffecae63", "#ffc77c00"), 293, 315, 319, 232, 829, 552, 665, 557);
  // A lone visitor establishes scale.
  ctx.save();
  ctx.translate(0, 13);
  ctx.fillStyle = "#372519";
  ctx.beginPath();
  ctx.arc(367, 415, 3.3, 0, Math.PI * 2);
  ctx.fill();
  polygon("#352418", 362, 421, 366, 418, 372, 420, 374, 442, 371, 442, 373, 462, 370, 462, 366, 442, 364, 462, 361, 462);
  polygon("#412c2285", 361, 462, 373, 462, 436, 494, 416, 491);
  glow(367, 464, 16, 2.5, "#422b1cb3");
  ctx.restore();
}

function alpine(ctx: CanvasRenderingContext2D) {
  const { linear, polygon, glow, random } = brushes(ctx);
  const shore = 413;
  ctx.fillStyle = linear(0, 0, 0, shore, "#627e91", "#b8c0bc", "#ffd6ae", "#ffeacc");
  ctx.fillRect(0, 0, 960, 600);
  glow(651, 209, 393, 265, "#fff5d9", "#ffcd9180");
  for (let i = 0; i < 120; i++) glow(random() * 960, 55 + random() * 175, random() * 185 + 1, 1 + random() * 8, "#fff3d41f");
  ctx.fillStyle = "#fff9df";
  ctx.beginPath();
  ctx.arc(651, 197, 32, 0, 2 * Math.PI);
  ctx.fill();
  // Midpoint displacement gives each ridge a different scale of fractured detail.
  const layers = [
    [220, 171, 219, 129, 223, 171, 250, 207, 149, 179, 142],
    [245, 198, 132, 74, 186, 237, 292, 267, 212, 154, 202],
    [212, 272, 237, 252, 303, 318, 291, 246, 259, 208, 159],
    [240, 267, 311, 329, 366, 350, 323, 338, 305, 257, 245],
    [302, 343, 354, 380, 392, 403, 391, 370, 344, 327, 273],
    [337, 378, 389, 406, 413, 417, 418, 409, 382, 368, 321],
  ];
  const inks = ["#b69688", "#5b6573", "#536374", "#3a5364", "#243d4d", "#142e38"];
  layers.forEach((peaks, layer) => {
    let ridge = peaks;
    for (let n = 0; n < 7; n++) {
      const amplitude = (layer < 3 ? 34 : 17) * 0.59 ** n;
      ridge = ridge.flatMap((h, i) => i === ridge.length - 1 ? [h] :
        [h, (h + ridge[i + 1]) / 2 + (random() - 0.5) * amplitude]);
    }
    const step = 960 / (ridge.length - 1);
    const base = Math.min(...peaks);
    ctx.beginPath();
    ctx.moveTo(0, shore);
    ridge.forEach((h, i) => ctx.lineTo(step * i, h));
    ctx.lineTo(960, shore);
    ctx.fillStyle = linear(0, base, 0, shore, inks[layer], layer < 4 ? "#dfc7b3" : "#47606b");
    ctx.fill();
    if (layer === 1) {
      for (let i = 0; i < ridge.length; i++) {
        const x = i * step;
        const y = ridge[i];
        const lit = ridge[Math.min(i + 8, ridge.length - 1)] > y;
        const length = (255 - y) * (0.18 + random() * 0.48);
        if (length <= 0) continue;
        // Broken rock faces follow gullies rather than a uniform hatch.
        const slope = Math.sin(x * 0.04) * 0.35 - 0.35 + Math.sin(x * 0.12) * 0.14;
        let u = x;
        let v = y;
        for (let j = 0; j < 6; j++) {
          const next = u + length / 6 * slope + (random() - 0.5) * 6;
          polygon(lit ? "#ffdeac87" : "#26384c35", u, v, u + step * 2.5, v + 1, next, v + length / 5);
          u = next;
          v += length / 6;
        }
      }
    }
    if (layer >= 4) {
      ridge.forEach((h, i) => {
        const x = i * step;
        const height = random() ** 2 * (layer === 5 ? 23 : 9);
        polygon(inks[layer], x - height * 0.17, h + 2, x, h - height, x + height * 0.17, h + 2);
      });
    }
    if (layer < 5) {
      for (let i = 0; i < 32; i++) glow(960 * random(), base + 95 + random() * 69, 55 + random() * 270, 2 + random() * 23, "#fff3da26");
    }
    if (layer === 3) {
      glow(651, 229, 293, 213, "#ffdb9db0", "#ffd99c42");
      for (let i = 0; i < 26; i++) {
        const x = 167 + random() * 516;
        polygon(linear(651, 188, x, 407, "#ffebbd15", "#ffeac800"), 652, 191, x, 413, x + random() * 105, 413);
      }
    }
  });
  const ratio = ctx.canvas.width / 960;
  const reflection = surface(ctx.canvas.width, ctx.canvas.height);
  reflection.getContext("2d")!.drawImage(ctx.canvas, 0, 0);
  for (let y = shore; y < 600; y += 1 / ratio) {
    const depth = (y - shore) / 187;
    const shift = Math.sin(y * 2) * 3 + (random() - 0.5) * (3 + 30 * depth);
    ctx.drawImage(reflection, (22 + shift) * ratio, (shore - 1 - (y - shore) * 1.15) * ratio,
      916 * ratio, 1, 0, y, 960, 1 / ratio + 0.3);
  }
  ctx.fillStyle = linear(0, shore, 0, 600, "#40526226", "#112c3d9e");
  ctx.fillRect(0, shore, 960, 600 - shore);
  for (let i = 0; i < 1400; i++) {
    const depth = random();
    const x = 960 * random();
    ctx.fillStyle = Math.abs(x - 655) < (16 + depth * 90) * random() ? "#ffedbbbd" : "#d7e4eb29";
    ctx.fillRect(x, shore + depth * 187, random() * (4 + depth * 29), 0.35 + depth * 0.9);
  }
}

function prism(ctx: CanvasRenderingContext2D) {
  const { linear, polygon, glow } = brushes(ctx);
  ctx.fillStyle = linear(0, 0, 0, 600, "#08090c", "#252730", "#121216");
  ctx.fillRect(0, 0, 960, 600);
  glow(311, 300, 497, 360, "#a5a4a8", "#454650");
  ctx.fillStyle = linear(0, 399, 0, 600, "#525158", "#25262c", "#101115");
  ctx.fillRect(0, 399, 960, 201);
  glow(325, 410, 478, 62, "#ebe2ce9c", "#c3c3c636");
  // Dense bundles of rays converge along the folded edges of the caustic.
  for (let i = 0; i < 540; i++) {
    const t = i / 539;
    const fold = Math.sin(t * Math.PI * 3) ** 3;
    ctx.strokeStyle = i % 4 === 0 ? "#c1d5ff12" : "#fff2d812";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(427 + 69 * t, 424 + t * 12);
    ctx.bezierCurveTo(620, 472 + fold * 22, 738 + t * 30, 371 + t * 204, 960, 435 + fold * 63 + t * 98);
    ctx.stroke();
  }
  polygon("#09090bd1", 338, 435, 530, 475, 222, 600, 0, 600);
  glow(477, 447, 213, 31, "#09090d", "#12131aa3");
  const front = linear(338, 240, 531, 240, "#eeeee8", "#535660", "#272831", "#14151c", "#51535e", "#e5dfd5");
  polygon(front, 337, 115, 531, 61, 531, 477, 337, 436);
  polygon(linear(345, 136, 523, 416, "#33353f", "#0a0b10", "#b0afb3", "#fff5de", "#282a30", "#07080c"),
    344, 120, 524, 70, 524, 466, 344, 431);
  polygon(linear(345, 350, 474, 168, "#ece6d100", "#ece6d178", "#f7f2ee05"),
    345, 152, 519, 72, 515, 184, 345, 392);
  polygon(linear(532, 74, 622, 80, "#9ba1b0", "#31323c", "#121218", "#63636a", "#efe7d9"),
    531, 61, 624, 109, 624, 433, 531, 477);
  polygon(linear(560, 118, 579, 439, "#13151e", "#292b34", "#090a0f", "#85838a", "#f5ead7", "#242732"),
    538, 73, 618, 113, 618, 428, 538, 466);
  polygon("#f6f3eaad", 337, 115, 531, 61, 624, 109, 531, 64);
  polygon("#f6f3ea97", 530, 61, 532, 61, 532, 477, 530, 477);
  polygon("#fbf9f676", 337, 435, 531, 475, 624, 432, 531, 478);
  glow(529, 66, 52, 43, "#fffaf0cc", "#fff4e425");
  glow(536, 457, 120, 18, "#fff0cd98", "#ffecca2b");
  glow(618, 395, 111, 4, "#fffae994");
  glow(349, 325, 53, 42, "#faf8f275");
}

function noiseTile() {
  const tile = surface(256, 256);
  const ctx = tile.getContext("2d")!;
  const pixels = ctx.createImageData(256, 256);
  const random = randomSource();
  for (let i = 0; i < pixels.data.length; i += 4) {
    const intensity = (random() + random()) * 127.5;
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = intensity;
    pixels.data[i + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  return tile;
}

function renderScene(scene: RevealScene, width: number, height: number, tile: HTMLCanvasElement) {
  const art = surface(width, height);
  const ctx = art.getContext("2d")!;
  ctx.scale(width / 960, height / 600);
  ({ monolith, alpine, prism })[scene](ctx);
  ctx.resetTransform();
  ctx.globalCompositeOperation = "overlay";
  ctx.globalAlpha = scene === "monolith" ? 0.22 : 0.12;
  ctx.fillStyle = ctx.createPattern(tile, "repeat")!;
  ctx.fillRect(0, 0, width, height);

  // Build the low-pass pyramid once. Bilinear upsampling softens each successive level.
  const levels = [art];
  for (const w of [192, 64, 24, 8]) {
    if (w >= width) continue;
    const layer = surface(w, Math.round(w * height / width));
    const down = layer.getContext("2d")!;
    down.imageSmoothingQuality = "high";
    down.drawImage(levels[0], 0, 0, w, layer.height);
    levels.unshift(layer);
  }
  return levels;
}

function buildPyramidFromImage(img: HTMLImageElement, width: number, height: number): HTMLCanvasElement[] {
  const art = surface(width, height);
  const ctx = art.getContext("2d")!;
  const iw = img.naturalWidth || width;
  const ih = img.naturalHeight || height;
  const scale = Math.max(width / iw, height / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, (width - dw) / 2, (height - dh) / 2, dw, dh);

  const levels = [art];
  for (const w of [192, 64, 24, 8]) {
    if (w >= width) continue;
    const layer = surface(w, Math.max(1, Math.round((w * height) / width)));
    const down = layer.getContext("2d")!;
    down.imageSmoothingQuality = "high";
    down.drawImage(levels[0], 0, 0, w, layer.height);
    levels.unshift(layer);
  }
  return levels;
}

function Diffusion({
  scene,
  image,
  ratio,
  reduced,
}: {
  scene?: RevealScene;
  image?: HTMLImageElement | null;
  ratio: number;
  reduced: boolean;
}) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const paint = React.useRef<((progress: number) => void) | null>(null);
  React.useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const tile = noiseTile();
    const noise = ctx.createPattern(tile, "repeat")!;
    let levels: HTMLCanvasElement[] = [];
    let visible = false;
    let frame = 0;
    let progress = 0;

    function grain(scale: number, alpha: number) {
      const offset = Math.floor(progress * 128);
      ctx!.save();
      ctx!.translate(-(offset * 73 % 256) * scale, -(offset * 151 % 256) * scale);
      ctx!.scale(scale, scale);
      ctx!.globalAlpha = alpha;
      ctx!.fillStyle = noise;
      ctx!.fillRect(0, 0, canvas.width / scale + 256, canvas.height / scale + 256);
      ctx!.restore();
    }

    const draw = () => {
      frame = 0;
      if (!canvas.isConnected) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const w = Math.min(1920, Math.round(canvas.clientWidth * dpr));
      const h = Math.round(w * 0.625);
      if (!w || !h) return;
      const hasSource = Boolean(image || scene);
      if (canvas.width !== w || canvas.height !== h || (hasSource && !levels.length)) {
        canvas.width = w;
        canvas.height = h;
        if (image) {
          levels = buildPyramidFromImage(image, w, h);
        } else if (scene) {
          levels = renderScene(scene, w, h, tile);
        }
      }
      ctx.clearRect(0, 0, w, h);
      if (hasSource && levels.length > 0) {
        const position = progress * (levels.length - 1);
        const index = Math.floor(position);
        const mix = position - index;
        ctx.drawImage(levels[index], 0, 0, w, h);
        if (mix > 0 && levels[index + 1]) {
          ctx.globalAlpha = mix * mix * (3 - 2 * mix);
          ctx.drawImage(levels[index + 1], 0, 0, w, h);
          ctx.globalAlpha = 1;
        }
      }
      if (reduced || progress === 1) return;
      const remaining = 1 - progress;
      if (progress < 0.6) grain(dpr * 5, (0.6 - progress) ** 2 * 1.6);
      grain(1, remaining ** 1.55 * (hasSource ? 0.52 : 0.96));
      const y = h * (progress * 1.24 - 0.12);
      const beam = ctx.createLinearGradient(0, y - h * 0.14, 0, y + h * 0.08);
      beam.addColorStop(0, "transparent");
      beam.addColorStop(0.62, "rgba(255,250,234,0.18)");
      beam.addColorStop(0.64, "rgba(255,252,244,0.36)");
      beam.addColorStop(0.68, "rgba(255,250,234,0.12)");
      beam.addColorStop(1, "transparent");
      ctx.fillStyle = beam;
      ctx.fillRect(0, y - h * 0.14, w, h * 0.22);
    };

    const invalidate = () => {
      if (!visible || document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!frame) frame = requestAnimationFrame(draw);
    };
    paint.current = (value) => {
      progress = value;
      invalidate();
    };
    const resize = new ResizeObserver(invalidate);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      invalidate();
    });
    resize.observe(canvas);
    visibility.observe(canvas);
    window.addEventListener("resize", invalidate);
    document.addEventListener("visibilitychange", invalidate);
    return () => {
      paint.current = null;
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      window.removeEventListener("resize", invalidate);
      document.removeEventListener("visibilitychange", invalidate);
    };
  }, [scene, image, reduced]);
  React.useEffect(() => paint.current?.(ratio), [ratio, scene, image, reduced]);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 size-full" />;
}

export function AiImageReveal({
  progress, prompt, src, alt, scene, preset, children, locale = "zh", className = "",
}: AiImageRevealProps) {
  const reduced = Boolean(useReducedMotion());
  const [loadedImage, setLoadedImage] = React.useState<{ src: string; img: HTMLImageElement } | null>(null);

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

  const percent = Number.isFinite(progress) ? Math.min(100, Math.max(0, progress)) : 0;
  const ratio = percent / 100;
  const done = ratio === 1;
  const phase = phases[locale][done ? 3 : ratio >= 0.74 ? 2 : ratio >= 0.36 ? 1 : 0];
  const artwork = scene ?? (preset ? legacy[preset] : "monolith");
  const description = alt ?? prompt ?? (locale === "zh" ? "生成画作" : "Generated artwork");
  const activeImg = src && loadedImage?.src === src ? loadedImage.img : null;
  const hasChildren = children != null;

  return (
    <div className={`relative w-full max-w-[400px] overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${className}`}>
      <div className="relative aspect-16/10 w-full overflow-hidden bg-muted">
        {hasChildren ? (
          <div className="size-full" style={{ opacity: reduced ? 1 : Math.min(1, ratio * 1.5) }}>
            {children}
          </div>
        ) : (
          <span role="img" aria-label={description} className="sr-only" />
        )}
        <Diffusion
          scene={hasChildren ? undefined : artwork}
          image={hasChildren ? null : activeImg}
          ratio={ratio}
          reduced={reduced}
        />
        <div className="pointer-events-none absolute left-3 top-3 inline-flex h-7 items-center gap-2 rounded-full border border-border bg-background/90 px-3 text-xs font-medium text-foreground">
          {done ? <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" /> : <Sparkles className="size-3" />}
          <span role="status">{phase}</span>
          {!done && <span className="border-l border-border pl-2 font-mono tabular-nums">{Math.floor(percent)}%</span>}
        </div>
        {!done && <div className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-background/90" style={{ transform: `scaleX(${ratio})` }} />}
      </div>
      {prompt && <p title={prompt} className="border-t border-border/70 px-3.5 py-3 text-xs leading-4 text-muted-foreground">{prompt}</p>}
    </div>
  );
}
