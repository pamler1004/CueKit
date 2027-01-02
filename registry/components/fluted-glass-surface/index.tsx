"use client";

import * as React from "react";

export type FlutedGlassPalette = "alabaster" | "obsidian" | "twilight";

export interface FlutedGlassSurfaceProps {
  /** Crisp foreground content centered above the fluted glass */
  children?: React.ReactNode;
  /** Number of vertical cylindrical glass ribs across the width */
  fluteCount?: number;
  /** Drift speed multiplier for the underlying light folds */
  speed?: number;
  /** Architectural tonal palette */
  palette?: FlutedGlassPalette;
  /** Enable subtle pointer parallax refraction across the vertical ribs */
  interactive?: boolean;
  /** Freeze the current refracted light frame */
  paused?: boolean;
  className?: string;
}

interface PaletteSpec {
  baseTop: string;
  baseBottom: string;
  folds: readonly [string, string, string, string];
  ridgeLight: string;
  seamShadow: string;
  frostTint: string;
  grainAlpha: number;
}

const PALETTES: Record<FlutedGlassPalette, PaletteSpec> = {
  alabaster: {
    baseTop: "oklch(0.91 0.005 85)",
    baseBottom: "oklch(0.76 0.007 85)",
    folds: [
      "rgba(255, 253, 248, 0.92)",
      "rgba(186, 184, 178, 0.72)",
      "rgba(248, 246, 240, 0.85)",
      "rgba(130, 128, 124, 0.56)",
    ],
    ridgeLight: "rgba(255, 255, 255, 0.56)",
    seamShadow: "rgba(28, 27, 25, 0.24)",
    frostTint: "rgba(250, 249, 246, 0.14)",
    grainAlpha: 0.12,
  },
  obsidian: {
    baseTop: "oklch(0.17 0.003 250)",
    baseBottom: "oklch(0.10 0.003 250)",
    folds: [
      "rgba(218, 222, 230, 0.44)",
      "rgba(96, 100, 110, 0.58)",
      "rgba(242, 244, 248, 0.32)",
      "rgba(42, 44, 52, 0.66)",
    ],
    ridgeLight: "rgba(255, 255, 255, 0.26)",
    seamShadow: "rgba(0, 0, 0, 0.56)",
    frostTint: "rgba(20, 22, 26, 0.12)",
    grainAlpha: 0.16,
  },
  twilight: {
    baseTop: "oklch(0.24 0.036 254)",
    baseBottom: "oklch(0.14 0.026 258)",
    folds: [
      "rgba(174, 206, 244, 0.64)",
      "rgba(78, 122, 186, 0.66)",
      "rgba(222, 234, 248, 0.46)",
      "rgba(44, 68, 116, 0.62)",
    ],
    ridgeLight: "rgba(232, 242, 255, 0.34)",
    seamShadow: "rgba(6, 12, 24, 0.52)",
    frostTint: "rgba(180, 204, 236, 0.08)",
    grainAlpha: 0.14,
  },
};

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function createFrostGrainPattern(ctx: CanvasRenderingContext2D) {
  const tile = document.createElement("canvas");
  tile.width = 96;
  tile.height = 96;
  const tctx = tile.getContext("2d");
  if (!tctx) return null;

  const pixels = tctx.createImageData(96, 96);
  let seed = 29413;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const tone = (seed >>> 31) * 255;
    pixels.data[i] = tone;
    pixels.data[i + 1] = tone;
    pixels.data[i + 2] = tone;
    pixels.data[i + 3] = 8 + ((seed >>> 26) & 15);
  }
  tctx.putImageData(pixels, 0, 0);
  return ctx.createPattern(tile, "repeat");
}

