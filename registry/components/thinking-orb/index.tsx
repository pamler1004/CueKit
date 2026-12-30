"use client";

import * as React from "react";

export type OrbState = "idle" | "thinking" | "listening" | "responding" | "done";

export interface ThinkingOrbProps {
  state?: OrbState;
  size?: number;
  particleCount?: number;
  audioLevel?: number;
  interactive?: boolean;
  ariaLabel?: string;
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
      size: 1.05 + ((i * 7) % 5) * 0.21,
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
    // Two tilted orbital ribbons precess around a breathing core.
    const band = index % 3;
    if (band !== 2) {
      const sign = band ? 1 : -1;
      const a = ratio * Math.PI * 2 + t * 0.85 * sign;
      const twist = 0.55 * sign + 0.26 * Math.sin(t * 0.74 + band);
      const r = 0.9 + 0.055 * Math.sin(3 * a + t);
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * (0.42 + 0.16 * Math.cos(t + band)) + 0.065 * Math.sin(a * 3 + t);
      return [x * Math.cos(twist) - y * Math.sin(twist),
        y * Math.cos(twist) + x * Math.sin(twist), Math.sin(a) * 0.69];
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
  ariaLabel,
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

  const invalidate = React.useRef<(() => void) | null>(null);

  React.useLayoutEffect(() => {
    stateRef.current = state;
    audioRef.current = audioLevel;
    invalidate.current?.();
  }, [state, audioLevel, className]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const particles = createParticles(particleCount);
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const center = size / 2;
    const scale = size * 0.36;
    let visible = false;
    let frame = 0;
    let lastTime = 0;
    let elapsed = 0;
    let color = "";
    let aura: CanvasGradient;
    let luminosity = 0.08;

    const schedule = () => {
      if (visible && !document.hidden && !frame) frame = requestAnimationFrame(draw);
    };
    const draw = (now: number) => {
      frame = 0;
      if (!canvas.isConnected) return;
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0;
      lastTime = now;
      const reduced = reducedQuery.matches;
      if (!reduced) elapsed += dt;

      const pixels = Math.round(size * Math.min(window.devicePixelRatio || 1, 3));
      if (canvas.width !== pixels || canvas.height !== pixels) {
        canvas.width = canvas.height = pixels;
        color = "";
      }
      ctx.setTransform(pixels / size, 0, 0, pixels / size, 0, 0);
      ctx.clearRect(0, 0, size, size);
      const foreground = getComputedStyle(canvas).color;
      if (color !== foreground) {
        color = foreground;
        aura = ctx.createRadialGradient(center, center, 0, center, center, size * 0.48);
        aura.addColorStop(0, color);
        aura.addColorStop(1, "transparent");
      }
      const current = stateRef.current;
      const audio = Math.max(0, Math.min(1, audioRef.current));
      const ptr = pointerRef.current;
      ptr.burst = reduced ? 0 : Math.max(0, ptr.burst - dt * 3.5);
      const targetLight = current === "done" ? 0.035 : current === "listening" ? 0.06 + audio * 0.055 : 0.085;
      luminosity += (targetLight - luminosity) * (reduced ? 1 : 1 - Math.exp(-12 * dt));
      ctx.globalAlpha = luminosity;
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = color;

      // Exact critically damped step with velocity in units per second, independent of refresh rate.
      const frequency = 23;
      const decay = Math.exp(-frequency * dt);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        let [tx, ty, tz] = targetFor(p, i, particles.length, current, elapsed, audio);
        if (!reduced && interactive && (ptr.active || ptr.burst > 0)) {
          const dx = tx - ptr.x;
          const dy = ty - ptr.y;
          const distance = Math.hypot(dx, dy);
          if (distance > 0 && distance < 0.68) {
            const push = (0.68 - distance) ** 2 * ((ptr.active ? 0.82 : 0) + ptr.burst * 1.25);
            tx += dx / distance * push;
            ty += dy / distance * push;
          }
        }
        if (reduced || !dt) {
          p.x = tx;
          p.y = ty;
          p.z = tz;
          p.vx = p.vy = p.vz = 0;
        } else {
          const ax = p.vx + frequency * (p.x - tx);
          const ay = p.vy + frequency * (p.y - ty);
          const az = p.vz + frequency * (p.z - tz);
          p.x = tx + (p.x - tx + ax * dt) * decay;
          p.y = ty + (p.y - ty + ay * dt) * decay;
          p.z = tz + (p.z - tz + az * dt) * decay;
          p.vx = (p.vx - frequency * ax * dt) * decay;
          p.vy = (p.vy - frequency * ay * dt) * decay;
          p.vz = (p.vz - frequency * az * dt) * decay;
        }
        const perspective = 3 / (3 - p.z);
        const depth = Math.max(0, Math.min(1, (p.z + 1) / 2));
        const radius = p.size * (0.68 + depth * 0.68) * (size / 168);
        ctx.globalAlpha = 0.19 + depth * 0.81;
        ctx.beginPath();
        ctx.arc(center + p.x * scale * perspective, center + p.y * scale * perspective, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduced) schedule();
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      frame = lastTime = 0;
      schedule();
    };
    invalidate.current = schedule;
    // Render one initial frame immediately so off-screen/initial captures are never blank.
    draw(performance.now());
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    visibility.observe(canvas);
    // A stationary reduced-motion canvas also needs a repaint on ancestor theme changes.
    const theme = new MutationObserver(schedule);
    for (let el: HTMLElement | null = canvas; el; el = el.parentElement) {
      theme.observe(el, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    }
    window.addEventListener("resize", schedule);
    document.addEventListener("visibilitychange", sync);
    reducedQuery.addEventListener("change", sync);
    return () => {
      invalidate.current = null;
      cancelAnimationFrame(frame);
      visibility.disconnect();
      theme.disconnect();
      window.removeEventListener("resize", schedule);
      document.removeEventListener("visibilitychange", sync);
      reducedQuery.removeEventListener("change", sync);
    };
  }, [size, particleCount, interactive]);

  const updatePointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!interactive) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) / 0.36;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) / 0.36;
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
        role={interactive ? "button" : "img"}
        tabIndex={interactive ? 0 : undefined}
        aria-label={ariaLabel ?? `AI agent ${state} particle orb`}
        onKeyDown={(event) => {
          if (!interactive || !["Enter", " "].includes(event.key)) return;
          event.preventDefault();
          pointerRef.current = { x: 0, y: 0, active: false, burst: 1 };
        }}
        onPointerCancel={() => { pointerRef.current.active = false; }}
        onPointerUp={(event) => {
          if (event.pointerType !== "mouse") pointerRef.current.active = false;
        }}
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
        className={interactive ? "cursor-pointer select-none rounded-full focus-visible:ring-2 focus-visible:ring-ring" : "select-none"}
      />
    </div>
  );
}
