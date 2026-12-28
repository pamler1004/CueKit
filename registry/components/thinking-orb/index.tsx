"use client";

import * as React from "react";

export type OrbState = "idle" | "thinking" | "listening" | "responding" | "done";

export interface ThinkingOrbProps {
  state?: OrbState;
  size?: number;
  particleCount?: number;
  audioLevel?: number;
  interactive?: boolean;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  seed: number;
  phi: number;
  theta: number;
  size: number;
}

function createParticles(count: number): Particle[] {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (i / Math.max(1, count - 1)) * 2;
    const radius = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const phi = Math.acos(Math.max(-1, Math.min(1, y)));
    return {
      x: Math.cos(theta) * radius,
      y,
      z: Math.sin(theta) * radius,
      vx: 0,
      vy: 0,
      vz: 0,
      seed: (i * 1.6180339) % 1,
      phi,
      theta,
      size: 1.15 + ((i * 7) % 5) * 0.24,
    };
  });
}

function targetFor(
  p: Particle,
  index: number,
  total: number,
  state: OrbState,
  t: number,
  audioLevel: number,
): [number, number, number] {
  const ratio = index / Math.max(1, total);

  if (state === "idle") {
    const breathe = 0.78 + Math.sin(t * 1.3 + p.seed * 6) * 0.05;
    const rot = t * 0.35;
    const baseR = Math.sin(p.phi) * breathe;
    const a = p.theta + rot;
    return [Math.cos(a) * baseR, Math.cos(p.phi) * breathe, Math.sin(a) * baseR];
  }

  if (state === "thinking") {
    // Dual intertwined orbital helices + inner core
    const band = index % 3;
    if (band === 0) {
      const a = ratio * Math.PI * 10 + t * 1.45;
      const r = 0.78 + Math.sin(a * 2 + t * 2) * 0.12;
      return [Math.cos(a) * r, Math.sin(a * 0.5 + t) * 0.45, Math.sin(a) * r];
    }
    if (band === 1) {
      const a = ratio * Math.PI * 10 - t * 1.15;
      const r = 0.64 + Math.cos(a * 2 - t * 1.6) * 0.14;
      return [Math.sin(a) * r, Math.cos(a) * r * 0.75, Math.cos(a * 0.5 - t) * 0.52];
    }
    const coreR = 0.32 + Math.sin(t * 2.4 + p.seed * 8) * 0.07;
    const a = p.theta + t * 1.9;
    return [Math.cos(a) * Math.sin(p.phi) * coreR, Math.cos(p.phi) * coreR, Math.sin(a) * Math.sin(p.phi) * coreR];
  }

  if (state === "listening") {
    // Audio-reactive concentric wave ring
    const ring = index % 2 === 0 ? 0.72 : 0.46;
    const angle = ratio * Math.PI * 2 + t * 0.65;
    const wave =
      Math.sin(angle * 6 + t * 5.2) * (0.08 + audioLevel * 0.22) +
      Math.cos(angle * 3 - t * 3.4) * (0.04 + audioLevel * 0.12);
    const r = ring + wave;
    return [Math.cos(angle) * r, Math.sin(angle) * r, Math.sin(angle * 4 + t * 3) * 0.16];
  }

  if (state === "responding") {
    // Pulsing rhythmic lattice expanding outward
    const pulse = 0.84 + Math.sin(t * 3.6 - p.phi * 2.5) * 0.15;
    const a = p.theta + t * 0.85;
    const r = Math.sin(p.phi) * pulse;
    return [Math.cos(a) * r, Math.cos(p.phi) * pulse, Math.sin(a) * r];
  }

  // done: serene tight halo
  const angle = ratio * Math.PI * 2 + t * 0.25;
  const r = 0.62 + (index % 4 === 0 ? 0.06 : 0);
  return [Math.cos(angle) * r, Math.sin(angle) * r, Math.sin(angle * 2) * 0.08];
}

