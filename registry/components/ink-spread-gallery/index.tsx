"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface InkSpreadGalleryItem {
  id?: string;
  src: string;
  alt: string;
  title?: string;
  subtitle?: string;
}

export interface InkSpreadGalleryProps {
  /** Ordered editorial gallery slides */
  items: InkSpreadGalleryItem[];
  /** Controlled active slide index */
  index?: number;
  /** Initial active slide index when uncontrolled */
  defaultIndex?: number;
  /** Fired whenever the active slide changes */
  onIndexChange?: (index: number) => void;
  /** Organic ink spread transition duration in milliseconds */
  duration?: number;
  /** Show subtle Prev / Next icon buttons inside the frame */
  showControls?: boolean;
  /** Show monospace frame counter (e.g. 01 / 04) */
  showCounter?: boolean;
  /** Accessible label for the previous slide button */
  prevLabel?: string;
  /** Accessible label for the next slide button */
  nextLabel?: string;
  /** Accessible region label for the gallery */
  ariaLabel?: string;
  className?: string;
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

const INK_RING_LAYERS = [
  { offset: 30, opacity: 0.14, phaseShift: 0.85, wobble: 1.2 },
  { offset: 19, opacity: 0.30, phaseShift: 0.50, wobble: 1.1 },
  { offset: 9, opacity: 0.58, phaseShift: 0.22, wobble: 1.04 },
  { offset: 0, opacity: 1, phaseShift: 0, wobble: 1 },
] as const;

/** Builds a closed organic liquid-ink polar contour smoothed with quadratic Beziers. */
function buildOrganicBlobPath(
  cx: number,
  cy: number,
  baseRadius: number,
  irregularity: number,
  seed: number,
  phaseShift: number,
): string {
  if (baseRadius <= 0.5) return "";
  const count = 48;
  const pts: Array<[number, number]> = [];
  const p1 = seed * 1.7 + phaseShift;
  const p2 = seed * 2.9 - phaseShift * 0.7;
  const p3 = seed * 4.3 + phaseShift * 1.2;
  const p4 = seed * 6.1 - phaseShift * 0.4;

  for (let i = 0; i < count; i += 1) {
    const theta = (i / count) * Math.PI * 2;
    const harmonic =
      Math.sin(theta * 3 + p1) * 0.44 +
      Math.sin(theta * 5 - p2) * 0.28 +
      Math.cos(theta * 8 + p3) * 0.18 +
      Math.sin(theta * 13 + p4) * 0.10;
    const r = Math.max(0.5, baseRadius + harmonic * irregularity);
    pts.push([cx + Math.cos(theta) * r, cy + Math.sin(theta) * r]);
  }

  const firstMidX = ((pts[count - 1][0] + pts[0][0]) * 0.5).toFixed(2);
  const firstMidY = ((pts[count - 1][1] + pts[0][1]) * 0.5).toFixed(2);
  let d = `M ${firstMidX} ${firstMidY}`;
  for (let i = 0; i < count; i += 1) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % count];
    const mx = ((x0 + x1) * 0.5).toFixed(2);
    const my = ((y0 + y1) * 0.5).toFixed(2);
    d += ` Q ${x0.toFixed(2)} ${y0.toFixed(2)} ${mx} ${my}`;
  }
  d += " Z";
  return d;
}

