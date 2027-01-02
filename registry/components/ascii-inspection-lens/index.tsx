"use client";

import * as React from "react";

export interface AsciiInspectionLensProps {
  /** Image source to inspect (falls back to a procedural monochrome architectural scene) */
  src?: string;
  /** Accessible description of the inspected scene */
  alt?: string;
  /** Character ramp ordered from darkest to brightest luminance */
  charset?: string;
  /** Circular inspection lens radius in CSS pixels */
  lensRadius?: number;
  /** Monospace glyph grid pitch in CSS pixels */
  cellSize?: number;
  /** Luminance contrast multiplier inside the lens */
  contrast?: number;
  /** Invert luminance-to-character mapping */
  invert?: boolean;
  /** Initial resting lens position in normalized [0..1] coordinates */
  initialPosition?: { x: number; y: number };
  /** Show live (X, Y) coordinate and luminance telemetry badge */
  showTelemetry?: boolean;
  /** Accessible label for keyboard navigation */
  ariaLabel?: string;
  className?: string;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Paints a high-contrast monochrome architectural light study for standalone fallback use. */
function drawProceduralArchitecture(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "oklch(0.92 0 0)");
  bg.addColorStop(0.55, "oklch(0.76 0 0)");
  bg.addColorStop(1, "oklch(0.38 0 0)");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Diagonal architectural sunlight beam
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(w * 0.14, 0);
  ctx.lineTo(w * 0.62, 0);
  ctx.lineTo(w * 0.96, h);
  ctx.lineTo(w * 0.42, h);
  ctx.closePath();
  ctx.clip();
  const beam = ctx.createLinearGradient(0, 0, w, h);
  beam.addColorStop(0, "rgba(255,255,255,0.62)");
  beam.addColorStop(1, "rgba(255,255,255,0.06)");
  ctx.fillStyle = beam;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // Rhythmic colonnade ribs
  const cols = 7;
  const colW = w / (cols * 1.9);
  for (let i = 0; i < cols; i += 1) {
    const x = w * 0.08 + i * (w * 0.84) / (cols - 1) - colW * 0.5;
    const colGrad = ctx.createLinearGradient(x, 0, x + colW, 0);
    colGrad.addColorStop(0, "oklch(0.20 0 0)");
    colGrad.addColorStop(0.45, "oklch(0.46 0 0)");
    colGrad.addColorStop(1, "oklch(0.14 0 0)");
    ctx.fillStyle = colGrad;
    ctx.fillRect(x, h * 0.12, colW, h * 0.78);
  }

  // Sculptural floating monolith ring
  ctx.strokeStyle = "oklch(0.95 0 0)";
  ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.015);
  ctx.beginPath();
  ctx.arc(w * 0.54, h * 0.48, Math.min(w, h) * 0.24, 0, Math.PI * 2);
  ctx.stroke();

  // Floor horizon shadow
  const floor = ctx.createLinearGradient(0, h * 0.72, 0, h);
  floor.addColorStop(0, "rgba(18,18,18,0)");
  floor.addColorStop(1, "rgba(18,18,18,0.68)");
  ctx.fillStyle = floor;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);
}

/** Draws an image using object-fit: cover geometry into a canvas of size (w, h). */
function drawCoverImage(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number) {
  const iw = img.naturalWidth || w;
  const ih = img.naturalHeight || h;
  const scale = Math.max(w / iw, h / ih);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (iw - sw) * 0.5;
  const sy = (ih - sh) * 0.5;
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
}

