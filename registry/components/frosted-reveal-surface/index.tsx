"use client";

import * as React from "react";
import { Eye, Snowflake } from "lucide-react";

export interface FrostedRevealSurfaceProps {
  /** Background image revealed cleanly when frost is melted away */
  src?: string;
  /** Accessible alt text for the underlying image */
  alt?: string;
  /** Optional foreground/card content revealed underneath the frost layer */
  children?: React.ReactNode;
  /** Radius of the pointer melting brush in CSS pixels */
  brushRadius?: number;
  /** Speed at which melted frost re-condenses (0 disables refreezing, 1 is brisk) */
  refreezeRate?: number;
  /** Controlled cleared state (true = all frost melted) */
  cleared?: boolean;
  /** Initial cleared state when uncontrolled */
  defaultCleared?: boolean;
  /** Fired when the user toggles Clear / Re-frost */
  onClearedChange?: (cleared: boolean) => void;
  /** Paints a tasteful initial melted sweep on mount so the effect reads immediately */
  initialReveal?: boolean;
  /** Show the built-in keyboard-accessible Clear / Re-frost action button */
  showClearButton?: boolean;
  /** Label for the button when frost is present */
  clearLabel?: string;
  /** Label for the button when frost is cleared */
  refrostLabel?: string;
  /** Accessible name for the interactive frosted surface */
  ariaLabel?: string;
  className?: string;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** Generates a seamless crystalline frost grain tile once per mount. */
function buildCrystalPattern(ctx: CanvasRenderingContext2D, darkSurface: boolean) {
  const tile = document.createElement("canvas");
  tile.width = 128;
  tile.height = 128;
  const tctx = tile.getContext("2d");
  if (!tctx) return null;

  const img = tctx.createImageData(128, 128);
  let seed = 42197;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const n1 = (seed >>> 24) & 255;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const n2 = (seed >>> 24) & 255;
    const crystal = n1 > 218 ? 255 : darkSurface ? 165 + ((n2 * 70) >> 8) : 210 + ((n2 * 45) >> 8);
    img.data[i] = crystal;
    img.data[i + 1] = Math.min(255, crystal + 4);
    img.data[i + 2] = Math.min(255, crystal + 10);
    img.data[i + 3] = n1 > 236 ? 72 : 24 + ((n2 * 30) >> 8);
  }
  tctx.putImageData(img, 0, 0);

  // Delicate frost micro-scratches for realistic cold-glass grain
  tctx.strokeStyle = darkSurface ? "rgba(220, 232, 246, 0.10)" : "rgba(255, 255, 255, 0.24)";
  tctx.lineWidth = 0.7;
  for (let i = 0; i < 18; i += 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const x = (seed >>> 24) * 0.5;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const y = (seed >>> 24) * 0.5;
    const angle = ((seed >>> 16) & 255) * 0.025;
    const len = 8 + ((seed >>> 8) & 15);
    tctx.beginPath();
    tctx.moveTo(x, y);
    tctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    tctx.stroke();
  }

  return ctx.createPattern(tile, "repeat");
}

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

function FallbackMonolithBackdrop() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 480 300"
      preserveAspectRatio="xMidYMid slice"
      className="size-full select-none"
    >
      <defs>
        <linearGradient id="cue-frost-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="oklch(0.26 0.008 245)" />
          <stop offset="100%" stopColor="oklch(0.14 0.006 245)" />
        </linearGradient>
        <linearGradient id="cue-frost-slab" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="oklch(0.84 0.005 85)" />
          <stop offset="55%" stopColor="oklch(0.56 0.006 240)" />
          <stop offset="100%" stopColor="oklch(0.28 0.006 240)" />
        </linearGradient>
      </defs>
      <rect width="480" height="300" fill="url(#cue-frost-bg)" />
      <circle cx="348" cy="84" r="46" fill="oklch(0.92 0.006 85)" opacity="0.22" />
      <rect x="176" y="46" width="128" height="218" rx="4" fill="url(#cue-frost-slab)" />
      <rect x="196" y="72" width="32" height="164" fill="oklch(0.18 0.005 245)" opacity="0.45" />
      <rect x="0" y="240" width="480" height="60" fill="oklch(0.11 0.005 245)" />
    </svg>
  );
}

