"use client";

import { useEffect, useRef, type ReactNode } from "react";

export type AuroraPalette = "monochrome" | "glacier" | "dusk";

export interface AuroraShaderSurfaceProps {
  children?: ReactNode;
  palette?: AuroraPalette;
  speed?: number;
  paused?: boolean;
  className?: string;
}

const accents: Record<AuroraPalette, readonly [string, string]> = {
  monochrome: ["oklch(0.62 0 0)", "oklch(0.78 0 0)"],
  glacier: ["oklch(0.69 0.057 225)", "oklch(0.79 0.045 185)"],
  dusk: ["oklch(0.65 0.052 313)", "oklch(0.76 0.049 44)"],
};

function makeGrain(context: CanvasRenderingContext2D) {
  const texture = document.createElement("canvas");
  texture.width = 96;
  texture.height = 96;
  const tile = texture.getContext("2d");
  if (!tile) return null;
  const pixels = tile.createImageData(texture.width, texture.height);
  let seed = 18973;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const shade = (seed >>> 31) * 255;
    pixels.data[i] = shade;
    pixels.data[i + 1] = shade;
    pixels.data[i + 2] = shade;
    pixels.data[i + 3] = 7 + ((seed >>> 26) & 15);
  }
  tile.putImageData(pixels, 0, 0);
  return context.createPattern(texture, "repeat");
}

export function AuroraShaderSurface({
  children,
  palette = "monochrome",
  speed = 1,
  paused = false,
  className,
}: AuroraShaderSurfaceProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const time = useRef(0);
  const rate = Number.isFinite(speed) ? Math.max(0.1, speed) : 1;

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const systemTheme = matchMedia("(prefers-color-scheme: dark)");
    const grain = makeGrain(context);
    let width = 0;
    let height = 0;
    let frame = 0;
    let previous = 0;
    let visible = false;
    let ink = "";
    let lightInk = false;
    const probe = document.createElement("canvas");
    probe.width = 1;
    probe.height = 1;
    const sampler = probe.getContext("2d", { willReadFrequently: true });

    function queue() {
      if (visible && !frame) frame = requestAnimationFrame(paint);
    }

    function sampleColor() {
      if (!canvas) return;
      ink = getComputedStyle(canvas).color;
      if (sampler) {
        sampler.clearRect(0, 0, 1, 1);
        sampler.fillStyle = ink;
        sampler.fillRect(0, 0, 1, 1);
        const [r, g, b] = sampler.getImageData(0, 0, 1, 1).data;
        lightInk = r * 0.213 + g * 0.715 + b * 0.072 > 145;
      }
      queue();
    }

    function resize() {
      if (!canvas || !context) return;
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(550_000 / Math.max(1, width * height)));
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      queue();
    }

    function paint(now: number) {
      frame = 0;
      if (!context || !visible || !width || !height) return;
      const animated = !paused && !motion.matches;
      if (animated && previous) time.current += Math.min(40, now - previous) * 0.00035 * rate;
      previous = animated ? now : 0;
      const phase = time.current;
      const [middle, high] = accents[palette];

      context.clearRect(0, 0, width, height);
      // Three overlapping ribbons. Each lobe is elongated along the wave tangent.
      for (let ribbon = 0; ribbon < 3; ribbon++) {
        for (let step = 0; step < 7; step++) {
          const lane = ribbon - 1;
          const u = step / 6;
          const t = u * 5.2 + phase * (1 - 0.23 * ribbon) + ribbon * 1.7;
          const wave = Math.sin(t) * 0.16 + Math.sin(t * 1.7 + 0.4) * 0.055;
          const slope = (Math.cos(t) * 0.16 + Math.cos(t * 1.7 + 0.4) * 0.0935) * height * 5.2 / width;
          const x = width * (u * 1.14 - 0.07);
          const y = height * (0.49 + lane * 0.15 + wave + (u - 0.5) * lane * 0.21);
          const radius = Math.max(1, height * (0.19 + 0.07 * Math.sin(u * Math.PI)));
          const falloff = lightInk ? 0.40 : 0.23;
          const tint = ribbon === 1 ? high : middle;
          context.save();
          context.translate(x, y);
          context.rotate(Math.atan(slope));
          context.scale(Math.min(3.5, Math.max(2, width / (radius * 3.6))), ribbon === 1 ? 0.65 : 1);
          const gradient = context.createRadialGradient(0, 0, 0, 0, 0, radius);
          gradient.addColorStop(0, ribbon === 1 && palette === "monochrome" && lightInk ? ink : tint);
          gradient.addColorStop(0.36, tint);
          gradient.addColorStop(1, "transparent");
          context.globalAlpha = falloff * (0.55 + 0.45 * Math.sin(u * Math.PI));
          context.fillStyle = gradient;
          context.fillRect(-radius, -radius, radius * 2, radius * 2);
          context.restore();
        }
      }

      if (grain) {
        context.globalAlpha = 0.33;
        context.fillStyle = grain;
        context.fillRect(0, 0, width, height);
        context.globalAlpha = 1;
      }
      if (animated) queue();
    }

    const resizeObserver = new ResizeObserver(resize);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) queue();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
        previous = 0;
      }
    });
    const themeObserver = new MutationObserver(sampleColor);
    for (let element = canvas.parentElement; element; element = element.parentElement) {
      themeObserver.observe(element, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    }

    sampleColor();
    resize();
    resizeObserver.observe(canvas);
    intersection.observe(canvas);
    motion.addEventListener("change", queue);
    systemTheme.addEventListener("change", sampleColor);
    window.addEventListener("resize", resize);
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersection.disconnect();
      themeObserver.disconnect();
      motion.removeEventListener("change", queue);
      systemTheme.removeEventListener("change", sampleColor);
      window.removeEventListener("resize", resize);
    };
  }, [palette, paused, rate]);

  return (
    <div className={`relative isolate overflow-hidden rounded-2xl border border-border bg-card text-foreground ${className ?? ""}`}>
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full text-foreground" />
      <div className="relative h-full">{children}</div>
    </div>
  );
}
