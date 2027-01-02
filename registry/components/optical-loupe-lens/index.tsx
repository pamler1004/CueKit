"use client";

import * as React from "react";

export interface OpticalLoupeLensProps {
  /** Image source inspected beneath the optical loupe */
  src?: string;
  /** Accessible alt text for the framed photograph */
  alt?: string;
  /** Optional rich typographic specimen or architectural layout rendered beneath the loupe */
  children?: React.ReactNode;
  /** Optical magnification factor (1.4x to 3.5x) */
  zoom?: number;
  /** Diameter of the circular optical loupe in CSS pixels */
  lensSize?: number;
  /** Show delicate interior hairline crosshairs and tick reticle */
  showCrosshair?: boolean;
  /** Show monospace magnification readout (e.g. 2.2x) on the lower rim */
  showReadout?: boolean;
  /** Initial normalized focal position [0..1] painted on mount */
  initialPosition?: { x: number; y: number };
  /** Accessible label for keyboard loupe positioning */
  ariaLabel?: string;
  className?: string;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function DefaultTypographicSpecimen() {
  return (
    <div className="flex size-full flex-col justify-between bg-muted/40 p-6 text-foreground">
      <div className="flex items-center justify-between border-b border-border/70 pb-3 font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
        <span>OPTICAL SPECIMEN 04</span>
        <span>50MM · F/1.4</span>
      </div>
      <div className="my-auto py-2">
        <p className="text-[11px] font-mono tracking-widest text-muted-foreground uppercase">
          APOCHROMATIC LOUPE
        </p>
        <h3 className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Precision glass reveals silent craft.
        </h3>
        <p className="mt-2 max-w-[38ch] text-xs leading-relaxed text-muted-foreground">
          Fine kerning, hairline rules, and calibrated micro-contrast remain razor sharp under 2.2× optical
          magnification without chromatic clutter.
        </p>
      </div>
      <div className="flex items-center justify-between border-t border-border/70 pt-2.5 font-mono text-[10px] tabular-nums text-muted-foreground">
        <span>0.25 PT HAIRLINE</span>
        <span>1 : 2.20</span>
      </div>
    </div>
  );
}

export function OpticalLoupeLens({
  src,
  alt = "Framed photograph under optical loupe",
  children,
  zoom = 2.2,
  lensSize = 136,
  showCrosshair = true,
  showReadout = true,
  initialPosition = { x: 0.56, y: 0.44 },
  ariaLabel = "Optical magnifier loupe",
  className = "",
}: OpticalLoupeLensProps) {
  const uid = React.useId().replace(/:/g, "");
  const containerRef = React.useRef<HTMLDivElement>(null);
  const loupeRef = React.useRef<HTMLDivElement>(null);
  const projectionRef = React.useRef<HTMLDivElement>(null);

  const [stageSize, setStageSize] = React.useState({ w: 460, h: 280 });
  const [active, setActive] = React.useState(false);

  const safeZoom = clamp(zoom, 1.4, 3.5);
  const effectiveLens = Math.round(clamp(lensSize, 88, Math.min(stageSize.w, stageSize.h) * 0.62));
  const radius = effectiveLens * 0.5;

  const targetRef = React.useRef({
    x: clamp(initialPosition.x, 0.12, 0.88),
    y: clamp(initialPosition.y, 0.14, 0.86),
  });
  const currentRef = React.useRef({
    x: clamp(initialPosition.x, 0.12, 0.88),
    y: clamp(initialPosition.y, 0.14, 0.86),
  });
  const draggingRef = React.useRef(false);
  const pointerIdRef = React.useRef<number | null>(null);
  const scheduleRef = React.useRef<(() => void) | null>(null);
  const stageSizeRef = React.useRef(stageSize);
  stageSizeRef.current = stageSize;

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frameId = 0;
    let lastTime = 0;

    function applyTransforms() {
      const loupe = loupeRef.current;
      const projection = projectionRef.current;
      const { w, h } = stageSizeRef.current;
      if (!loupe || !projection || w <= 0 || h <= 0) return;

      const cur = currentRef.current;
      const cx = clamp(cur.x * w, radius * 0.45, w - radius * 0.45);
      const cy = clamp(cur.y * h, radius * 0.45, h - radius * 0.45);

      loupe.style.transform = `translate3d(${(cx - radius).toFixed(2)}px, ${(cy - radius).toFixed(2)}px, 0)`;

      // Exact optical projection: maps scene coordinate (cx, cy) dead-center to (radius, radius)
      const tx = radius - cx * safeZoom;
      const ty = radius - cy * safeZoom;
      projection.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${safeZoom})`;
    }

    function step(now: number) {
      frameId = 0;
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      const target = targetRef.current;
      const cur = currentRef.current;
      if (reducedMotion.matches) {
        cur.x = target.x;
        cur.y = target.y;
      } else {
        const k = 1 - Math.exp(-18 * dt);
        cur.x += (target.x - cur.x) * k;
        cur.y += (target.y - cur.y) * k;
      }

      applyTransforms();

      const dist = Math.hypot(target.x - cur.x, target.y - cur.y);
      if (!reducedMotion.matches && dist > 0.0005) {
        frameId = requestAnimationFrame(step);
      } else {
        lastTime = 0;
      }
    }

    function schedule() {
      if (!frameId) frameId = requestAnimationFrame(step);
    }

    scheduleRef.current = schedule;

    const ro = new ResizeObserver(([entry]) => {
      const w = Math.max(1, Math.round(entry.contentRect.width));
      const h = Math.max(1, Math.round(entry.contentRect.height));
      stageSizeRef.current = { w, h };
      setStageSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
      applyTransforms();
    });

    const onMotionChange = () => schedule();
    reducedMotion.addEventListener("change", onMotionChange);
    ro.observe(container);

    // Paint resting focal position immediately on mount
    const rect = container.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      stageSizeRef.current = { w: Math.round(rect.width), h: Math.round(rect.height) };
      setStageSize({ w: Math.round(rect.width), h: Math.round(rect.height) });
    }
    applyTransforms();

    return () => {
      scheduleRef.current = null;
      if (frameId) cancelAnimationFrame(frameId);
      ro.disconnect();
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }, [safeZoom, radius]);

  const moveTargetToClient = React.useCallback((clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    targetRef.current = {
      x: clamp((clientX - rect.left) / rect.width, 0.08, 0.92),
      y: clamp((clientY - rect.top) / rect.height, 0.1, 0.9),
    };
    scheduleRef.current?.();
  }, []);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch" && !draggingRef.current) return;
    setActive(true);
    moveTargetToClient(event.clientX, event.clientY);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    draggingRef.current = true;
    pointerIdRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    setActive(true);
    moveTargetToClient(event.clientX, event.clientY);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current === event.pointerId && event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    draggingRef.current = false;
    pointerIdRef.current = null;
    setActive(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 0.14 : 0.06;
    const cur = targetRef.current;
    let nx = cur.x;
    let ny = cur.y;
    let handled = true;

    if (event.key === "ArrowLeft") nx -= step;
    else if (event.key === "ArrowRight") nx += step;
    else if (event.key === "ArrowUp") ny -= step;
    else if (event.key === "ArrowDown") ny += step;
    else if (event.key === "Home") {
      nx = clamp(initialPosition.x, 0.12, 0.88);
      ny = clamp(initialPosition.y, 0.14, 0.86);
    } else {
      handled = false;
    }

    if (!handled) return;
    event.preventDefault();
    targetRef.current = { x: clamp(nx, 0.08, 0.92), y: clamp(ny, 0.1, 0.9) };
    scheduleRef.current?.();
  };

  const subject = src ? (
    <img src={src} alt={alt} draggable={false} className="size-full select-none object-cover" />
  ) : children ? (
    children
  ) : (
    <DefaultTypographicSpecimen />
  );

  const magnifiedSubject = src ? (
    <img src={src} alt="" aria-hidden="true" draggable={false} className="size-full select-none object-cover" />
  ) : children ? (
    children
  ) : (
    <DefaultTypographicSpecimen />
  );

  return (
    <div
      ref={containerRef}
      role="application"
      aria-roledescription="optical magnifier"
      aria-label={ariaLabel}
      tabIndex={0}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={() => setActive(false)}
      onKeyDown={handleKeyDown}
      className={`relative w-full max-w-full min-w-0 cursor-none select-none overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none touch-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${className}`}
    >
      {/* Base unmagnified subject */}
      <div className="absolute inset-0 size-full">{subject}</div>

      {/* Floating circular optical loupe */}
      <div
        ref={loupeRef}
        aria-hidden="true"
        style={{ width: effectiveLens, height: effectiveLens }}
        className="pointer-events-none absolute top-0 left-0 z-20 will-change-transform"
      >
        {/* Clipped optical glass interior */}
        <div
          className={`relative size-full overflow-hidden rounded-full bg-card ring-1 ring-border/90 transition-shadow duration-200 ${
            active
              ? "shadow-[0_14px_34px_rgba(0,0,0,0.26),0_2px_8px_rgba(0,0,0,0.12)]"
              : "shadow-[0_10px_24px_rgba(0,0,0,0.18),0_2px_6px_rgba(0,0,0,0.08)]"
          }`}
        >
          {/* Synchronized magnified projection */}
          <div
            ref={projectionRef}
            style={{
              width: stageSize.w,
              height: stageSize.h,
              transformOrigin: "0 0",
            }}
            className="pointer-events-none absolute top-0 left-0 select-none will-change-transform"
          >
            {magnifiedSubject}
          </div>

          {/* Optical convex edge shading, subtle apochromatic specular rim & precision reticle */}
          <svg
            viewBox="0 0 140 140"
            className="pointer-events-none absolute inset-0 size-full"
          >
            <defs>
              <radialGradient id={`loupe-edge-${uid}`} cx="50%" cy="50%" r="50%">
                <stop offset="76%" stopColor="rgba(255,255,255,0)" />
                <stop offset="93%" stopColor="rgba(255,255,255,0.14)" />
                <stop offset="100%" stopColor="rgba(12,12,14,0.24)" />
              </radialGradient>
              {/* Restrained achromatic-first chromatic caustic glint along opposite inner arcs */}
              <linearGradient id={`loupe-caustic-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="rgba(186, 224, 245, 0.42)" />
                <stop offset="28%" stopColor="rgba(255, 255, 255, 0.55)" />
                <stop offset="50%" stopColor="rgba(255, 255, 255, 0)" />
                <stop offset="76%" stopColor="rgba(246, 214, 186, 0.34)" />
                <stop offset="100%" stopColor="rgba(255, 255, 255, 0.38)" />
              </linearGradient>
              <linearGradient id={`loupe-sheen-${uid}`} x1="12%" y1="8%" x2="62%" y2="58%">
                <stop offset="0%" stopColor="rgba(255, 255, 255, 0.34)" />
                <stop offset="38%" stopColor="rgba(255, 255, 255, 0.06)" />
                <stop offset="62%" stopColor="rgba(255, 255, 255, 0)" />
              </linearGradient>
            </defs>

            {/* Convex peripheral vignette + rim glow */}
            <circle cx="70" cy="70" r="69.5" fill={`url(#loupe-edge-${uid})`} />

            {/* Subtle top-left spherical glass specular sheen */}
            <ellipse cx="52" cy="36" rx="34" ry="18" transform="rotate(-24 52 36)" fill={`url(#loupe-sheen-${uid})`} />

            {/* Delicate apochromatic inner rim ring */}
            <circle
              cx="70"
              cy="70"
              r="67.8"
              fill="none"
              stroke={`url(#loupe-caustic-${uid})`}
              strokeWidth="1.6"
            />
            <circle
              cx="70"
              cy="70"
              r="69.2"
              fill="none"
              stroke="rgba(255,255,255,0.68)"
              strokeWidth="0.9"
            />

            {/* Precision hairline crosshairs & micro-ticks */}
            {showCrosshair ? (
              <g stroke="rgba(255,255,255,0.72)" strokeWidth="0.85" strokeLinecap="round">
                {/* Dark backing stroke for legibility over bright paper or highlights */}
                <g stroke="rgba(12,12,14,0.36)" strokeWidth="1.75">
                  <line x1="70" y1="53" x2="70" y2="64" />
                  <line x1="70" y1="76" x2="70" y2="87" />
                  <line x1="53" y1="70" x2="64" y2="70" />
                  <line x1="76" y1="70" x2="87" y2="70" />
                </g>
                <line x1="70" y1="53" x2="70" y2="64" />
                <line x1="70" y1="76" x2="70" y2="87" />
                <line x1="53" y1="70" x2="64" y2="70" />
                <line x1="76" y1="70" x2="87" y2="70" />
                {/* Cardinal bezel ticks */}
                <line x1="70" y1="3" x2="70" y2="9" opacity="0.7" />
                <line x1="70" y1="131" x2="70" y2="137" opacity="0.7" />
                <line x1="3" y1="70" x2="9" y2="70" opacity="0.7" />
                <line x1="131" y1="70" x2="137" y2="70" opacity="0.7" />
              </g>
            ) : null}
          </svg>
        </div>

        {/* Floating magnification readout anchored cleanly to the lower bezel */}
        {showReadout ? (
          <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 rounded-full border border-border bg-card/95 px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide tabular-nums text-foreground shadow-[0_2px_8px_rgba(0,0,0,0.14)] backdrop-blur-sm">
            {safeZoom.toFixed(1)}×
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default OpticalLoupeLens;