export function InkSpreadGallery({
  items,
  index,
  defaultIndex = 0,
  onIndexChange,
  duration = 820,
  showControls = true,
  showCounter = true,
  prevLabel = "Previous slide",
  nextLabel = "Next slide",
  ariaLabel = "Interactive ink spread photo gallery",
  className = "",
}: InkSpreadGalleryProps) {
  const uid = React.useId().replace(/:/g, "");
  const maskId = `cue-ink-mask-${uid}`;
  const refractMaskId = `cue-ink-refract-${uid}`;
  const total = items.length;

  const normalizeIndex = React.useCallback(
    (idx: number) => (total > 0 ? ((idx % total) + total) % total : 0),
    [total],
  );

  const [innerIndex, setInnerIndex] = React.useState(() => normalizeIndex(defaultIndex));
  const activeIndex = normalizeIndex(index ?? innerIndex);

  const [baseIndex, setBaseIndex] = React.useState(activeIndex);
  const [incomingIndex, setIncomingIndex] = React.useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [stageSize, setStageSize] = React.useState({ w: 480, h: 300 });

  const containerRef = React.useRef<HTMLDivElement>(null);
  const maskPathRefs = React.useRef<Array<SVGPathElement | null>>([]);
  const refractStrokeRef = React.useRef<SVGPathElement | null>(null);
  const meniscusStrokeRef = React.useRef<SVGPathElement | null>(null);
  const rafRef = React.useRef(0);
  const transitionOriginRef = React.useRef({ x: 0.5, y: 0.5 });
  const seedCounterRef = React.useRef(1.3);
  const baseIndexRef = React.useRef(baseIndex);
  baseIndexRef.current = baseIndex;
  const incomingIndexRef = React.useRef(incomingIndex);
  incomingIndexRef.current = incomingIndex;
  const stageSizeRef = React.useRef(stageSize);
  stageSizeRef.current = stageSize;

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const w = Math.max(1, Math.round(entry.contentRect.width));
      const h = Math.max(1, Math.round(entry.contentRect.height));
      stageSizeRef.current = { w, h };
      setStageSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const clearMaskPaths = React.useCallback(() => {
    for (let i = 0; i < INK_RING_LAYERS.length; i += 1) {
      maskPathRefs.current[i]?.setAttribute("d", "");
    }
    refractStrokeRef.current?.setAttribute("d", "");
    meniscusStrokeRef.current?.setAttribute("d", "");
  }, []);

  const startInkSpread = React.useCallback(
    (nextIdx: number, originX: number, originY: number) => {
      if (total <= 1) return;
      const targetIdx = normalizeIndex(nextIdx);
      if (targetIdx === baseIndexRef.current && incomingIndexRef.current === null) return;

      // Cancel any in-flight spread cleanly and promote previous incoming layer as new base
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      if (incomingIndexRef.current !== null && incomingIndexRef.current !== targetIdx) {
        setBaseIndex(incomingIndexRef.current);
        baseIndexRef.current = incomingIndexRef.current;
      }

      if (reducedMotion) {
        setBaseIndex(targetIdx);
        baseIndexRef.current = targetIdx;
        setIncomingIndex(null);
        incomingIndexRef.current = null;
        clearMaskPaths();
        return;
      }

      transitionOriginRef.current = { x: clamp(originX, 0.04, 0.96), y: clamp(originY, 0.04, 0.96) };
      seedCounterRef.current += 1.618;
      const seed = seedCounterRef.current;

      setIncomingIndex(targetIdx);
      incomingIndexRef.current = targetIdx;

      const startTime = performance.now();
      const safeDuration = clamp(duration, 260, 1800);

      const animate = (now: number) => {
        const rawT = clamp((now - startTime) / safeDuration, 0, 1);
        // Fast organic bloom, velvety optical settle
        const eased = 1 - Math.pow(1 - rawT, 3.15);

        const { w, h } = stageSizeRef.current;
        const ox = transitionOriginRef.current.x * w;
        const oy = transitionOriginRef.current.y * h;
        const maxDist = Math.max(
          Math.hypot(ox, oy),
          Math.hypot(w - ox, oy),
          Math.hypot(ox, h - oy),
          Math.hypot(w - ox, h - oy),
        );
        const targetR = maxDist + 48;
        const radius = targetR * eased;

        // Organic irregularity blooms during mid-spread and settles cleanly at the edges
        const wobbleEnvelope = Math.sin(Math.min(1, rawT * 1.05) * Math.PI);
        const irregularity = Math.min(w, h) * 0.085 * wobbleEnvelope + 10 * (1 - rawT);

        for (let i = 0; i < INK_RING_LAYERS.length; i += 1) {
          const pathEl = maskPathRefs.current[i];
          if (!pathEl) continue;
          const layer = INK_RING_LAYERS[i];
          const layerR = Math.max(0, radius + layer.offset * (1 - rawT * 0.55));
          const d = buildOrganicBlobPath(
            ox,
            oy,
            layerR,
            irregularity * layer.wobble,
            seed,
            layer.phaseShift + rawT * 0.45,
          );
          pathEl.setAttribute("d", d);
        }

        // Leading edge refraction ring + wet meniscus highlight
        const crestD = buildOrganicBlobPath(ox, oy, radius + 3, irregularity, seed, rawT * 0.45);
        if (refractStrokeRef.current) {
          refractStrokeRef.current.setAttribute("d", crestD);
        }
        if (meniscusStrokeRef.current) {
          meniscusStrokeRef.current.setAttribute("d", crestD);
          meniscusStrokeRef.current.setAttribute("stroke-opacity", (0.44 * wobbleEnvelope).toFixed(3));
        }

        if (rawT < 1) {
          rafRef.current = requestAnimationFrame(animate);
        } else {
          rafRef.current = 0;
          setBaseIndex(targetIdx);
          baseIndexRef.current = targetIdx;
          setIncomingIndex(null);
          incomingIndexRef.current = null;
          clearMaskPaths();
        }
      };

      rafRef.current = requestAnimationFrame(animate);
    },
    [total, normalizeIndex, reducedMotion, duration, clearMaskPaths],
  );

  // Sync controlled `index` prop changes triggered externally
  React.useEffect(() => {
    if (activeIndex !== baseIndexRef.current && activeIndex !== incomingIndexRef.current) {
      startInkSpread(activeIndex, 0.5, 0.5);
    }
  }, [activeIndex, startInkSpread]);

  React.useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const navigateTo = React.useCallback(
    (nextIdx: number, originX: number, originY: number) => {
      if (total <= 1) return;
      const target = normalizeIndex(nextIdx);
      if (index === undefined) setInnerIndex(target);
      onIndexChange?.(target);
      startInkSpread(target, originX, originY);
    },
    [total, normalizeIndex, index, onIndexChange, startInkSpread],
  );

  const handleStageClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) {
      navigateTo(activeIndex + 1, 0.5, 0.5);
      return;
    }
    const ox = (event.clientX - rect.left) / rect.width;
    const oy = (event.clientY - rect.top) / rect.height;
    navigateTo(activeIndex + 1, ox, oy);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("button")) return;
    if (event.key === "ArrowRight" || event.key === " " || event.key === "Enter") {
      event.preventDefault();
      navigateTo(activeIndex + 1, 0.82, 0.5);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      navigateTo(activeIndex - 1, 0.18, 0.5);
    } else if (event.key === "Home") {
      event.preventDefault();
      navigateTo(0, 0.5, 0.5);
    } else if (event.key === "End") {
      event.preventDefault();
      navigateTo(total - 1, 0.5, 0.5);
    }
  };

  if (total === 0) return null;

  const baseItem = items[normalizeIndex(baseIndex)];
  const incomingItem = incomingIndex !== null ? items[normalizeIndex(incomingIndex)] : null;
  const activeItem = items[activeIndex];
  const counterText = `${String(activeIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;

  return (
    <div
      ref={containerRef}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onClick={handleStageClick}
      onKeyDown={handleKeyDown}
      className={`group relative w-full max-w-full min-w-0 cursor-pointer select-none overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${className}`}
    >
      {/* Dynamic SVG organic ink masks + wet meniscus edge */}
      <svg
        aria-hidden="true"
        width={stageSize.w}
        height={stageSize.h}
        viewBox={`0 0 ${stageSize.w} ${stageSize.h}`}
        className="pointer-events-none absolute inset-0 z-20 size-full"
      >
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width={stageSize.w} height={stageSize.h}>
            <rect x="0" y="0" width={stageSize.w} height={stageSize.h} fill="black" />
            {INK_RING_LAYERS.map((layer, idx) => (
              <path
                key={layer.offset}
                ref={(el) => {
                  maskPathRefs.current[idx] = el;
                }}
                fill="white"
                fillOpacity={layer.opacity}
              />
            ))}
          </mask>
          <mask id={refractMaskId} maskUnits="userSpaceOnUse" x="0" y="0" width={stageSize.w} height={stageSize.h}>
            <rect x="0" y="0" width={stageSize.w} height={stageSize.h} fill="black" />
            <path
              ref={refractStrokeRef}
              fill="none"
              stroke="white"
              strokeWidth="16"
              strokeOpacity="0.65"
            />
          </mask>
        </defs>
        <path
          ref={meniscusStrokeRef}
          fill="none"
          stroke="rgba(255,255,255,0.82)"
          strokeWidth="1.25"
          strokeOpacity="0"
        />
      </svg>

      {/* Current settled base photograph */}
      <img
        key={baseItem.id ?? baseItem.src}
        src={baseItem.src}
        alt={baseItem.alt}
        draggable={false}
        className="absolute inset-0 size-full select-none object-cover transition-opacity duration-200"
      />

      {/* Incoming photograph spreading organically from click origin */}
      {incomingItem ? (
        <>
          <div
            style={{
              maskImage: `url(#${maskId})`,
              WebkitMaskImage: `url(#${maskId})`,
            }}
            className="pointer-events-none absolute inset-0 z-10 size-full"
          >
            <img
              src={incomingItem.src}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="size-full select-none object-cover"
            />
          </div>

          {/* Subtle optical lens-edge refraction band riding the organic ink frontier */}
          <div
            aria-hidden="true"
            style={{
              maskImage: `url(#${refractMaskId})`,
              WebkitMaskImage: `url(#${refractMaskId})`,
            }}
            className="pointer-events-none absolute inset-0 z-10 size-full"
          >
            <img
              src={incomingItem.src}
              alt=""
              draggable={false}
              className="size-full scale-[1.045] select-none object-cover"
            />
          </div>
        </>
      ) : null}

      {/* Top-right monospace frame counter */}
      {showCounter ? (
        <div
          aria-live="polite"
          className="pointer-events-none absolute top-3 right-3 z-30 rounded-full border border-border/80 bg-background/84 px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums text-foreground backdrop-blur-md"
        >
          {counterText}
        </div>
      ) : null}

      {/* Bottom editorial caption + Prev/Next controls */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-30 flex items-end justify-between gap-2">
        {activeItem.title || activeItem.subtitle ? (
          <div
            key={activeItem.id ?? `${activeIndex}-${activeItem.title}`}
            className="min-w-0 max-w-[72%] rounded-xl border border-border/80 bg-background/84 px-3 py-2 backdrop-blur-md transition-opacity duration-250"
          >
            {activeItem.title ? (
              <p className="truncate text-[13px] font-semibold leading-tight text-foreground">
                {activeItem.title}
              </p>
            ) : null}
            {activeItem.subtitle ? (
              <p className="mt-0.5 truncate text-[11px] leading-tight text-muted-foreground">
                {activeItem.subtitle}
              </p>
            ) : null}
          </div>
        ) : (
          <span />
        )}

        {showControls && total > 1 ? (
          <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              aria-label={prevLabel}
              onClick={(e) => {
                e.stopPropagation();
                navigateTo(activeIndex - 1, 0.16, 0.5);
              }}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-border/85 bg-background/85 text-foreground backdrop-blur-md transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.95]"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={nextLabel}
              onClick={(e) => {
                e.stopPropagation();
                navigateTo(activeIndex + 1, 0.84, 0.5);
              }}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-border/85 bg-background/85 text-foreground backdrop-blur-md transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.95]"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default InkSpreadGallery;
