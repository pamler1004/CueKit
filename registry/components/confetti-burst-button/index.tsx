"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Sparkles } from "lucide-react";

export type ConfettiPalette = "monochrome" | "subtle";

export interface ConfettiBurstButtonProps {
  label?: string;
  palette?: ConfettiPalette;
  /** Number of particles spawned per click */
  particleCount?: number;
  /** Controlled counter value */
  count?: number;
  /** Initial counter value when uncontrolled */
  defaultCount?: number;
  onCountChange?: (count: number) => void;
  /** Display the click counter badge */
  showCount?: boolean;
  /** Fired on every burst trigger */
  onBurst?: (nextCount: number) => void;
  disabled?: boolean;
  className?: string;
}

type ParticleShape = "ribbon" | "square" | "diamond";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rotZ: number;
  rotZSpeed: number;
  tilt: number;
  tiltSpeed: number;
  wobblePhase: number;
  wobbleSpeed: number;
  color: string;
  shape: ParticleShape;
  age: number;
  maxAge: number;
}

const MAX_ACTIVE_PARTICLES = 240;
const GRAVITY = 640; // px/s^2
const AIR_DRAG_PER_FRAME = 0.962;

function getPaletteColors(palette: ConfettiPalette, isDark: boolean): string[] {
  if (palette === "subtle") {
    return isDark
      ? [
          "oklch(0.94 0.01 90)", // warm pearl
          "oklch(0.68 0 0)", // graphite silver
          "oklch(0.80 0.08 82)", // soft champagne
          "oklch(0.72 0.11 162)", // muted emerald
          "oklch(0.52 0 0)", // charcoal mist
        ]
      : [
          "oklch(0.22 0 0)", // obsidian graphite
          "oklch(0.54 0 0)", // warm slate
          "oklch(0.74 0.09 80)", // champagne gold
          "oklch(0.60 0.12 162)", // refined emerald
          "oklch(0.84 0.02 90)", // soft pearl
        ];
  }

  return isDark
    ? [
        "oklch(0.96 0 0)",
        "oklch(0.82 0 0)",
        "oklch(0.68 0 0)",
        "oklch(0.54 0 0)",
        "oklch(0.40 0 0)",
      ]
    : [
        "oklch(0.16 0 0)",
        "oklch(0.32 0 0)",
        "oklch(0.48 0 0)",
        "oklch(0.66 0 0)",
        "oklch(0.80 0 0)",
      ];
}

function pickShape(): ParticleShape {
  const r = Math.random();
  if (r < 0.56) return "ribbon";
  if (r < 0.84) return "square";
  return "diamond";
}

