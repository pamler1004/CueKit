"use client";

import { useEffect, useRef, useSyncExternalStore, type PointerEvent, type ReactNode } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react";

const reduceMotionQuery = "(prefers-reduced-motion: reduce)";

function observeReducedMotion(notify: () => void) {
  const preference = window.matchMedia(reduceMotionQuery);
  preference.addEventListener("change", notify);
  return () => preference.removeEventListener("change", notify);
}

function readReducedMotion() {
  return window.matchMedia(reduceMotionQuery).matches;
}

export type HolographicFoilVariant = "pearl" | "titanium" | "prism";

export interface HolographicTiltCardProps {
  title: ReactNode;
  subtitle?: ReactNode;
  eyebrow?: ReactNode;
  badge?: ReactNode;
  serial?: string;
  emblem?: ReactNode;
  footer?: ReactNode;
  children?: ReactNode;
  /** Foil optical finish. */
  foilVariant?: HolographicFoilVariant;
  /** Maximum 3D tilt angle in degrees (clamped to 0–3.5°). */
  maxTilt?: number;
  /** Glare sheen opacity multiplier (0–1). */
  glareIntensity?: number;
  className?: string;
}

const TILT_SPRING = { stiffness: 360, damping: 32, mass: 0.7 };
const MAX_TILT_CEILING = 3.5;
const RIM_MASK = "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)";

