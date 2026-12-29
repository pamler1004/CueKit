"use client";

import * as React from "react";

export type ThinkingParticlesState = "idle" | "thinking" | "streaming" | "done";

export interface ThinkingParticlesProps {
  /** Current semantic state controlling particle formation */
  state?: ThinkingParticlesState;
  /** Number of rendered particles (recommended 160–240) */
  particleCount?: number;
  /** Preferred canvas width in CSS pixels (responsive inside smaller containers) */
  width?: number;
  /** Preferred canvas height in CSS pixels */
  height?: number;
  /** Draw subtle connecting neural filaments between nearby particles */
  showFilaments?: boolean;
  /** Enable smooth pointer repulsion and click impulse */
  interactive?: boolean;
  /** Accessible label for screen readers */
  ariaLabel?: string;
  /** Optional wrapper classes */
  className?: string;
}

interface SwarmParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  seed: number;
  angle: number;
  ring: number;
  ribbon: number;
  size: number;
  alphaBias: number;
}

function fract(n: number): number {
  return n - Math.floor(n);
}

function hash(n: number): number {
  return fract(Math.sin(n * 127.1 + 311.7) * 43758.5453123);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function createSwarm(count: number): SwarmParticle[] {
  const safeCount = clamp(Math.round(count), 60, 360);
  const particles: SwarmParticle[] = [];
  for (let i = 0; i < safeCount; i++) {
    const ratio = i / safeCount;
    const angle = ratio * Math.PI * 2;
    const h1 = hash(i + 3.1);
    const h2 = hash(i * 2.3 + 47.9);
    const r = 0.45 + h1 * 0.35;
    particles.push({
      x: Math.cos(angle) * r,
      y: Math.sin(angle) * r,
      vx: 0,
      vy: 0,
      seed: h1,
      angle,
      ring: i % 3,
      ribbon: i % 4,
      size: 1.05 + h2 * 1.2,
      alphaBias: 0.65 + h2 * 0.35,
    });
  }
  return particles;
}

function sampleCssRgb(el: HTMLElement): { r: number; g: number; b: number; isDark: boolean } {
  const colorStr = getComputedStyle(el).color || "rgb(23, 23, 23)";
  if (typeof document === "undefined") {
    return { r: 23, g: 23, b: 23, isDark: false };
  }
  const probe = document.createElement("canvas");
  probe.width = 1;
  probe.height = 1;
  const pCtx = probe.getContext("2d", { willReadFrequently: true });
  if (!pCtx) return { r: 23, g: 23, b: 23, isDark: false };
  pCtx.fillStyle = colorStr;
  pCtx.fillRect(0, 0, 1, 1);
  const data = pCtx.getImageData(0, 0, 1, 1).data;
  const r = data[0];
  const g = data[1];
  const b = data[2];
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return { r, g, b, isDark: luminance > 0.55 };
}

function computeTarget(
  p: SwarmParticle,
  index: number,
  total: number,
  state: ThinkingParticlesState,
  t: number,
  aspect: number,
): [number, number] {
  const ratio = index / Math.max(1, total);

  if (state === "idle") {
    // Calm breathing dual halo
    const ringRadius = p.ring === 0 ? 0.36 : p.ring === 1 ? 0.56 : 0.72;
    const breathe = 1 + Math.sin(t * 1.15 + p.ring * 0.9 + p.seed * 3.1) * 0.055;
    const drift = t * (p.ring === 1 ? -0.18 : 0.22);
    const theta = p.angle + drift;
    const r = ringRadius * breathe;
    return [Math.cos(theta) * r * Math.min(aspect, 1.28), Math.sin(theta) * r];
  }

  if (state === "thinking") {
    // Swirling 3-arm neural vortex with pulsing core
    if (index % 5 === 0) {
      // Dense orbital core
      const coreAngle = p.angle * 2 + t * 1.85;
      const coreR = 0.14 + p.seed * 0.16 + Math.sin(t * 2.6 + p.seed * 6) * 0.035;
      return [Math.cos(coreAngle) * coreR, Math.sin(coreAngle) * coreR];
    }
    const arm = index % 3;
    const armProgress = ((index / 3) % (total / 3)) / Math.max(1, total / 3);
    const radius = 0.24 + Math.pow(armProgress, 0.78) * 0.62;
    const swirl = arm * ((Math.PI * 2) / 3) + armProgress * 3.8 - t * (1.25 - armProgress * 0.45);
    const wave = Math.sin(t * 2.4 - armProgress * 5.2) * 0.065;
    const r = radius + wave;
    return [Math.cos(swirl) * r * Math.min(aspect, 1.32), Math.sin(swirl) * r];
  }

  if (state === "streaming") {
    // Directional multi-ribbon stream flowing left-to-right
    const speed = 0.34 + p.ribbon * 0.045;
    const u = fract(ratio * 1.0 + t * speed + p.seed * 0.15);
    const x = (u * 2 - 1) * Math.min(aspect * 0.94, 1.48);
    const laneOffset = (p.ribbon - 1.5) * 0.24;
    const wave =
      Math.sin(x * 3.2 - t * 4.4 + p.ribbon * 0.9) * 0.16 +
      Math.cos(x * 6.0 - t * 2.8 + p.seed * 4) * 0.05;
    const y = laneOffset + wave;
    return [x, y];
  }

  // "done": Crystalline 8-fold ring convergence
  const symmetry = 8;
  const theta = ratio * Math.PI * 2 + t * 0.14;
  const facet = 1 + 0.075 * Math.cos(theta * symmetry);
  const layer = index % 4 === 0 ? 0.42 : 0.68;
  const settle = 1 + Math.sin(t * 1.4 + (index % 4)) * 0.015;
  const r = layer * facet * settle;
  return [Math.cos(theta) * r, Math.sin(theta) * r];
}

export function ThinkingParticles({
  state = "thinking",
  particleCount = 200,
  width = 340,
  height = 200,
  showFilaments = true,
  interactive = true,
  ariaLabel,
  className = "",
}: ThinkingParticlesProps) {
  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const stateRef = React.useRef<ThinkingParticlesState>(state);
  const filamentsRef = React.useRef<boolean>(showFilaments);
  const interactiveRef = React.useRef<boolean>(interactive);

  const pointerRef = React.useRef<{
    x: number;
    y: number;
    active: boolean;
    burst: number;
  }>({ x: 0, y: 0, active: false, burst: 0 });
  const restartRef = React.useRef<(() => void) | null>(null);

  stateRef.current = state;
  filamentsRef.current = showFilaments;
  interactiveRef.current = interactive;

  React.useEffect(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particles = createSwarm(particleCount);
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let ink = sampleCssRgb(wrapper);
    let cssW = wrapper.clientWidth || width;
    let cssH = wrapper.clientHeight || height;
    let visible = true;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const syncCanvasSize = () => {
      cssW = Math.max(120, wrapper.clientWidth || width);
      cssH = Math.max(96, wrapper.clientHeight || height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.round(cssW * dpr);
      const ph = Math.round(cssH * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
    };
    syncCanvasSize();

    const drawFrame = (now: number) => {
      const dt = Math.min(0.04, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (!visible || document.hidden) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      const reduced = reducedQuery.matches;
      if (!reduced) elapsed += dt;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      const curState = stateRef.current;
      const drawLinks = filamentsRef.current;
      const canInteract = interactiveRef.current;
      const ptr = pointerRef.current;

      if (ptr.burst > 0) {
        ptr.burst = Math.max(0, ptr.burst - dt * 3.2);
      }

      const cx = cssW * 0.5;
      const cy = cssH * 0.5;
      const unit = Math.min(cssW, cssH) * 0.46;
      const aspect = cssW / Math.max(1, cssH);
      const { r, g, b, isDark } = ink;
      const rgb = `${r}, ${g}, ${b}`;

      // Subtle atmospheric aura
      const auraR = Math.min(cssW, cssH) * 0.56;
      const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, auraR);
      const auraAlpha = curState === "done" ? (isDark ? 0.08 : 0.05) : isDark ? 0.1 : 0.06;
      aura.addColorStop(0, `rgba(${rgb}, ${auraAlpha})`);
      aura.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, auraR, 0, Math.PI * 2);
      ctx.fill();

      // Update particles
      const stiffness = curState === "done" ? 11.5 : curState === "thinking" ? 8.2 : 7.0;
      const spring = reduced ? 1 : Math.min(1, dt * stiffness);
      const damping = reduced ? 0 : Math.pow(0.84, dt * 60);

      const screenX = new Float32Array(particles.length);
      const screenY = new Float32Array(particles.length);
      const particleAlpha = new Float32Array(particles.length);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const [tx, ty] = computeTarget(p, i, particles.length, curState, elapsed, aspect);

        if (reduced) {
          p.x = tx;
          p.y = ty;
          p.vx = 0;
          p.vy = 0;
        } else {
          // Seamless wrap when streaming across horizontal edges
          if (curState === "streaming" && Math.abs(tx - p.x) > 1.35) {
            p.x = tx;
            p.y = ty;
            p.vx = 0;
            p.vy = 0;
          } else {
            p.vx = (p.vx + (tx - p.x) * spring * 0.44) * damping;
            p.vy = (p.vy + (ty - p.y) * spring * 0.44) * damping;

            if (canInteract && ptr.active) {
              const dx = p.x - ptr.x;
              const dy = p.y - ptr.y;
              const distSq = dx * dx + dy * dy;
              const radiusSq = 0.34;
              if (distSq < radiusSq && distSq > 0.0001) {
                const dist = Math.sqrt(distSq);
                const strength = (Math.sqrt(radiusSq) - dist) * (0.055 + ptr.burst * 0.16);
                p.vx += (dx / dist) * strength;
                p.vy += (dy / dist) * strength;
              }
            }

            p.x += p.vx;
            p.y += p.vy;
          }
        }

        const sx = cx + p.x * unit;
        const sy = cy + p.y * unit;
        screenX[i] = sx;
        screenY[i] = sy;

        let edgeFade = 1;
        if (curState === "streaming") {
          const edgeRatio = Math.abs(sx - cx) / Math.max(1, cssW * 0.48);
          edgeFade = clamp(1 - Math.max(0, edgeRatio - 0.72) / 0.28, 0, 1);
        }

        const shimmer = reduced ? 0.9 : 0.76 + 0.24 * Math.sin(elapsed * 2.2 + p.seed * 12);
        const baseAlpha = isDark ? 0.86 : 0.78;
        particleAlpha[i] = edgeFade * shimmer * p.alphaBias * baseAlpha;
      }

      // Draw subtle neural connecting filaments using O(N) spatial grid
      if (drawLinks) {
        const linkDist =
          curState === "thinking"
            ? Math.min(34, unit * 0.38)
            : curState === "streaming"
              ? Math.min(30, unit * 0.34)
              : Math.min(26, unit * 0.29);
        const linkDistSq = linkDist * linkDist;
        const cellSize = Math.max(16, linkDist);
        const grid = new Map<number, number[]>();

        for (let i = 0; i < particles.length; i++) {
          if (particleAlpha[i] < 0.08) continue;
          const gx = Math.floor(screenX[i] / cellSize);
          const gy = Math.floor(screenY[i] / cellSize);
          const key = (gx + 500) * 1000 + (gy + 500);
          let bucket = grid.get(key);
          if (!bucket) {
            bucket = [];
            grid.set(key, bucket);
          }
          bucket.push(i);
        }

        ctx.lineWidth = 0.65;
        const maxLinkAlpha =
          curState === "thinking"
            ? isDark
              ? 0.24
              : 0.17
            : isDark
              ? 0.16
              : 0.12;

        for (let i = 0; i < particles.length; i++) {
          const aAlpha = particleAlpha[i];
          if (aAlpha < 0.08) continue;
          const ax = screenX[i];
          const ay = screenY[i];
          const gx = Math.floor(ax / cellSize);
          const gy = Math.floor(ay / cellSize);
          let connections = 0;

          for (let ox = -1; ox <= 1 && connections < 2; ox++) {
            for (let oy = -1; oy <= 1 && connections < 2; oy++) {
              const bucket = grid.get((gx + ox + 500) * 1000 + (gy + oy + 500));
              if (!bucket) continue;
              for (let bIdx = 0; bIdx < bucket.length && connections < 2; bIdx++) {
                const j = bucket[bIdx];
                if (j <= i) continue;
                const dx = screenX[j] - ax;
                const dy = screenY[j] - ay;
                const dSq = dx * dx + dy * dy;
                if (dSq < linkDistSq && dSq > 1) {
                  const falloff = 1 - Math.sqrt(dSq) / linkDist;
                  const lineAlpha = falloff * falloff * maxLinkAlpha * Math.min(aAlpha, particleAlpha[j]);
                  if (lineAlpha > 0.012) {
                    ctx.strokeStyle = `rgba(${rgb}, ${lineAlpha.toFixed(3)})`;
                    ctx.beginPath();
                    ctx.moveTo(ax, ay);
                    ctx.lineTo(screenX[j], screenY[j]);
                    ctx.stroke();
                    connections++;
                  }
                }
              }
            }
          }
        }
      }

      // Draw crisp particles
      for (let i = 0; i < particles.length; i++) {
        const alpha = particleAlpha[i];
        if (alpha <= 0.015) continue;
        const p = particles[i];
        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(screenX[i], screenY[i], p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduced) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const restart = () => {
      cancelAnimationFrame(rafId);
      lastTime = performance.now();
      ink = sampleCssRgb(wrapper);
      rafId = requestAnimationFrame(drawFrame);
    };
    restartRef.current = restart;

    const resizeObserver = new ResizeObserver(() => {
      syncCanvasSize();
      if (reducedQuery.matches) restart();
    });
    resizeObserver.observe(wrapper);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) lastTime = performance.now();
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(wrapper);

    const themeObserver = new MutationObserver(() => {
      ink = sampleCssRgb(wrapper);
      if (reducedQuery.matches) restart();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    });

    const onVisibilityChange = () => {
      if (!document.hidden) lastTime = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    reducedQuery.addEventListener("change", restart);

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      restartRef.current = null;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      reducedQuery.removeEventListener("change", restart);
    };
  }, [particleCount, width, height]);

  // Redraw single static frame when reduced-motion is active and state/showFilaments changes
  React.useEffect(() => {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedQuery.matches) {
      restartRef.current?.();
    }
  }, [state, showFilaments]);

  const updatePointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const unit = Math.min(rect.width, rect.height) * 0.46;
    if (unit <= 0) return;
    pointerRef.current.x = (e.clientX - rect.left - rect.width * 0.5) / unit;
    pointerRef.current.y = (e.clientY - rect.top - rect.height * 0.5) / unit;
    pointerRef.current.active = true;
  };

  return (
    <div
      ref={wrapperRef}
      style={{ maxWidth: width, height }}
      className={[
        "relative w-full overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={ariaLabel ?? `AI ${state} particle field`}
        onPointerMove={updatePointer}
        onPointerEnter={updatePointer}
        onPointerLeave={() => {
          pointerRef.current.active = false;
        }}
        onPointerDown={(e) => {
          updatePointer(e);
          pointerRef.current.burst = 1;
        }}
        className={[
          "block h-full w-full select-none",
          interactive ? "cursor-pointer touch-none" : "",
        ].join(" ")}
      />
    </div>
  );
}