export function ConfettiBurstButton({
  label = "Celebrate",
  palette = "monochrome",
  particleCount = 34,
  count: controlledCount,
  defaultCount = 0,
  onCountChange,
  showCount = true,
  onBurst,
  disabled = false,
  className = "",
}: ConfettiBurstButtonProps) {
  const reduced = Boolean(useReducedMotion());
  const buttonRef = React.useRef<HTMLButtonElement>(null);

  const [uncontrolledCount, setUncontrolledCount] = React.useState(defaultCount);
  const isControlled = controlledCount !== undefined;
  const currentCount = isControlled ? controlledCount : uncontrolledCount;

  const [reducedPulse, setReducedPulse] = React.useState(false);
  const pulseTimerRef = React.useRef<number>(0);

  // Imperative high-DPI viewport canvas engine (mounted only while particles are active)
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const particlesRef = React.useRef<Particle[]>([]);
  const rafRef = React.useRef<number>(0);
  const lastFrameRef = React.useRef<number>(0);

  const teardownCanvas = React.useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    lastFrameRef.current = 0;
    particlesRef.current = [];
    if (canvasRef.current) {
      canvasRef.current.remove();
      canvasRef.current = null;
    }
  }, []);

  const syncCanvasSize = React.useCallback((canvas: HTMLCanvasElement) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }, []);

  const ensureCanvas = React.useCallback((): HTMLCanvasElement | null => {
    if (typeof document === "undefined") return null;
    if (canvasRef.current) return canvasRef.current;

    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.position = "fixed";
    canvas.style.inset = "0";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "9999";
    syncCanvasSize(canvas);
    document.body.appendChild(canvas);
    canvasRef.current = canvas;
    return canvas;
  }, [syncCanvasSize]);

  const startLoop = React.useCallback(() => {
    if (rafRef.current !== 0) return;

    const tick = (now: number) => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) {
        teardownCanvas();
        return;
      }

      const dt = lastFrameRef.current
        ? Math.min(0.05, Math.max(0.001, (now - lastFrameRef.current) / 1000))
        : 1 / 60;
      lastFrameRef.current = now;

      const width = window.innerWidth;
      const height = window.innerHeight;
      ctx.clearRect(0, 0, width, height);

      const dragFactor = Math.pow(AIR_DRAG_PER_FRAME, dt * 60);
      const list = particlesRef.current;
      let writeIdx = 0;

      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        p.age += dt;
        if (p.age >= p.maxAge || p.y > height + 40) {
          continue;
        }

        // Apply air drag, gravity, gentle lateral flutter, and 3D tumble
        p.vx *= dragFactor;
        p.vy = p.vy * dragFactor + GRAVITY * dt;
        p.wobblePhase += p.wobbleSpeed * dt;
        p.x += (p.vx + Math.sin(p.wobblePhase) * 24) * dt;
        p.y += p.vy * dt;
        p.rotZ += p.rotZSpeed * dt;
        p.tilt += p.tiltSpeed * dt;

        const lifeRatio = p.age / p.maxAge;
        const alpha = lifeRatio > 0.65 ? Math.max(0, 1 - (lifeRatio - 0.65) / 0.35) : 1;
        const flipScale = Math.cos(p.tilt);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotZ);
        ctx.scale(1, Math.abs(flipScale) < 0.14 ? (flipScale < 0 ? -0.14 : 0.14) : flipScale);
        // Subtle front/back shading depth during 3D flip
        ctx.globalAlpha = alpha * (0.72 + 0.28 * Math.abs(flipScale));
        ctx.fillStyle = p.color;

        if (p.shape === "ribbon") {
          ctx.beginPath();
          ctx.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 1.2);
          ctx.fill();
        } else if (p.shape === "square") {
          ctx.fillRect(-p.w / 2, -p.w / 2, p.w, p.w);
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -p.w * 0.68);
          ctx.lineTo(p.w * 0.56, 0);
          ctx.lineTo(0, p.w * 0.68);
          ctx.lineTo(-p.w * 0.56, 0);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        list[writeIdx++] = p;
      }

      list.length = writeIdx;

      if (list.length === 0) {
        teardownCanvas();
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    lastFrameRef.current = performance.now();
    rafRef.current = requestAnimationFrame(tick);
  }, [teardownCanvas]);

  React.useEffect(() => {
    const onResize = () => {
      if (canvasRef.current) {
        syncCanvasSize(canvasRef.current);
      }
    };
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      window.clearTimeout(pulseTimerRef.current);
      teardownCanvas();
    };
  }, [syncCanvasSize, teardownCanvas]);

  const spawnBurst = React.useCallback(() => {
    const el = buttonRef.current;
    if (!el) return;

    const canvas = ensureCanvas();
    if (!canvas) return;

    const rect = el.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height * 0.42;

    const isDark = document.documentElement.classList.contains("dark");
    const colors = getPaletteColors(palette, isDark);
    const countToSpawn = Math.max(8, Math.min(80, Math.round(particleCount)));

    const list = particlesRef.current;
    for (let i = 0; i < countToSpawn; i++) {
      // Upward-biased fan velocity cone: -128deg to -52deg
      const spreadDeg = -90 + (Math.random() - 0.5) * 76;
      const angle = (spreadDeg * Math.PI) / 180;
      const speed = 250 + Math.random() * 320;
      const shape = pickShape();

      list.push({
        x: originX + (Math.random() - 0.5) * Math.min(36, rect.width * 0.32),
        y: originY + (Math.random() - 0.5) * 6,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        w: shape === "ribbon" ? 6 + Math.random() * 4.5 : 4.2 + Math.random() * 2.8,
        h: shape === "ribbon" ? 2.6 + Math.random() * 1.8 : 4.2 + Math.random() * 2.8,
        rotZ: Math.random() * Math.PI * 2,
        rotZSpeed: (Math.random() - 0.5) * 7.5,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 5 + Math.random() * 7.5,
        wobblePhase: Math.random() * Math.PI * 2,
        wobbleSpeed: 3.5 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape,
        age: 0,
        maxAge: 0.95 + Math.random() * 0.65,
      });
    }

    if (list.length > MAX_ACTIVE_PARTICLES) {
      list.splice(0, list.length - MAX_ACTIVE_PARTICLES);
    }

    startLoop();
  }, [ensureCanvas, palette, particleCount, startLoop]);

  const handleClick = () => {
    if (disabled) return;
    const nextCount = currentCount + 1;

    if (!isControlled) {
      setUncontrolledCount(nextCount);
    }
    onCountChange?.(nextCount);
    onBurst?.(nextCount);

    if (reduced) {
      setReducedPulse(true);
      window.clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current = window.setTimeout(() => setReducedPulse(false), 260);
      return;
    }

    spawnBurst();
  };

  return (
    <motion.button
      ref={buttonRef}
      type="button"
      disabled={disabled}
      onClick={handleClick}
      whileTap={reduced || disabled ? undefined : { scale: 0.96 }}
      transition={{ duration: 0.12, ease: [0.22, 1, 0.36, 1] }}
      className={[
        "relative inline-flex h-10 select-none items-center justify-center gap-2 rounded-full border border-border bg-card px-4 text-[14px] font-medium tracking-[-0.01em] text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-colors",
        "hover:border-foreground/30 hover:bg-muted/45",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:pointer-events-none disabled:opacity-45",
        disabled ? "cursor-not-allowed" : "cursor-pointer",
        reducedPulse ? "ring-2 ring-foreground/30" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <Sparkles className="size-4 shrink-0 text-foreground/80" />
      <span>{label}</span>

      {showCount && (
        <span className="relative inline-flex h-5 min-w-[26px] items-center justify-center overflow-hidden rounded-full bg-muted px-2 font-mono text-[11.5px] font-medium tabular-nums text-muted-foreground ring-1 ring-inset ring-border/70">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={currentCount}
              initial={reduced ? false : { y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={reduced ? undefined : { y: -8, opacity: 0 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="inline-block"
            >
              {currentCount}
            </motion.span>
          </AnimatePresence>
        </span>
      )}
    </motion.button>
  );
}