export function AsciiInspectionLens({
  src,
  alt = "Optical ASCII inspection scene",
  charset = " .:-=+*#%@",
  lensRadius = 76,
  cellSize = 7,
  contrast = 1.25,
  invert = false,
  initialPosition = { x: 0.54, y: 0.48 },
  showTelemetry = true,
  ariaLabel = "ASCII optical inspection lens",
  className = "",
}: AsciiInspectionLensProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const targetPosRef = React.useRef({ x: clamp(initialPosition.x, 0.08, 0.92), y: clamp(initialPosition.y, 0.1, 0.9) });
  const currentPosRef = React.useRef({ x: clamp(initialPosition.x, 0.08, 0.92), y: clamp(initialPosition.y, 0.1, 0.9) });
  const draggingRef = React.useRef(false);
  const pointerIdRef = React.useRef<number | null>(null);
  const requestPaintRef = React.useRef<(() => void) | null>(null);

  const [telemetry, setTelemetry] = React.useState({
    x: Math.round(clamp(initialPosition.x, 0.08, 0.92) * 100),
    y: Math.round(clamp(initialPosition.y, 0.1, 0.9) * 100),
    luma: 52,
  });

  const safeCharset = charset.length >= 2 ? charset : " .:-=+*#%@";
  const safeCell = clamp(Math.round(cellSize), 5, 16);
  const safeContrast = clamp(contrast, 0.5, 2.5);
  const renderOptsRef = React.useRef({
    charset: safeCharset,
    lensRadius,
    cellSize: safeCell,
    contrast: safeContrast,
    invert,
    showTelemetry,
  });
  renderOptsRef.current = {
    charset: safeCharset,
    lensRadius,
    cellSize: safeCell,
    contrast: safeContrast,
    invert,
    showTelemetry,
  };

  React.useEffect(() => {
    requestPaintRef.current?.();
  }, [safeCharset, lensRadius, safeCell, safeContrast, invert, showTelemetry]);

  React.useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!container || !canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sampleCanvas = document.createElement("canvas");
    const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });
    if (!sampleCtx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let frameId = 0;
    let lastTime = 0;
    let visible = true;
    let sampledPixels: Uint8ClampedArray | null = null;
    let loadedImg: HTMLImageElement | null = null;
    let imageReady = false;
    let lastTelemetryPush = 0;

    function rebuildSourceBuffer() {
      if (!sampleCtx || width <= 0 || height <= 0) return;
      sampleCanvas.width = width;
      sampleCanvas.height = height;
      sampleCtx.clearRect(0, 0, width, height);
      if (loadedImg && imageReady) {
        try {
          drawCoverImage(sampleCtx, loadedImg, width, height);
          sampledPixels = sampleCtx.getImageData(0, 0, width, height).data;
          return;
        } catch {
          // Cross-origin image tainted canvas; gracefully use procedural architectural study
        }
      }
      drawProceduralArchitecture(sampleCtx, width, height);
      sampledPixels = sampleCtx.getImageData(0, 0, width, height).data;
    }

    function paint(now: number) {
      frameId = 0;
      if (!ctx || !visible || width <= 0 || height <= 0) return;

      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      const target = targetPosRef.current;
      const cur = currentPosRef.current;
      if (reducedMotion.matches) {
        cur.x = target.x;
        cur.y = target.y;
      } else {
        const factor = 1 - Math.exp(-16 * dt);
        cur.x += (target.x - cur.x) * factor;
        cur.y += (target.y - cur.y) * factor;
      }

      const opts = renderOptsRef.current;
      const cx = cur.x * width;
      const cy = cur.y * height;
      const r = clamp(opts.lensRadius, 36, Math.min(width, height) * 0.44);

      ctx.clearRect(0, 0, width, height);

      // Draw crisp base backdrop (either image or procedural architecture)
      if (loadedImg && imageReady) {
        drawCoverImage(ctx, loadedImg, width, height);
      } else {
        ctx.drawImage(sampleCanvas, 0, 0, width, height);
      }

      // Subtle global dim outside the lens for optical focus
      ctx.save();
      ctx.fillStyle = "rgba(10, 10, 12, 0.10)";
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      // Optical lens drop shadow
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.shadowColor = "rgba(0, 0, 0, 0.34)";
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = "rgba(14, 14, 16, 0.94)";
      ctx.fill();
      ctx.restore();

      // Interior ASCII glyph matrix clipped to the circular lens
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r - 1.5, 0, Math.PI * 2);
      ctx.clip();

      // Darkroom glass well inside the lens
      const wellGrad = ctx.createRadialGradient(cx - r * 0.25, cy - r * 0.25, r * 0.1, cx, cy, r);
      wellGrad.addColorStop(0, "rgb(24, 24, 27)");
      wellGrad.addColorStop(1, "rgb(11, 11, 13)");
      ctx.fillStyle = wellGrad;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

      // Sample pixel luminance grid aligned to scene space so glyphs feel anchored to the underlying photograph
      const step = opts.cellSize;
      const startX = Math.floor((cx - r) / step) * step;
      const endX = Math.ceil((cx + r) / step) * step;
      const startY = Math.floor((cy - r) / step) * step;
      const endY = Math.ceil((cy + r) / step) * step;

      ctx.font = `600 ${Math.max(6, Math.round(step * 1.15))}px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const activeCharset = opts.charset;
      const maxIdx = activeCharset.length - 1;
      const rSq = (r - 2) * (r - 2);
      let lumaSum = 0;
      let lumaCount = 0;

      if (sampledPixels) {
        for (let gy = startY; gy <= endY; gy += step) {
          const sy = Math.round(gy + step * 0.5);
          if (sy < 0 || sy >= height) continue;
          const dy = sy - cy;
          const dySq = dy * dy;
          if (dySq > rSq) continue;

          for (let gx = startX; gx <= endX; gx += step) {
            const sx = Math.round(gx + step * 0.5);
            if (sx < 0 || sx >= width) continue;
            const dx = sx - cx;
            const distSq = dx * dx + dySq;
            if (distSq > rSq) continue;

            const offset = (sy * width + sx) * 4;
            const red = sampledPixels[offset];
            const green = sampledPixels[offset + 1];
            const blue = sampledPixels[offset + 2];
            let lum = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
            lum = clamp((lum - 0.5) * opts.contrast + 0.5, 0, 1);
            lumaSum += lum;
            lumaCount += 1;

            const mapped = opts.invert ? 1 - lum : lum;
            const charIdx = Math.round(mapped * maxIdx);
            const ch = activeCharset[charIdx];
            if (ch === " ") continue;

            const edgeDist = Math.sqrt(distSq) / (r - 2);
            const edgeFade = edgeDist > 0.82 ? 1 - (edgeDist - 0.82) / 0.18 : 1;
            const shade = Math.round(135 + mapped * 118);
            const alpha = clamp((0.36 + mapped * 0.64) * edgeFade, 0, 1);
            ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${alpha.toFixed(3)})`;
            ctx.fillText(ch, sx, sy);
          }
        }
      }

      // Subtle inner spherical glass sheen
      const sheen = ctx.createLinearGradient(cx - r, cy - r, cx + r * 0.5, cy + r * 0.5);
      sheen.addColorStop(0, "rgba(255, 255, 255, 0.14)");
      sheen.addColorStop(0.32, "rgba(255, 255, 255, 0.03)");
      sheen.addColorStop(0.55, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = sheen;
      ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.restore();

      // Precision outer optical bezel & degree ticks
      ctx.save();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.72)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 1.2, 0, Math.PI * 2);
      ctx.stroke();

      // 12 precision bezel ticks (4 cardinal longer)
      for (let i = 0; i < 12; i += 1) {
        const angle = (i / 12) * Math.PI * 2;
        const cardinal = i % 3 === 0;
        const innerR = r - (cardinal ? 6.5 : 3.8);
        const outerR = r - 0.5;
        ctx.strokeStyle = cardinal ? "rgba(255, 255, 255, 0.78)" : "rgba(255, 255, 255, 0.36)";
        ctx.lineWidth = cardinal ? 1.2 : 0.9;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
        ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
        ctx.stroke();
      }

      // Delicate center focal crosshair
      ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(cx - 5, cy);
      ctx.lineTo(cx - 2, cy);
      ctx.moveTo(cx + 2, cy);
      ctx.lineTo(cx + 5, cy);
      ctx.moveTo(cx, cy - 5);
      ctx.lineTo(cx, cy - 2);
      ctx.moveTo(cx, cy + 2);
      ctx.lineTo(cx, cy + 5);
      ctx.stroke();
      ctx.restore();

      // Throttled telemetry state update for crisp readout pill
      if (opts.showTelemetry && now - lastTelemetryPush > 48) {
        lastTelemetryPush = now;
        const nextX = Math.round(cur.x * 100);
        const nextY = Math.round(cur.y * 100);
        const nextLuma = lumaCount > 0 ? Math.round((lumaSum / lumaCount) * 100) : 0;
        setTelemetry((prev) =>
          prev.x === nextX && prev.y === nextY && prev.luma === nextLuma
            ? prev
            : { x: nextX, y: nextY, luma: nextLuma },
        );
      }

      const dist = Math.hypot(target.x - cur.x, target.y - cur.y);
      if (!reducedMotion.matches && dist > 0.0008) {
        frameId = requestAnimationFrame(paint);
      } else {
        lastTime = 0;
      }
    }

    function schedulePaint() {
      if (!visible || frameId) return;
      frameId = requestAnimationFrame(paint);
    }

    requestPaintRef.current = schedulePaint;

    function resize() {
      if (!container || !canvas || !ctx) return;
      const rect = container.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      rebuildSourceBuffer();
      paint(performance.now());
    }

    let active = true;
    if (src) {
      const img = new Image();
      if (/^https?:\/\//i.test(src) && !src.startsWith(window.location.origin)) {
        img.crossOrigin = "anonymous";
      }
      img.decoding = "async";
      img.onload = () => {
        if (!active) return;
        loadedImg = img;
        imageReady = true;
        rebuildSourceBuffer();
        paint(performance.now());
      };
      img.onerror = () => {
        if (!active) return;
        loadedImg = null;
        imageReady = false;
        rebuildSourceBuffer();
        paint(performance.now());
      };
      img.src = src;
    }

    const ro = new ResizeObserver(resize);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedulePaint();
      else if (frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
        lastTime = 0;
      }
    });

    const onMotionChange = () => schedulePaint();
    reducedMotion.addEventListener("change", onMotionChange);
    ro.observe(container);
    io.observe(container);
    resize();

    return () => {
      active = false;
      requestPaintRef.current = null;
      if (frameId) cancelAnimationFrame(frameId);
      ro.disconnect();
      io.disconnect();
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }, [src]);

  const updateTargetFromClient = React.useCallback((clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    targetPosRef.current = {
      x: clamp((clientX - rect.left) / rect.width, 0.06, 0.94),
      y: clamp((clientY - rect.top) / rect.height, 0.08, 0.92),
    };
    requestPaintRef.current?.();
  }, []);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch" && !draggingRef.current) return;
    updateTargetFromClient(event.clientX, event.clientY);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    draggingRef.current = true;
    pointerIdRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateTargetFromClient(event.clientX, event.clientY);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current === event.pointerId && event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    draggingRef.current = false;
    pointerIdRef.current = null;
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 0.14 : 0.06;
    const cur = targetPosRef.current;
    let nextX = cur.x;
    let nextY = cur.y;
    let handled = true;

    if (event.key === "ArrowLeft") nextX -= step;
    else if (event.key === "ArrowRight") nextX += step;
    else if (event.key === "ArrowUp") nextY -= step;
    else if (event.key === "ArrowDown") nextY += step;
    else if (event.key === "Home") {
      nextX = clamp(initialPosition.x, 0.08, 0.92);
      nextY = clamp(initialPosition.y, 0.1, 0.9);
    } else {
      handled = false;
    }

    if (!handled) return;
    event.preventDefault();
    targetPosRef.current = { x: clamp(nextX, 0.06, 0.94), y: clamp(nextY, 0.08, 0.92) };
    requestPaintRef.current?.();
  };

  return (
    <div
      ref={containerRef}
      role="application"
      aria-roledescription="optical inspection lens"
      aria-label={ariaLabel}
      tabIndex={0}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      className={`group relative w-full max-w-full min-w-0 cursor-crosshair select-none overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none touch-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${className}`}
    >
      <canvas ref={canvasRef} role="img" aria-label={alt} className="block size-full" />

      {showTelemetry ? (
        <div
          aria-live="off"
          className="pointer-events-none absolute right-2.5 bottom-2.5 flex items-center gap-2 rounded-full border border-border/80 bg-background/85 px-2.5 py-1 font-mono text-[11px] tabular-nums text-foreground backdrop-blur-sm"
        >
          <span>
            X {String(telemetry.x).padStart(2, "0")}
          </span>
          <span className="text-muted-foreground">/</span>
          <span>
            Y {String(telemetry.y).padStart(2, "0")}
          </span>
          <span className="text-muted-foreground">·</span>
          <span className="text-muted-foreground">L {String(telemetry.luma).padStart(2, "0")}%</span>
        </div>
      ) : null}
    </div>
  );
}

export default AsciiInspectionLens;
