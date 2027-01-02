"use client";

import * as React from "react";

export type AgentExpression = "idle" | "curious" | "thinking" | "listening" | "sleeping";
export type AvatarShell = "aperture" | "monolith" | "visor";

export interface AgentExpressionAvatarProps {
  /** Controlled expressive state */
  expression?: AgentExpression;
  /** Initial state when uncontrolled */
  defaultExpression?: AgentExpression;
  /** Fired when clicking an interactive avatar cycles expression */
  onExpressionChange?: (expression: AgentExpression) => void;
  /** Geometric optical housing style */
  shell?: AvatarShell;
  /** Canvas diameter/width in px */
  size?: number;
  /** Smoothly track pointer movement across the viewport */
  trackPointer?: boolean;
  /** Optional external normalized gaze vector (-1..1) overriding pointer tracking */
  gazeTarget?: { x: number; y: number } | null;
  /** Allow clicking/keyboard press to trigger a blink or cycle expression */
  interactive?: boolean;
  /** Accessible description */
  ariaLabel?: string;
  className?: string;
}

const EXPRESSION_ORDER: AgentExpression[] = [
  "idle",
  "curious",
  "thinking",
  "listening",
  "sleeping",
];

function parseRgbLuminance(colorStr: string): number {
  const match = colorStr.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (!match) return 0.15;
  const r = Number(match[1]) / 255;
  const g = Number(match[2]) / 255;
  const b = Number(match[3]) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function AgentExpressionAvatar({
  expression,
  defaultExpression = "idle",
  onExpressionChange,
  shell = "aperture",
  size = 128,
  trackPointer = true,
  gazeTarget = null,
  interactive = true,
  ariaLabel,
  className = "",
}: AgentExpressionAvatarProps) {
  const [localExpression, setLocalExpression] =
    React.useState<AgentExpression>(defaultExpression);
  const currentExpression = expression ?? localExpression;

  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const exprRef = React.useRef<AgentExpression>(currentExpression);
  const shellRef = React.useRef<AvatarShell>(shell);
  const trackRef = React.useRef<boolean>(trackPointer);
  const externalGazeRef = React.useRef<{ x: number; y: number } | null>(gazeTarget);
  const pointerGazeRef = React.useRef<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });
  const manualBlinkRef = React.useRef<number>(0);
  const invalidateRef = React.useRef<(() => void) | null>(null);

  React.useLayoutEffect(() => {
    exprRef.current = currentExpression;
    shellRef.current = shell;
    trackRef.current = trackPointer;
    externalGazeRef.current = gazeTarget;
    invalidateRef.current?.();
  }, [currentExpression, shell, trackPointer, gazeTarget, className]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let rafId = 0;
    let lastNow = 0;
    let elapsed = 0;

    // Animated physical state
    let gazeX = 0;
    let gazeY = 0;
    let velX = 0;
    let velY = 0;
    let eyeOpen = 1;
    let eyeTilt = 0;
    let eyeSquint = 0;
    let nextBlinkAt = 2.6;
    let blinkProgress = 0;
    let saccadeX = 0;
    let saccadeY = 0;
    let nextSaccadeAt = 1.9;

    const isDarkTheme = () => {
      const fg = getComputedStyle(canvas).color;
      return parseRgbLuminance(fg) > 0.55;
    };

    const schedule = () => {
      if (visible && !document.hidden && !rafId) {
        rafId = requestAnimationFrame(render);
      }
    };

    const render = (now: number) => {
      rafId = 0;
      if (!canvas.isConnected) return;

      const reduced = reducedQuery.matches;
      const dt = lastNow ? Math.min(0.05, (now - lastNow) / 1000) : 0;
      lastNow = now;
      if (!reduced) elapsed += dt;

      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const px = Math.round(size * dpr);
      if (canvas.width !== px || canvas.height !== px) {
        canvas.width = px;
        canvas.height = px;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      const dark = isDarkTheme();
      const expr = exprRef.current;
      const activeShell = shellRef.current;
      const cx = size / 2;
      const cy = size / 2;
      const unit = size / 128;

      // Update idle micro-saccades & blinking
      if (!reduced && dt > 0) {
        if (elapsed >= nextSaccadeAt) {
          const seed = Math.sin(elapsed * 12.9898) * 43758.5453;
          const frac1 = seed - Math.floor(seed);
          const seed2 = Math.cos(elapsed * 78.233) * 19341.123;
          const frac2 = seed2 - Math.floor(seed2);
          saccadeX = (frac1 - 0.5) * 0.42;
          saccadeY = (frac2 - 0.5) * 0.28;
          nextSaccadeAt = elapsed + 2.1 + frac1 * 2.4;
        }

        if (manualBlinkRef.current > 0) {
          blinkProgress = Math.max(blinkProgress, 0.01);
          manualBlinkRef.current = 0;
        }

        if (expr !== "sleeping") {
          if (blinkProgress > 0) {
            blinkProgress += dt * 7.2;
            if (blinkProgress >= 1) {
              blinkProgress = 0;
              nextBlinkAt = elapsed + 3.1 + ((Math.sin(elapsed * 3.7) + 1) * 1.1);
            }
          } else if (elapsed >= nextBlinkAt) {
            blinkProgress = 0.01;
          }
        } else {
          blinkProgress = 0;
        }
      }

      // Compute target gaze & eyelid pose per expression
      let targetX = 0;
      let targetY = 0;
      let targetOpen = 1;
      let targetTilt = 0;
      let targetSquint = 0;

      const ext = externalGazeRef.current;
      const ptr = pointerGazeRef.current;
      const hasPointer = Boolean(ext) || (trackRef.current && ptr.active);
      const rawPx = ext ? ext.x : ptr.x;
      const rawPy = ext ? ext.y : ptr.y;

      if (expr === "idle") {
        targetX = hasPointer && !reduced ? rawPx * 0.72 : reduced ? 0 : saccadeX;
        targetY = hasPointer && !reduced ? rawPy * 0.58 : reduced ? 0 : saccadeY;
        targetOpen = 1;
        targetTilt = hasPointer && !reduced ? rawPx * 0.05 : 0;
      } else if (expr === "curious") {
        targetX = hasPointer && !reduced ? rawPx * 0.92 : 0.28;
        targetY = hasPointer && !reduced ? rawPy * 0.75 - 0.08 : -0.14;
        targetOpen = 1.18;
        targetTilt = hasPointer && !reduced ? rawPx * 0.12 : 0.1;
      } else if (expr === "thinking") {
        targetX = reduced ? 0.34 : Math.sin(elapsed * 1.25) * 0.52;
        targetY = reduced ? -0.34 : -0.36 + Math.cos(elapsed * 2.1) * 0.08;
        targetOpen = 0.72;
        targetSquint = 0.35;
      } else if (expr === "listening") {
        targetX = hasPointer && !reduced ? rawPx * 0.45 : 0;
        targetY = hasPointer && !reduced ? rawPy * 0.38 : 0;
        targetOpen = reduced ? 1.06 : 1.04 + Math.sin(elapsed * 3.2) * 0.06;
      } else if (expr === "sleeping") {
        targetX = 0;
        targetY = 0.24;
        targetOpen = 0.06;
      }

      // Critically damped spring for gaze
      if (reduced || !dt) {
        gazeX = targetX;
        gazeY = targetY;
        velX = 0;
        velY = 0;
        eyeOpen = targetOpen;
        eyeTilt = targetTilt;
        eyeSquint = targetSquint;
      } else {
        const omega = expr === "curious" ? 16 : 12;
        const decay = Math.exp(-omega * dt);
        const ax = velX + omega * (gazeX - targetX);
        const ay = velY + omega * (gazeY - targetY);
        gazeX = targetX + (gazeX - targetX + ax * dt) * decay;
        gazeY = targetY + (gazeY - targetY + ay * dt) * decay;
        velX = (velX - omega * ax * dt) * decay;
        velY = (velY - omega * ay * dt) * decay;

        const lerp = 1 - Math.exp(-13 * dt);
        eyeOpen += (targetOpen - eyeOpen) * lerp;
        eyeTilt += (targetTilt - eyeTilt) * lerp;
        eyeSquint += (targetSquint - eyeSquint) * lerp;
      }

      // Palette derived cleanly from theme polarity
      const shellBgTop = dark ? "#232327" : "#faf9f6";
      const shellBgBot = dark ? "#161619" : "#eceae3";
      const wellBgTop = dark ? "#0e0e11" : "#1c1c20";
      const wellBgBot = dark ? "#17171c" : "#27272c";
      const rimStroke = dark ? "rgba(255,255,255,0.12)" : "rgba(20,20,20,0.12)";
      const highlightRim = dark ? "rgba(255,255,255,0.18)" : "rgba(255,255,255,0.88)";
      const tickColor = dark ? "rgba(255,255,255,0.22)" : "rgba(20,20,20,0.2)";
      const pupilMain = "#f8fafc";
      const accentSky = dark ? "rgba(125,211,252,0.88)" : "rgba(56,189,248,0.9)";
      const accentAmber = "rgba(251,191,36,0.9)";
      const accentEmerald = "rgba(52,211,153,0.9)";

      const breathe =
        reduced || expr !== "sleeping"
          ? 0
          : Math.sin(elapsed * 1.55) * 1.2 * unit;

      // 1. Listening concentric acoustic ripples (outside housing)
      if (expr === "listening") {
        const ringCount = 2;
        for (let i = 0; i < ringCount; i++) {
          const phase = reduced ? 0.35 + i * 0.3 : (elapsed * 0.55 + i * 0.5) % 1;
          const r = (48 + phase * 14) * unit;
          const alpha = (1 - phase) * (dark ? 0.3 : 0.22);
          ctx.beginPath();
          if (activeShell === "aperture") {
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
          } else {
            const pad = (14 - phase * 10) * unit;
            drawRoundedRectPath(
              ctx,
              pad,
              activeShell === "visor" ? pad + 14 * unit : pad,
              size - pad * 2,
              activeShell === "visor" ? size - (pad + 14 * unit) * 2 : size - pad * 2,
              activeShell === "visor" ? 999 : 28 * unit,
            );
          }
          ctx.strokeStyle = `rgba(56, 189, 248, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.25 * unit;
          ctx.stroke();
        }
      }

      // 2. Outer precision instrument housing
      ctx.save();
      ctx.translate(cx, cy + breathe * 0.5);
      ctx.rotate(eyeTilt * 0.38);
      ctx.translate(-cx, -(cy + breathe * 0.5));

      const shellGrad = ctx.createLinearGradient(0, 10 * unit, 0, size - 10 * unit);
      shellGrad.addColorStop(0, shellBgTop);
      shellGrad.addColorStop(1, shellBgBot);

      const wellGrad = ctx.createLinearGradient(0, 20 * unit, 0, size - 20 * unit);
      wellGrad.addColorStop(0, wellBgTop);
      wellGrad.addColorStop(1, wellBgBot);

      if (activeShell === "aperture") {
        const outerR = 49 * unit;
        const innerR = 37 * unit;

        // Outer ring body
        ctx.beginPath();
        ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
        ctx.fillStyle = shellGrad;
        ctx.fill();
        ctx.lineWidth = 1 * unit;
        ctx.strokeStyle = rimStroke;
        ctx.stroke();

        // Top specular chamfer
        ctx.beginPath();
        ctx.arc(cx, cy, outerR - 0.8 * unit, Math.PI * 1.15, Math.PI * 1.85);
        ctx.strokeStyle = highlightRim;
        ctx.lineWidth = 1 * unit;
        ctx.stroke();

        // Cardinal optical reticle ticks
        ctx.strokeStyle = tickColor;
        ctx.lineWidth = 1 * unit;
        for (let i = 0; i < 4; i++) {
          const angle = (i * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(angle) * (innerR + 3 * unit), cy + Math.sin(angle) * (innerR + 3 * unit));
          ctx.lineTo(cx + Math.cos(angle) * (outerR - 3.5 * unit), cy + Math.sin(angle) * (outerR - 3.5 * unit));
          ctx.stroke();
        }

        // Thinking orbital arc on bezel
        if (expr === "thinking") {
          const a0 = reduced ? -Math.PI * 0.65 : elapsed * 2.4;
          ctx.beginPath();
          ctx.arc(cx, cy, innerR + 5.5 * unit, a0, a0 + Math.PI * 0.55);
          ctx.strokeStyle = accentAmber;
          ctx.lineWidth = 1.6 * unit;
          ctx.lineCap = "round";
          ctx.stroke();
        }

        // Recessed lens well
        ctx.beginPath();
        ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
        ctx.fillStyle = wellGrad;
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.08)";
        ctx.lineWidth = 1 * unit;
        ctx.stroke();
      } else if (activeShell === "monolith") {
        const pad = 16 * unit;
        const box = size - pad * 2;
        drawRoundedRectPath(ctx, pad, pad, box, box, 26 * unit);
        ctx.fillStyle = shellGrad;
        ctx.fill();
        ctx.lineWidth = 1 * unit;
        ctx.strokeStyle = rimStroke;
        ctx.stroke();

        const wellPad = 24 * unit;
        const wellBox = size - wellPad * 2;
        drawRoundedRectPath(ctx, wellPad, wellPad, wellBox, wellBox, 18 * unit);
        ctx.fillStyle = wellGrad;
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.08)";
        ctx.stroke();

        // Corner status LED
        const ledColor =
          expr === "thinking"
            ? accentAmber
            : expr === "listening"
              ? accentSky
              : expr === "curious"
                ? accentEmerald
                : expr === "sleeping"
                  ? "rgba(148,163,184,0.35)"
                  : "rgba(226,232,240,0.45)";
        ctx.beginPath();
        ctx.arc(cx, pad + 4.2 * unit, 1.8 * unit, 0, Math.PI * 2);
        ctx.fillStyle = ledColor;
        ctx.fill();
      } else {
        // Visor shell: wide precision optical capsule
        const w = 104 * unit;
        const h = 68 * unit;
        const x = (size - w) / 2;
        const y = (size - h) / 2;
        drawRoundedRectPath(ctx, x, y, w, h, h / 2);
        ctx.fillStyle = shellGrad;
        ctx.fill();
        ctx.lineWidth = 1 * unit;
        ctx.strokeStyle = rimStroke;
        ctx.stroke();

        const vw = 88 * unit;
        const vh = 52 * unit;
        const vx = (size - vw) / 2;
        const vy = (size - vh) / 2;
        drawRoundedRectPath(ctx, vx, vy, vw, vh, vh / 2);
        ctx.fillStyle = wellGrad;
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.09)";
        ctx.stroke();
      }

      // 3. Subtle optical lens reflection inside well
      ctx.save();
      const glareGrad = ctx.createRadialGradient(
        cx - 12 * unit,
        cy - 16 * unit,
        2 * unit,
        cx - 10 * unit,
        cy - 14 * unit,
        36 * unit,
      );
      glareGrad.addColorStop(0, "rgba(255,255,255,0.11)");
      glareGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = glareGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 36 * unit, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 4. Expressive eyes / optical pupils
      const travelX = (activeShell === "visor" ? 13 : 9.5) * unit;
      const travelY = (activeShell === "visor" ? 6.5 : 8.5) * unit;
      const faceX = cx + gazeX * travelX;
      const faceY = cy + gazeY * travelY + breathe * 0.4;
      const eyeSpacing = (activeShell === "visor" ? 16 : 12.5) * unit;

      const blinkFactor =
        blinkProgress > 0 ? Math.sin(blinkProgress * Math.PI) : 0;
      const openScale = Math.max(0.06, eyeOpen * (1 - blinkFactor * 0.94));

      if (expr === "sleeping") {
        // Serene downward crescent eyelids
        ctx.strokeStyle = "rgba(226, 232, 240, 0.78)";
        ctx.lineWidth = 2.4 * unit;
        ctx.lineCap = "round";
        for (const side of [-1, 1]) {
          const ex = faceX + side * eyeSpacing;
          ctx.beginPath();
          ctx.arc(ex, faceY - 1 * unit, 6.2 * unit, Math.PI * 0.16, Math.PI * 0.84);
          ctx.stroke();
        }

        // Gently drifting sleep motes (omitted in reduced motion)
        if (!reduced) {
          for (let i = 0; i < 3; i++) {
            const p = (elapsed * 0.36 + i * 0.33) % 1;
            const mx = cx + (15 + p * 10 + Math.sin(p * 6 + i) * 2) * unit;
            const my = cy - (8 + p * 18) * unit;
            const alpha = Math.sin(p * Math.PI) * 0.65;
            ctx.beginPath();
            ctx.arc(mx, my, (1.3 + i * 0.35) * unit, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(226, 232, 240, ${alpha.toFixed(3)})`;
            ctx.fill();
          }
        }
      } else {
        for (const side of [-1, 1]) {
          const ex = faceX + side * eyeSpacing;
          const curiousBoost = expr === "curious" && side === 1 ? 1.14 : 1;
          const baseW = (activeShell === "visor" ? 8.2 : 7.2) * unit * curiousBoost;
          const baseH =
            (activeShell === "visor" ? 14.5 : 13.5) *
            unit *
            openScale *
            (1 - eyeSquint * 0.3) *
            curiousBoost;

          const ey = faceY + (expr === "curious" && side === 1 ? -1.2 * unit : 0);

          // Soft optical halo behind each pupil
          const haloColor =
            expr === "listening"
              ? "rgba(125,211,252,0.26)"
              : expr === "thinking"
                ? "rgba(251,191,36,0.2)"
                : "rgba(248,250,252,0.16)";
          const halo = ctx.createRadialGradient(ex, ey, 1, ex, ey, 14 * unit);
          halo.addColorStop(0, haloColor);
          halo.addColorStop(1, "rgba(248,250,252,0)");
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(ex, ey, 14 * unit, 0, Math.PI * 2);
          ctx.fill();

          // Crisp optical capsule eye
          ctx.fillStyle = pupilMain;
          drawRoundedRectPath(
            ctx,
            ex - baseW / 2,
            ey - baseH / 2,
            baseW,
            Math.max(2 * unit, baseH),
            baseW / 2,
          );
          ctx.fill();

          // Micro catchlight dot on awake eyes
          if (openScale > 0.45) {
            ctx.fillStyle =
              expr === "listening"
                ? accentSky
                : expr === "thinking"
                  ? accentAmber
                  : "rgba(15, 23, 42, 0.28)";
            ctx.beginPath();
            ctx.arc(
              ex + baseW * 0.16,
              ey - baseH * 0.22,
              1.15 * unit,
              0,
              Math.PI * 2,
            );
            ctx.fill();
          }
        }
      }

      ctx.restore();

      if (!reduced) {
        schedule();
      }
    };

    const sync = () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
      lastNow = 0;
      if (visible && !document.hidden) {
        render(performance.now());
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!trackRef.current || reducedQuery.matches) return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width * 1.65);
      const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height * 1.65);
      pointerGazeRef.current = {
        x: Math.tanh(dx),
        y: Math.tanh(dy),
        active: true,
      };
      schedule();
    };

    const handlePointerReset = () => {
      pointerGazeRef.current.active = false;
    };

    invalidateRef.current = () => {
      if (reducedQuery.matches) {
        render(performance.now());
      } else {
        schedule();
      }
    };

    // Paint initial frame immediately
    render(performance.now());

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    io.observe(canvas);

    const mo = new MutationObserver(() => {
      invalidateRef.current?.();
    });
    for (let el: HTMLElement | null = canvas; el; el = el.parentElement) {
      mo.observe(el, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme", "data-stage-light"],
      });
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerReset);
    window.addEventListener("blur", handlePointerReset);
    document.addEventListener("visibilitychange", sync);
    reducedQuery.addEventListener("change", sync);

    return () => {
      invalidateRef.current = null;
      cancelAnimationFrame(rafId);
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerReset);
      window.removeEventListener("blur", handlePointerReset);
      document.removeEventListener("visibilitychange", sync);
      reducedQuery.removeEventListener("change", sync);
    };
  }, [size]);

  const handleActivate = () => {
    if (!interactive) return;
    manualBlinkRef.current = 1;
    const idx = EXPRESSION_ORDER.indexOf(currentExpression);
    const next = EXPRESSION_ORDER[(idx + 1) % EXPRESSION_ORDER.length];
    if (expression === undefined) setLocalExpression(next);
    onExpressionChange?.(next);
  };

  return (
    <div
      className={["inline-flex items-center justify-center text-foreground", className]
        .filter(Boolean)
        .join(" ")}
      style={{ width: size, height: size }}
    >
      <canvas
        ref={canvasRef}
        role={interactive ? "button" : "img"}
        tabIndex={interactive ? 0 : undefined}
        aria-label={ariaLabel ?? `Agent avatar (${shell}, ${currentExpression})`}
        onClick={handleActivate}
        onKeyDown={(event) => {
          if (!interactive || (event.key !== "Enter" && event.key !== " ")) return;
          event.preventDefault();
          handleActivate();
        }}
        style={{ width: size, height: size }}
        className={
          interactive
            ? "cursor-pointer select-none rounded-3xl focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]"
            : "select-none"
        }
      />
    </div>
  );
}