function createRibOverlayPattern(ctx: CanvasRenderingContext2D, ribWidth: number, spec: PaletteSpec) {
  const w = Math.max(4, Math.round(ribWidth));
  const strip = document.createElement("canvas");
  strip.width = w;
  strip.height = 4;
  const sctx = strip.getContext("2d");
  if (!sctx) return null;

  const grad = sctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, spec.seamShadow);
  grad.addColorStop(0.08, "rgba(0, 0, 0, 0)");
  grad.addColorStop(0.18, spec.ridgeLight);
  grad.addColorStop(0.36, spec.frostTint);
  grad.addColorStop(0.68, "rgba(0, 0, 0, 0)");
  grad.addColorStop(0.86, spec.ridgeLight);
  grad.addColorStop(0.95, "rgba(0, 0, 0, 0)");
  grad.addColorStop(1, spec.seamShadow);

  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, w, 4);
  return ctx.createPattern(strip, "repeat");
}

export function FlutedGlassSurface({
  children,
  fluteCount = 28,
  speed = 1,
  palette = "twilight",
  interactive = true,
  paused = false,
  className = "",
}: FlutedGlassSurfaceProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const timeRef = React.useRef(1.4);
  const targetPointerRef = React.useRef({ x: 0, y: 0 });
  const smoothPointerRef = React.useRef({ x: 0, y: 0 });

  const safeFlutes = clamp(Math.round(fluteCount), 10, 64);
  const safeSpeed = Number.isFinite(speed) ? clamp(speed, 0.1, 4) : 1;

  React.useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!container || !canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const grainPattern = createFrostGrainPattern(ctx);
    const spec = PALETTES[palette];

    // Lightweight offscreen light-wave canvas refracted through vertical cylindrical flutes
    const fieldCanvas = document.createElement("canvas");
    const fieldW = 180;
    const fieldH = 108;
    fieldCanvas.width = fieldW;
    fieldCanvas.height = fieldH;
    const fctx = fieldCanvas.getContext("2d");
    if (!fctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let frameId = 0;
    let prevNow = 0;
    let visible = true;
    let ribPattern: CanvasPattern | null = null;

    function paintLightField(phase: number, px: number, py: number) {
      if (!fctx) return;
      const bg = fctx.createLinearGradient(0, 0, fieldW * 0.35, fieldH);
      bg.addColorStop(0, spec.baseTop);
      bg.addColorStop(1, spec.baseBottom);
      fctx.fillStyle = bg;
      fctx.fillRect(0, 0, fieldW, fieldH);

      // Four slow-folding luminous tonal waves undulating behind the reeded glass
      for (let i = 0; i < 4; i += 1) {
        const angle = phase * (0.42 + i * 0.11) + i * 1.65;
        const cx =
          fieldW * (0.24 + i * 0.18 + Math.sin(angle) * 0.19 + Math.cos(angle * 0.62) * 0.08) +
          px * fieldW * (0.09 + i * 0.02);
        const cy =
          fieldH * (0.36 + (i % 2) * 0.28 + Math.cos(angle * 0.78 + i) * 0.22) +
          py * fieldH * 0.07;
        const rx = fieldW * (0.34 + 0.09 * Math.sin(angle * 0.7 + i));
        const ry = fieldH * (0.58 + 0.14 * Math.cos(angle * 0.5));

        fctx.save();
        fctx.translate(cx, cy);
        fctx.rotate(Math.sin(angle * 0.45 + i) * 0.48);
        fctx.scale(1, ry / rx);
        const grad = fctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        grad.addColorStop(0, spec.folds[i]);
        grad.addColorStop(0.52, spec.folds[i].replace(/[\d.]+\)$/, "0.24)"));
        grad.addColorStop(1, "rgba(0, 0, 0, 0)");
        fctx.fillStyle = grad;
        fctx.fillRect(-rx, -rx, rx * 2, rx * 2);
        fctx.restore();
      }
    }

    function paint(now: number) {
      frameId = 0;
      if (!ctx || !visible || document.hidden || width <= 0 || height <= 0) {
        prevNow = 0;
        return;
      }

      const animated = !paused && !reducedMotion.matches;
      const dt = prevNow ? Math.min(0.05, (now - prevNow) / 1000) : 0.016;
      prevNow = animated ? now : 0;

      if (animated) {
        timeRef.current += dt * 0.48 * safeSpeed;
      }

      if (interactive && !reducedMotion.matches) {
        const k = 1 - Math.exp(-7 * dt);
        smoothPointerRef.current.x += (targetPointerRef.current.x - smoothPointerRef.current.x) * k;
        smoothPointerRef.current.y += (targetPointerRef.current.y - smoothPointerRef.current.y) * k;
      } else {
        smoothPointerRef.current.x = 0;
        smoothPointerRef.current.y = 0;
      }

      const px = smoothPointerRef.current.x;
      const py = smoothPointerRef.current.y;

      // 1. Update slow-folding background light waves
      paintLightField(timeRef.current, px, py);

      // 2. Refract the light field through N vertical cylindrical glass ribs (3 optical sub-strips per rib)
      ctx.clearRect(0, 0, width, height);
      const ribW = width / safeFlutes;
      const srcRibW = fieldW / safeFlutes;
      const subStrips = 3;

      for (let i = 0; i < safeFlutes; i += 1) {
        const dxBase = i * ribW;
        const ribNorm = (i + 0.5) / safeFlutes;
        const parallaxShift = px * srcRibW * 1.45;

        for (let s = 0; s < subStrips; s += 1) {
          const u = (s + 0.5) / subStrips; // 0..1 across single flute
          const cylindricalCurve = Math.sin((u - 0.5) * Math.PI) * srcRibW * 0.92;
          const sxCenter = ribNorm * fieldW + cylindricalCurve + parallaxShift;
          const sampleW = Math.max(1.5, srcRibW * 0.48);
          const sx = clamp(sxCenter - sampleW * 0.5, 0, fieldW - sampleW);
          const dx = dxBase + (s / subStrips) * ribW;
          const dw = ribW / subStrips + 0.65; // tiny overlap prevents subpixel seams
          ctx.drawImage(fieldCanvas, sx, 0, sampleW, fieldH, dx, 0, dw, height);
        }
      }

      // 3. Apply crisp cylindrical specular ridge & seam shadow pattern across all ribs
      if (ribPattern) {
        ctx.fillStyle = ribPattern;
        ctx.fillRect(0, 0, width, height);
      }

      // 4. Subtle acid-etched satin glass micro-grain
      if (grainPattern) {
        ctx.save();
        ctx.globalAlpha = spec.grainAlpha;
        ctx.fillStyle = grainPattern;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      if (animated) {
        frameId = requestAnimationFrame(paint);
      }
    }

    function schedule() {
      if (visible && !document.hidden && !frameId) {
        frameId = requestAnimationFrame(paint);
      }
    }

    function resize() {
      if (!container || !canvas || !ctx) return;
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ribPattern = createRibOverlayPattern(ctx, width / safeFlutes, spec);
      // Paint initial frame synchronously on mount so there is zero blank flash
      paint(performance.now());
    }

    const ro = new ResizeObserver(resize);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        schedule();
      } else {
        if (frameId) cancelAnimationFrame(frameId);
        frameId = 0;
        prevNow = 0;
      }
    });

    const onVisibility = () => {
      if (document.hidden) {
        if (frameId) cancelAnimationFrame(frameId);
        frameId = 0;
        prevNow = 0;
      } else if (visible) {
        schedule();
      }
    };

    const onMotionChange = () => {
      prevNow = 0;
      paint(performance.now());
    };

    ro.observe(container);
    io.observe(container);
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", onMotionChange);
    resize();

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }, [palette, safeFlutes, safeSpeed, interactive, paused]);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!interactive) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    targetPointerRef.current = {
      x: clamp(((event.clientX - rect.left) / rect.width) * 2 - 1, -1, 1),
      y: clamp(((event.clientY - rect.top) / rect.height) * 2 - 1, -1, 1),
    };
  };

  const handlePointerLeave = () => {
    targetPointerRef.current = { x: 0, y: 0 };
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative isolate w-full max-w-full min-w-0 overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${className}`}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block size-full"
      />
      <div className="relative z-10 flex size-full items-center justify-center p-4">{children}</div>
    </div>
  );
}

export default FlutedGlassSurface;