export function HolographicTiltCard({
  title,
  subtitle,
  eyebrow,
  badge,
  serial,
  emblem,
  footer,
  children,
  foilVariant = "pearl",
  maxTilt = 3.5,
  glareIntensity = 0.85,
  className = "",
}: HolographicTiltCardProps) {
  const reduced = useSyncExternalStore(observeReducedMotion, readReducedMotion, () => true);
  const rectRef = useRef<DOMRect | null>(null);
  const finePointerRef = useRef(true);

  const clampedTilt = Math.min(Math.max(maxTilt, 0), MAX_TILT_CEILING);
  const clampedGlare = Math.min(Math.max(glareIntensity, 0), 1);

  const pointerX = useMotionValue(50);
  const pointerY = useMotionValue(50);
  const active = useSpring(0, TILT_SPRING);
  const rotateX = useSpring(0, TILT_SPRING);
  const rotateY = useSpring(0, TILT_SPRING);

  const foilAngle = useTransform(pointerX, [0, 100], [108, 152]);
  const foilShiftX = useTransform(pointerX, [0, 100], [15, 85]);
  const foilShiftY = useTransform(pointerY, [0, 100], [15, 85]);
  const activeOpacity = useTransform(active, (v) => v * clampedGlare);

  // Layer 1: Directional foil sheen matched to finish variant
  const foilGradient = useMotionTemplate`linear-gradient(${foilAngle}deg, transparent 12%, ${
    foilVariant === "prism"
      ? "rgba(186,230,253,0.22) 34%, rgba(233,213,255,0.22) 48%, rgba(254,240,138,0.18) 60%, rgba(167,243,208,0.2) 72%"
      : foilVariant === "pearl"
        ? "rgba(255,255,255,0.22) 36%, rgba(226,232,240,0.28) 50%, rgba(244,244,245,0.14) 64%"
        : "rgba(255,255,255,0.18) 40%, rgba(161,161,170,0.22) 50%, rgba(255,255,255,0.08) 60%"
  }, transparent 86%)`;

  // Layer 2: Soft specular hotspot centered on pointer
  const specularSpot = useMotionTemplate`radial-gradient(240px circle at ${pointerX}% ${pointerY}%, rgba(255,255,255,0.34), transparent 68%)`;

  // Layer 3: Subtle brushed sheen offset
  const brushedPosition = useMotionTemplate`${foilShiftX}% ${foilShiftY}%`;

  // Layer 4: Edge rim reflection nearest pointer
  const edgeRim = useMotionTemplate`radial-gradient(220px circle at ${pointerX}% ${pointerY}%, currentColor, transparent 100%)`;

  useEffect(() => {
    const media = window.matchMedia("(any-pointer: fine)");
    const sync = () => {
      finePointerRef.current = media.matches;
    };
    const invalidate = () => {
      rectRef.current = null;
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

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (reduced || event.pointerType === "touch" || !finePointerRef.current) return;
    const box = (rectRef.current ??= event.currentTarget.getBoundingClientRect());
    if (box.width === 0 || box.height === 0) return;
    const u = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    const v = Math.min(1, Math.max(0, (event.clientY - box.top) / box.height));
    pointerX.set(u * 100);
    pointerY.set(v * 100);
    rotateX.set((0.5 - v) * 2 * clampedTilt);
    rotateY.set((u - 0.5) * 2 * clampedTilt);
    active.set(1);
  }

  function handlePointerLeave() {
    rectRef.current = null;
    rotateX.set(0);
    rotateY.set(0);
    active.set(0);
  }

  return (
    <article
      tabIndex={0}
      onPointerEnter={handlePointerMove}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      style={{ perspective: "900px" }}
      className={[
        "group/holo relative w-full max-w-[332px] select-none rounded-2xl text-foreground",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
        className,
      ].join(" ")}
    >
      <motion.div
        style={{
          rotateX: reduced ? 0 : rotateX,
          rotateY: reduced ? 0 : rotateY,
          transformStyle: reduced ? "flat" : "preserve-3d",
        }}
        className={[
          "relative flex min-h-[208px] flex-col justify-between overflow-hidden rounded-2xl border border-border/90 bg-card p-5",
          "shadow-[0_2px_6px_rgba(0,0,0,0.04),0_12px_28px_rgba(0,0,0,0.05),inset_0_1px_0_rgba(255,255,255,0.8)]",
          "dark:shadow-[0_2px_6px_rgba(0,0,0,0.35),0_16px_34px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]",
        ].join(" ")}
      >
        {/* Subtle static brushed metallic surface grain */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.045] dark:opacity-[0.07]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(125deg, currentColor 0px, currentColor 1px, transparent 1px, transparent 5px)",
          }}
        />

        {/* Top machined hairline bevel */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-foreground/15 to-transparent dark:via-foreground/30"
        />

        {/* Interactive multi-layer holographic foil & glare */}
        <motion.div
          aria-hidden
          style={{ opacity: reduced ? 0 : activeOpacity }}
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
        >
          {/* Foil reflection band */}
          <motion.div
            style={{
              backgroundImage: foilGradient,
              backgroundSize: "180% 180%",
              backgroundPosition: brushedPosition,
            }}
            className="absolute inset-0 mix-blend-multiply dark:mix-blend-screen"
          />

          {/* Tight specular pearl highlight */}
          <motion.div
            style={{ backgroundImage: specularSpot }}
            className="absolute inset-0 opacity-75 mix-blend-soft-light dark:opacity-55 dark:mix-blend-screen"
          />

          {/* Illuminated 1px perimeter bevel */}
          <motion.div
            style={{
              backgroundImage: edgeRim,
              maskImage: RIM_MASK,
              maskComposite: "exclude",
              WebkitMaskImage: RIM_MASK,
              WebkitMaskComposite: "xor",
            }}
            className="absolute inset-0 rounded-2xl p-px text-foreground/45 dark:text-foreground/70"
          />
        </motion.div>

        {/* Floating inner depth layer — Header */}
        <div
          style={{ transform: reduced ? undefined : "translateZ(18px)" }}
          className="relative flex items-start justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            {emblem && (
              <div className="grid size-10 shrink-0 place-items-center rounded-xl border border-border/80 bg-muted/75 text-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                {emblem}
              </div>
            )}
            <div className="min-w-0">
              {eyebrow && (
                <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                  {eyebrow}
                </div>
              )}
              <h3 className="truncate text-[16px] font-semibold tracking-[-0.02em] text-foreground">
                {title}
              </h3>
            </div>
          </div>

          {badge && (
            <span
              style={{ transform: reduced ? undefined : "translateZ(26px)" }}
              className="inline-flex h-6 shrink-0 items-center rounded-full border border-border/90 bg-background/85 px-2.5 text-[11px] font-medium text-foreground backdrop-blur-xs"
            >
              {badge}
            </span>
          )}
        </div>

        {/* Middle body / custom slot */}
        <div
          style={{ transform: reduced ? undefined : "translateZ(12px)" }}
          className="relative my-4"
        >
          {subtitle && (
            <p className="text-[13px] leading-relaxed text-muted-foreground">{subtitle}</p>
          )}
          {children}
        </div>

        {/* Floating footer with metallic chip + serial */}
        {(footer || serial) && (
          <div
            style={{ transform: reduced ? undefined : "translateZ(20px)" }}
            className="relative flex items-center justify-between gap-3 border-t border-border/75 pt-3 text-xs text-muted-foreground"
          >
            <div className="min-w-0 truncate">{footer}</div>
            {serial && (
              <span className="shrink-0 rounded-md border border-border/75 bg-muted/65 px-2 py-0.5 font-mono text-[11px] tabular-nums text-foreground/85">
                {serial}
              </span>
            )}
          </div>
        )}
      </motion.div>
    </article>
  );
}
