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
  /** Spotlight radius in px. */
  spotlightSize?: number;
  /** Max pointer tilt in degrees, clamped to the 2.8° comfort ceiling. */
  maxTilt?: number;
  className?: string;
}

const SPRING = { stiffness: 420, damping: 36, mass: 0.65 };
const TILT_CEILING = 2.8;
const RIM_MASK = "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)";

export function SpotlightFeatureCard({
  title,
  description,
  badge,
  icon,
  footer,
  children,
  spotlightSize = 240,
  maxTilt = 2.4,
  className = "",
}: SpotlightFeatureCardProps) {
  const reduced = useReducedMotion();
  const rect = useRef<DOMRect | null>(null);
  const finePointer = useRef(true);
  const tilt = Math.min(Math.max(maxTilt, 0), TILT_CEILING);
  const x = useMotionValue(50);
  const y = useMotionValue(50);
  const opacity = useSpring(0, SPRING);
  const rotateX = useSpring(0, SPRING);
  const rotateY = useSpring(0, SPRING);

  // Soft body light, a tighter specular core, and a rim that only lights the edge nearest the pointer.
  const glow = useMotionTemplate`radial-gradient(${spotlightSize}px circle at ${x}% ${y}%, currentColor, transparent 72%)`;
  const core = useMotionTemplate`radial-gradient(${spotlightSize * 0.32}px circle at ${x}% ${y}%, currentColor, transparent 100%)`;
  const rim = useMotionTemplate`radial-gradient(${spotlightSize * 0.75}px circle at ${x}% ${y}%, currentColor, transparent 100%)`;

  useEffect(() => {
    const media = window.matchMedia("(any-pointer: fine)");
    const sync = () => {
      finePointer.current = media.matches;
    };
    const invalidate = () => {
      rect.current = null;
    };
    sync();
    media.addEventListener("change", sync);
    window.addEventListener("scroll", invalidate, true);
    window.addEventListener("resize", invalidate);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("scroll", invalidate, true);
      window.removeEventListener("resize", invalidate);
    };
  }, []);

  function track(event: PointerEvent<HTMLElement>) {
    if (reduced || event.pointerType === "touch" || !finePointer.current) return;
    const box = (rect.current ??= event.currentTarget.getBoundingClientRect());
    const u = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    const v = Math.min(1, Math.max(0, (event.clientY - box.top) / box.height));
    x.set(u * 100);
    y.set(v * 100);
    // Edge-to-edge travel maps to ±tilt (≤ 2.8°), settling without wobble.
    rotateX.set((0.5 - v) * 2 * tilt);
    rotateY.set((u - 0.5) * 2 * tilt);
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
      className={`group/spot min-w-0 text-foreground ${className}`}
      onPointerEnter={track}
      onPointerMove={track}
      onPointerLeave={reset}
      onPointerCancel={reset}
    >
      <motion.div
        style={{ transformPerspective: 960, rotateX: reduced ? 0 : rotateX, rotateY: reduced ? 0 : rotateY }}
        className={[
          "relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card p-5",
          "shadow-[0_1px_2px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.7)]",
          "dark:shadow-[0_1px_2px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.05)]",
          "transition-shadow duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          "hover:shadow-[0_8px_30px_rgba(0,0,0,0.07),inset_0_1px_0_rgba(255,255,255,0.7)]",
          "dark:hover:shadow-[0_12px_32px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.07)]",
          "focus-within:ring-2 focus-within:ring-ring",
        ].join(" ")}
      >
        {/* Static specular hairline along the top edge — reads as polished bevel in both themes. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-foreground/[0.08] to-transparent dark:via-foreground/[0.22]"
        />

        <motion.div aria-hidden style={{ opacity: reduced ? 0 : opacity }} className="pointer-events-none absolute inset-0">
          <motion.div
            style={{ backgroundImage: glow }}
            className="absolute inset-0 text-foreground/[0.045] dark:text-foreground/[0.085]"
          />
          <motion.div
            style={{ backgroundImage: core }}
            className="absolute inset-0 text-foreground/[0.025] dark:text-foreground/[0.06]"
          />
          <motion.div
            style={{
              backgroundImage: rim,
              maskImage: RIM_MASK,
              maskComposite: "exclude",
              WebkitMaskImage: RIM_MASK,
              WebkitMaskComposite: "xor",
            }}
            className="absolute inset-0 rounded-2xl p-px text-foreground/40 dark:text-foreground/60"
          />
        </motion.div>

        <div className="relative flex flex-1 flex-col">
          {(icon || badge) && (
            <div className="mb-4 flex items-center justify-between gap-2">
              {icon && (
                <div className="grid size-10 place-items-center rounded-xl border border-border/80 bg-muted/70 text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/spot:-translate-y-px dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] motion-reduce:transition-none motion-reduce:group-hover/spot:translate-y-0">
                  {icon}
                </div>
              )}
              {badge && (
                <div className="ml-auto inline-flex h-6 items-center rounded-full border border-border/80 bg-card/80 px-2.5 text-[11px] font-medium leading-none text-muted-foreground">
                  {badge}
                </div>
              )}
            </div>
          )}
          <h3 className="text-base font-semibold tracking-[-0.02em] text-foreground">{title}</h3>
          {description && (
            <div className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">{description}</div>
          )}
          {children}
          {footer && (
            <div className="mt-auto pt-4">
              <div className="border-t border-border/80 pt-3 text-xs leading-none text-muted-foreground">{footer}</div>
            </div>
          )}
        </div>
      </motion.div>
    </article>
  );
}
