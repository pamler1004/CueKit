"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";

export interface InteractiveDotGridProps {
  children?: ReactNode;
  spacing?: number;
  paused?: boolean;
  rippleLabel?: string;
  className?: string;
}

type Point = { x: number; y: number };
type Ripple = Point & { time: number };

const influenceRadius = 78;
const rippleDuration = 720;

export function InteractiveDotGrid({
  children,
  spacing = 16,
  paused = false,
  rippleLabel = "Send a ripple",
  className,
}: InteractiveDotGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<Point | null>(null);
  const ripples = useRef<Ripple[]>([]);
  const schedule = useRef<() => void>(() => {});
  const gap = Number.isFinite(spacing) ? Math.min(80, Math.max(10, spacing)) : 16;

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const systemTheme = matchMedia("(prefers-color-scheme: dark)");
    let width = 0;
    let height = 0;
    let dots: Point[] = [];
    let ink = "";
    let frame = 0;
    let visible = false;
    let cursor: Point | null = null;
    let strength = 0;
    let previous = 0;

    function requestPaint() {
      if (visible && !frame) frame = requestAnimationFrame(paint);
    }

    function sampleColor() {
      if (!canvas) return;
      ink = getComputedStyle(canvas).color;
      requestPaint();
    }

    function resize() {
      if (!canvas || !context) return;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(1_600_000 / Math.max(1, width * height)));
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      // Center the grid and raise the minimum spacing on unusually large surfaces.
      const stride = Math.max(gap, Math.sqrt(width * height / 2200));
      dots = [];
      for (let y = (height % stride) / 2; y < height; y += stride) {
        for (let x = (width % stride) / 2; x < width; x += stride) dots.push({ x, y });
      }
      requestPaint();
    }

    function paint(now: number) {
      frame = 0;
      if (!context || !visible) return;
      const still = paused || motion.matches;
      const target = still ? null : pointer.current;
      const blend = 1 - Math.exp(-Math.min(32, now - (previous || now - 16)) / 48);
      previous = now;
      strength += ((target ? 1 : 0) - strength) * blend;
      if (target) {
        cursor ??= { ...target };
        cursor.x += (target.x - cursor.x) * blend;
        cursor.y += (target.y - cursor.y) * blend;
      }
      if (still || (!target && strength < 0.015)) {
        cursor = null;
        strength = 0;
      }
      const waves = still ? [] : ripples.current.filter((ripple) => now - ripple.time < rippleDuration);
      ripples.current = waves;
      const wavefronts = waves.map(({ x, y, time }) => {
        const age = (now - time) / rippleDuration;
        const travel = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
        return { x, y, front: age * travel, decay: (1 - age) ** 2 };
      });

      context.clearRect(0, 0, width, height);
      context.fillStyle = ink;
      for (const dot of dots) {
        let dx = 0;
        let dy = 0;
        let emphasis = 0;
        if (cursor) {
          const x = dot.x - cursor.x;
          const y = dot.y - cursor.y;
          const distance = Math.hypot(x, y);
          if (distance < influenceRadius) {
            const proximity = (1 - distance / influenceRadius) ** 2 * strength;
            dx += x / Math.max(1, distance) * proximity * 6;
            dy += y / Math.max(1, distance) * proximity * 6;
            emphasis += proximity;
          }
        }
        for (const ripple of wavefronts) {
          const x = dot.x - ripple.x;
          const y = dot.y - ripple.y;
          const distance = Math.hypot(x, y);
          const phase = (distance - ripple.front) / 24;
          if (Math.abs(phase) > 3) continue;
          const envelope = Math.exp(-phase * phase) * ripple.decay;
          const displacement = Math.cos(phase * 2.6) * envelope * 8 / Math.max(1, distance);
          dx += x * displacement;
          dy += y * displacement;
          emphasis += envelope;
        }
        const glow = Math.min(1, emphasis);
        context.globalAlpha = 0.21 + glow * 0.63;
        context.beginPath();
        context.arc(dot.x + dx, dot.y + dy, 0.85 + glow * 1.15, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
      const easing = target && cursor
        ? Math.abs(1 - strength) > 0.015 || Math.hypot(target.x - cursor.x, target.y - cursor.y) > 0.25
        : strength > 0;
      if (!still && (easing || waves.length)) requestPaint();
    }

    schedule.current = requestPaint;
    sampleColor();
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) requestPaint();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
        pointer.current = null;
        ripples.current = [];
        cursor = null;
        strength = 0;
      }
    });
    intersection.observe(canvas);

    const themeObserver = new MutationObserver(sampleColor);
    for (let element = canvas.parentElement; element; element = element.parentElement) {
      themeObserver.observe(element, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    }
    motion.addEventListener("change", requestPaint);
    systemTheme.addEventListener("change", sampleColor);
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersection.disconnect();
      themeObserver.disconnect();
      motion.removeEventListener("change", requestPaint);
      systemTheme.removeEventListener("change", sampleColor);
      window.removeEventListener("resize", resize);
      schedule.current = () => {};
      ripples.current = [];
    };
  }, [gap, paused]);

  function trackPointer(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointer.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    schedule.current();
  }

  return (
    <div
      onPointerMove={trackPointer}
      onPointerLeave={() => {
        pointer.current = null;
        schedule.current();
      }}
      className={`relative isolate overflow-hidden rounded-2xl border border-border bg-card text-foreground ${className ?? ""}`}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full text-foreground" />
      <button
        type="button"
        aria-label={rippleLabel}
        aria-disabled={paused || undefined}
        className="absolute inset-0 size-full cursor-crosshair rounded-2xl focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring focus-visible:outline-none"
        onClick={(event) => {
          if (paused) return;
          const rect = event.currentTarget.getBoundingClientRect();
          const point = event.detail === 0
            ? { x: rect.width / 2, y: rect.height / 2 }
            : { x: event.clientX - rect.left, y: event.clientY - rect.top };
          ripples.current = [...ripples.current.slice(-2), { ...point, time: performance.now() }];
          schedule.current();
        }}
      />
      <div className="pointer-events-none relative z-10 h-full [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_input]:pointer-events-auto [&_select]:pointer-events-auto [&_textarea]:pointer-events-auto">
        {children}
      </div>
    </div>
  );
}