export function FrostedRevealSurface({
  src,
  alt = "Frosted optical reveal image",
  children,
  brushRadius = 52,
  refreezeRate = 0.28,
  cleared,
  defaultCleared = false,
  onClearedChange,
  initialReveal = true,
  showClearButton = true,
  clearLabel = "Clear frost",
  refrostLabel = "Re-frost",
  ariaLabel = "Interactive frosted glass surface",
  className = "",
}: FrostedRevealSurfaceProps) {
  const [innerCleared, setInnerCleared] = React.useState(defaultCleared);
  const isCleared = cleared ?? innerCleared;
  const isClearedRef = React.useRef(isCleared);
  isClearedRef.current = isCleared;

  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const lastPointRef = React.useRef<{ x: number; y: number } | null>(null);
  const pointerDownRef = React.useRef(false);
  const meltStrokeRef = React.useRef<((x0: number, y0: number, x1: number, y1: number) => void) | null>(null);
  const applyClearedStateRef = React.useRef<((clear: boolean) => void) | null>(null);

  const safeRadius = clamp(brushRadius, 20, 120);
  const safeRefreeze = clamp(refreezeRate, 0, 1);
  const radiusRef = React.useRef(safeRadius);
  radiusRef.current = safeRadius;
  const refreezeRef = React.useRef(safeRefreeze);
  refreezeRef.current = safeRefreeze;
  const wakeRefreezeRef = React.useRef<(() => void) | null>(null);

  const setClearedState = React.useCallback(
    (next: boolean) => {
      if (cleared === undefined) setInnerCleared(next);
      onClearedChange?.(next);
      applyClearedStateRef.current?.(next);
    },
    [cleared, onClearedChange],
  );

  React.useEffect(() => {
    applyClearedStateRef.current?.(isCleared);
  }, [isCleared]);

  React.useEffect(() => {
    if (safeRefreeze > 0) wakeRefreezeRef.current?.();
  }, [safeRefreeze]);

  React.useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!container || !canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");

    // Offscreen Buffer A: Pre-blurred frosted optical glass sheet
    const frostBuffer = document.createElement("canvas");
    const frostCtx = frostBuffer.getContext("2d");
    // Offscreen Buffer B: Dynamic alpha mask (opaque = frozen, transparent = melted)
    const maskBuffer = document.createElement("canvas");
    const maskCtx = maskBuffer.getContext("2d");
    // Tiny scratch buffer for cross-browser blur downscale
    const blurScratch = document.createElement("canvas");
    const blurCtx = blurScratch.getContext("2d");
    // 1x1 probe for theme detection
    const probe = document.createElement("canvas");
    probe.width = 1;
    probe.height = 1;
    const probeCtx = probe.getContext("2d", { willReadFrequently: true });

    if (!frostCtx || !maskCtx || !blurCtx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let frameId = 0;
    let lastTime = 0;
    let visible = true;
    let darkTheme = false;
    let loadedImg: HTMLImageElement | null = null;
    let imageReady = false;
    let meltActivity = 0;
    let refreezeCarry = 0;
    let didInitialSweep = false;

    function detectTheme() {
      if (!container || !probeCtx) return;
      const bg = getComputedStyle(container).backgroundColor;
      probeCtx.clearRect(0, 0, 1, 1);
      probeCtx.fillStyle = bg;
      probeCtx.fillRect(0, 0, 1, 1);
      const [r, g, b] = probeCtx.getImageData(0, 0, 1, 1).data;
      darkTheme = r * 0.213 + g * 0.715 + b * 0.072 < 120;
    }

    function rebuildFrostSheet() {
      if (!frostCtx || !blurCtx || width <= 0 || height <= 0) return;
      frostBuffer.width = width;
      frostBuffer.height = height;
      frostCtx.clearRect(0, 0, width, height);

      if (loadedImg && imageReady) {
        // One-time multi-step downscale+upscale optical blur (fast & Safari-safe, never per-frame)
        const bw = Math.max(24, Math.round(width / 11));
        const bh = Math.max(16, Math.round(height / 11));
        blurScratch.width = bw;
        blurScratch.height = bh;
        blurCtx.imageSmoothingEnabled = true;
        blurCtx.imageSmoothingQuality = "high";
        drawCoverImage(blurCtx, loadedImg, bw, bh);

        frostCtx.imageSmoothingEnabled = true;
        frostCtx.imageSmoothingQuality = "high";
        frostCtx.drawImage(blurScratch, 0, 0, bw, bh, 0, 0, width, height);

        // Cool frosted optical condensation veil over blurred scene
        const veil = frostCtx.createLinearGradient(0, 0, width, height);
        if (darkTheme) {
          veil.addColorStop(0, "rgba(208, 220, 232, 0.42)");
          veil.addColorStop(0.5, "rgba(182, 196, 210, 0.34)");
          veil.addColorStop(1, "rgba(196, 210, 224, 0.46)");
        } else {
          veil.addColorStop(0, "rgba(244, 248, 252, 0.56)");
          veil.addColorStop(0.5, "rgba(232, 238, 244, 0.46)");
          veil.addColorStop(1, "rgba(240, 245, 250, 0.58)");
        }
        frostCtx.fillStyle = veil;
        frostCtx.fillRect(0, 0, width, height);
      } else {
        // Translucent frosted glass sheet for arbitrary children content
        const base = frostCtx.createLinearGradient(0, 0, width, height);
        if (darkTheme) {
          base.addColorStop(0, "rgba(44, 48, 56, 0.86)");
          base.addColorStop(0.5, "rgba(34, 38, 46, 0.80)");
          base.addColorStop(1, "rgba(48, 52, 60, 0.88)");
        } else {
          base.addColorStop(0, "rgba(242, 245, 248, 0.88)");
          base.addColorStop(0.5, "rgba(232, 236, 242, 0.82)");
          base.addColorStop(1, "rgba(245, 247, 250, 0.90)");
        }
        frostCtx.fillStyle = base;
        frostCtx.fillRect(0, 0, width, height);
      }

      // Layer crystalline ice-grain texture
      const crystal = buildCrystalPattern(frostCtx, darkTheme);
      if (crystal) {
        frostCtx.fillStyle = crystal;
        frostCtx.fillRect(0, 0, width, height);
      }

      // Natural perimeter frost thickening vignette
      const edge = frostCtx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        Math.min(width, height) * 0.25,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.72,
      );
      edge.addColorStop(0, "rgba(255, 255, 255, 0)");
      edge.addColorStop(1, darkTheme ? "rgba(218, 228, 240, 0.24)" : "rgba(255, 255, 255, 0.36)");
      frostCtx.fillStyle = edge;
      frostCtx.fillRect(0, 0, width, height);
    }

    function resetMask(clearAll: boolean) {
      if (!maskCtx || width <= 0 || height <= 0) return;
      maskBuffer.width = width;
      maskBuffer.height = height;
      maskCtx.globalCompositeOperation = "source-over";
      maskCtx.clearRect(0, 0, width, height);
      if (!clearAll) {
        maskCtx.fillStyle = "rgba(255, 255, 255, 1)";
        maskCtx.fillRect(0, 0, width, height);
      }
      meltActivity = 0;
      refreezeCarry = 0;
    }

    function stampMelt(x: number, y: number, radius: number) {
      if (!maskCtx) return;
      maskCtx.save();
      maskCtx.globalCompositeOperation = "destination-out";
      const grad = maskCtx.createRadialGradient(x, y, radius * 0.14, x, y, radius);
      grad.addColorStop(0, "rgba(0, 0, 0, 0.96)");
      grad.addColorStop(0.55, "rgba(0, 0, 0, 0.62)");
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      maskCtx.fillStyle = grad;
      maskCtx.beginPath();
      maskCtx.arc(x, y, radius, 0, Math.PI * 2);
      maskCtx.fill();
      maskCtx.restore();
    }

    function paintInitialArc() {
      if (!initialReveal || isClearedRef.current || width <= 0 || height <= 0) return;
      const r = Math.min(radiusRef.current * 0.92, Math.min(width, height) * 0.24);
      const steps = 16;
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const px = width * (0.30 + t * 0.34);
        const py = height * (0.58 - Math.sin(t * Math.PI) * 0.16 - t * 0.12);
        stampMelt(px, py, r * (0.78 + 0.28 * Math.sin(t * Math.PI)));
      }
      // Keep the initial reveal crisp on mount until pointer interaction begins
      meltActivity = 0;
    }

    function compositeFrame() {
      if (!ctx || width <= 0 || height <= 0) return;
      ctx.clearRect(0, 0, width, height);
      if (isClearedRef.current) return;

      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(frostBuffer, 0, 0, width, height);
      ctx.globalCompositeOperation = "destination-in";
      ctx.drawImage(maskBuffer, 0, 0, width, height);
      ctx.restore();
    }

    function tick(now: number) {
      frameId = 0;
      if (!visible || document.hidden || width <= 0 || height <= 0) {
        lastTime = 0;
        return;
      }

      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      const rate = refreezeRef.current;
      const shouldRefreeze = !isClearedRef.current && rate > 0 && !reducedMotion.matches && meltActivity > 0;
      if (shouldRefreeze && maskCtx) {
        // Accumulate sub-bit alpha increments so refreeze is silky even at slow rates
        refreezeCarry += rate * dt * 0.55;
        if (refreezeCarry >= 0.012) {
          const stepAlpha = Math.min(0.09, refreezeCarry);
          refreezeCarry = 0;
          maskCtx.save();
          maskCtx.globalCompositeOperation = "source-over";
          maskCtx.fillStyle = `rgba(255, 255, 255, ${stepAlpha.toFixed(4)})`;
          maskCtx.fillRect(0, 0, width, height);
          maskCtx.restore();
        }
        meltActivity = Math.max(0, meltActivity - dt * (0.14 + rate * 0.34));
      }

      compositeFrame();

      if (shouldRefreeze && meltActivity > 0) {
        frameId = requestAnimationFrame(tick);
      } else {
        lastTime = 0;
      }
    }

    function scheduleTick() {
      if (!visible || document.hidden || frameId) return;
      frameId = requestAnimationFrame(tick);
    }

    wakeRefreezeRef.current = () => {
      if (meltActivity > 0 && refreezeRef.current > 0 && !reducedMotion.matches) {
        scheduleTick();
      }
    };

    meltStrokeRef.current = (x0: number, y0: number, x1: number, y1: number) => {
      if (isClearedRef.current || width <= 0 || height <= 0) return;
      const radius = radiusRef.current;
      const dist = Math.hypot(x1 - x0, y1 - y0);
      const spacing = Math.max(4, radius * 0.24);
      const steps = Math.max(1, Math.ceil(dist / spacing));
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const jx = (Math.sin((x1 + i) * 0.31) * radius) * 0.05;
        const jy = (Math.cos((y1 + i) * 0.29) * radius) * 0.05;
        stampMelt(x0 + (x1 - x0) * t + jx, y0 + (y1 - y0) * t + jy, radius);
      }
      meltActivity = 1;
      compositeFrame();
      if (refreezeRef.current > 0 && !reducedMotion.matches) {
        scheduleTick();
      }
    };

    applyClearedStateRef.current = (clearAll: boolean) => {
      resetMask(clearAll);
      compositeFrame();
    };

    function resize() {
      if (!container || !canvas || !ctx) return;
      const rect = container.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));
      if (nextW === width && nextH === height) return;
      width = nextW;
      height = nextH;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      detectTheme();
      rebuildFrostSheet();
      resetMask(isClearedRef.current);
      if (!didInitialSweep) {
        didInitialSweep = true;
        paintInitialArc();
      }
      compositeFrame();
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
        rebuildFrostSheet();
        compositeFrame();
      };
      img.onerror = () => {
        if (!active) return;
        loadedImg = null;
        imageReady = false;
        rebuildFrostSheet();
        compositeFrame();
      };
      img.src = src;
    }

    const ro = new ResizeObserver(resize);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && meltActivity > 0 && refreezeRef.current > 0 && !reducedMotion.matches) {
        scheduleTick();
      } else if (!visible && frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
        lastTime = 0;
      }
    });

    const themeObserver = new MutationObserver(() => {
      detectTheme();
      rebuildFrostSheet();
      compositeFrame();
    });
    for (let el = container.parentElement; el; el = el.parentElement) {
      themeObserver.observe(el, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    }

    const onVisibility = () => {
      if (document.hidden) {
        if (frameId) {
          cancelAnimationFrame(frameId);
          frameId = 0;
          lastTime = 0;
        }
      } else if (visible && meltActivity > 0 && refreezeRef.current > 0 && !reducedMotion.matches) {
        scheduleTick();
      }
    };

    const onMotionChange = () => {
      if (reducedMotion.matches && frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
        lastTime = 0;
      } else if (!reducedMotion.matches && meltActivity > 0 && refreezeRef.current > 0) {
        scheduleTick();
      }
    };

    const onSystemTheme = () => {
      detectTheme();
      rebuildFrostSheet();
      compositeFrame();
    };

    ro.observe(container);
    io.observe(container);
    document.addEventListener("visibilitychange", onVisibility);
    reducedMotion.addEventListener("change", onMotionChange);
    systemTheme.addEventListener("change", onSystemTheme);
    resize();

    return () => {
      active = false;
      meltStrokeRef.current = null;
      applyClearedStateRef.current = null;
      wakeRefreezeRef.current = null;
      if (frameId) cancelAnimationFrame(frameId);
      ro.disconnect();
      io.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      reducedMotion.removeEventListener("change", onMotionChange);
      systemTheme.removeEventListener("change", onSystemTheme);
    };
  }, [src, initialReveal]);

  const toLocalPoint = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return null;
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;
    pointerDownRef.current = true;
    const pt = toLocalPoint(event.clientX, event.clientY);
    if (!pt) return;
    lastPointRef.current = pt;
    meltStrokeRef.current?.(pt.x, pt.y, pt.x, pt.y);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch" && !pointerDownRef.current) return;
    const pt = toLocalPoint(event.clientX, event.clientY);
    if (!pt) return;
    const prev = lastPointRef.current ?? pt;
    meltStrokeRef.current?.(prev.x, prev.y, pt.x, pt.y);
    lastPointRef.current = pt;
  };

  const handlePointerEnd = () => {
    pointerDownRef.current = false;
    lastPointRef.current = null;
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      setClearedState(!isCleared);
    }
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={ariaLabel}
      tabIndex={0}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerLeave={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onKeyDown={handleKeyDown}
      className={`relative w-full max-w-full min-w-0 cursor-crosshair select-none overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none touch-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${className}`}
    >
      {/* Underlying sharp visual layer */}
      <div className="absolute inset-0 size-full">
        {src ? (
          <img src={src} alt={alt} draggable={false} className="size-full select-none object-cover" />
        ) : children ? (
          children
        ) : (
          <FallbackMonolithBackdrop />
        )}
      </div>

      {/* Optional overlay slot when both src and children are provided */}
      {src && children ? <div className="relative z-[1] size-full">{children}</div> : null}

      {/* Interactive HiDPI frosted condensation glass layer */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 block size-full"
      />

      {/* Keyboard-accessible Clear / Re-frost button */}
      {showClearButton ? (
        <button
          type="button"
          aria-pressed={isCleared}
          onClick={(e) => {
            e.stopPropagation();
            setClearedState(!isCleared);
          }}
          className="absolute top-3 right-3 z-20 inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border/85 bg-background/85 px-3.5 text-[13px] font-medium text-foreground backdrop-blur-md transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]"
        >
          {isCleared ? (
            <Snowflake className="size-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <Eye className="size-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{isCleared ? refrostLabel : clearLabel}</span>
        </button>
      ) : null}
    </div>
  );
}

export default FrostedRevealSurface;