export function ThinkingOrb({
  state = "thinking",
  size = 168,
  particleCount = 180,
  audioLevel = 0.45,
  interactive = true,
  className = "",
}: ThinkingOrbProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const stateRef = React.useRef(state);
  const audioRef = React.useRef(audioLevel);
  const pointerRef = React.useRef<{ x: number; y: number; active: boolean; burst: number }>({
    x: 0,
    y: 0,
    active: false,
    burst: 0,
  });

  stateRef.current = state;
  audioRef.current = audioLevel;

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particles = createParticles(particleCount);
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 },
    );
    observer.observe(canvas);

    const drawFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!visible || document.hidden) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      const reduced = reducedQuery.matches;
      if (!reduced) elapsed += dt;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelSize = Math.round(size * dpr);
      if (canvas.width !== pixelSize || canvas.height !== pixelSize) {
        canvas.width = pixelSize;
        canvas.height = pixelSize;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      const fgColor = getComputedStyle(canvas).color || "#171717";
      const cx = size / 2;
      const cy = size / 2;
      const scale = size * 0.36;
      const curState = stateRef.current;
      const curAudio = Math.max(0, Math.min(1, audioRef.current));
      const ptr = pointerRef.current;

      if (ptr.burst > 0) ptr.burst = Math.max(0, ptr.burst - dt * 3.5);

      const spring = reduced ? 1 : Math.min(1, dt * 8.5);
      const damping = reduced ? 0 : Math.pow(0.82, dt * 60);

      const projected: Array<{ sx: number; sy: number; depth: number; radius: number }> = [];

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const [tx, ty, tz] = targetFor(p, i, particles.length, curState, elapsed, curAudio);

        if (reduced) {
          p.x = tx;
          p.y = ty;
          p.z = tz;
        } else {
          p.vx = (p.vx + (tx - p.x) * spring * 0.45) * damping;
          p.vy = (p.vy + (ty - p.y) * spring * 0.45) * damping;
          p.vz = (p.vz + (tz - p.z) * spring * 0.45) * damping;

          // Pointer repulsion force field
          if (interactive && ptr.active) {
            const dx = p.x - ptr.x;
            const dy = p.y - ptr.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 0.42 && distSq > 0.0001) {
              const dist = Math.sqrt(distSq);
              const force = (0.65 - dist) * (0.045 + ptr.burst * 0.14);
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          p.x += p.vx;
          p.y += p.vy;
          p.z += p.vz;
        }

        const perspective = 2.6 / (2.6 - p.z);
        const sx = cx + p.x * scale * perspective;
        const sy = cy + p.y * scale * perspective;
        const depth = (p.z + 1.2) / 2.4;
        projected.push({
          sx,
          sy,
          depth: Math.max(0.18, Math.min(1, depth)),
          radius: p.size * (0.65 + perspective * 0.35),
        });
      }

      // Soft center aura
      const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, size * 0.44);
      aura.addColorStop(0, fgColor);
      aura.addColorStop(1, "transparent");
      ctx.save();
      ctx.globalAlpha = curState === "done" ? 0.04 : 0.07;
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.44, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      projected.sort((a, b) => a.depth - b.depth);
      ctx.fillStyle = fgColor;
      for (const dot of projected) {
        ctx.globalAlpha = 0.22 + dot.depth * 0.72;
        ctx.beginPath();
        ctx.arc(dot.sx, dot.sy, dot.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (!reduced) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);
    const onReducedChange = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(drawFrame);
    };
    reducedQuery.addEventListener("change", onReducedChange);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      reducedQuery.removeEventListener("change", onReducedChange);
    };
  }, [size, particleCount, interactive]);

  const updatePointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2.5;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2.5;
    pointerRef.current.x = nx;
    pointerRef.current.y = ny;
    pointerRef.current.active = true;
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
        role="img"
        aria-label={`AI agent ${state} particle orb`}
        onPointerMove={updatePointer}
        onPointerEnter={updatePointer}
        onPointerLeave={() => {
          pointerRef.current.active = false;
        }}
        onPointerDown={(event) => {
          updatePointer(event);
          pointerRef.current.burst = 1;
        }}
        style={{ width: size, height: size }}
        className={interactive ? "cursor-pointer touch-none select-none" : "select-none"}
      />
    </div>
  );
}
