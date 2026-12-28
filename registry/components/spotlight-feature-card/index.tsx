"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react";

export interface SpotlightFeatureCardProps {
  title: ReactNode;
  description?: ReactNode;
  badge?: ReactNode;
  icon?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  spotlightSize?: number;
  className?: string;
}

const SPRING = { stiffness: 420, damping: 36, mass: 0.65 };

export function SpotlightFeatureCard({
  title,
  description,
  badge,
  icon,
  footer,
  children,
  spotlightSize = 240,
  className = "",
}: SpotlightFeatureCardProps) {
  const reduced = useReducedMotion();
  const rect = useRef<DOMRect | null>(null);
  const x = useMotionValue(50);
  const y = useMotionValue(50);
  const opacity = useSpring(0, SPRING);
  const rotateX = useSpring(0, SPRING);
  const rotateY = useSpring(0, SPRING);
  const glow = useMotionTemplate`radial-gradient(${spotlightSize}px circle at ${x}% ${y}%, currentColor, transparent 100%)`;
  const edge = useMotionTemplate`radial-gradient(${spotlightSize * 0.8}px circle at ${x}% ${y}%, currentColor, transparent 100%)`;

  useEffect(() => {
    const invalidate = () => {
      rect.current = null;
    };
    window.addEventListener("scroll", invalidate, true);
    window.addEventListener("resize", invalidate);
    return () => {
      window.removeEventListener("scroll", invalidate, true);
      window.removeEventListener("resize", invalidate);
    };
  }, []);

  function track(event: PointerEvent<HTMLElement>) {
    if (reduced || event.pointerType === "touch" || !window.matchMedia("(any-pointer: fine)").matches) {
      return;
    }
    const box = (rect.current ??= event.currentTarget.getBoundingClientRect());
    const u = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    const v = Math.min(1, Math.max(0, (event.clientY - box.top) / box.height));
    x.set(u * 100);
    y.set(v * 100);
    // Strict <= 2.8deg micro-tilt per CueKit Design Constitution (zero floaty wobble)
    rotateX.set((0.5 - v) * 2.8);
    rotateY.set((u - 0.5) * 2.8);
    opacity.set(1);
  }

  function reset() {
    rect.current = null;
    opacity.set(0);
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <article
      className={`min-w-0 text-foreground ${className}`}
      onPointerEnter={track}
      onPointerMove={track}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      <motion.div
        style={{ transformPerspective: 920, rotateX: reduced ? 0 : rotateX, rotateY: reduced ? 0 : rotateY }}
        className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus-within:ring-2 focus-within:ring-ring"
      >
        <motion.div
          aria-hidden
          style={{ opacity: reduced ? 0 : opacity }}
          className="pointer-events-none absolute inset-0"
        >
          <motion.div
            style={{ backgroundImage: glow }}
            className="absolute inset-0 text-foreground/[0.06] dark:text-foreground/[0.11]"
          />
          <motion.div
            style={{
              backgroundImage: edge,
              maskImage: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
              maskComposite: "exclude",
              WebkitMaskImage: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
              WebkitMaskComposite: "xor",
            }}
            className="absolute inset-0 rounded-2xl p-px text-foreground/45 dark:text-foreground/60"
          />
        </motion.div>

        <div className="relative flex flex-1 flex-col">
          {(icon || badge) && (
            <div className="mb-4 flex items-center justify-between gap-2">
              {icon && (
                <div className="grid size-10 place-items-center rounded-xl border border-border bg-muted/70">
                  {icon}
                </div>
              )}
              {badge && (
                <div className="ml-auto inline-flex h-6 items-center rounded-full border border-border bg-card/80 px-2.5 text-[11px] font-medium leading-none text-muted-foreground">
                  {badge}
                </div>
              )}
            </div>
          )}
          <h3 className="text-base font-semibold tracking-[-0.02em] text-foreground">{title}</h3>
          {description && (
            <div className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
              {description}
            </div>
          )}
          {children}
          {footer && (
            <div className="mt-auto pt-4">
              <div className="border-t border-border/80 pt-3 text-xs leading-none text-muted-foreground">
                {footer}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </article>
  );
}
