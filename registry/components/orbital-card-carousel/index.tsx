"use client";

import * as React from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

export interface OrbitalCardItem {
  id: string;
  title: string;
  subtitle?: string;
  tag?: string;
  image?: string;
  href?: string;
  icon?: React.ReactNode;
}

export interface OrbitalCardCarouselLabels {
  region: string;
  previous: string;
  next: string;
  pause: string;
  play: string;
  openItem: (title: string) => string;
}

export interface OrbitalCardCarouselProps {
  /** Cards orbiting around the central focal message */
  items: OrbitalCardItem[];
  /** Fired when a card is clicked or activated via keyboard */
  onSelect?: (item: OrbitalCardItem) => void;
  /** Optional eyebrow text in the center slot (e.g. "ERROR 404") */
  eyebrow?: string;
  /** Central focal heading */
  title?: string;
  /** Optional central focal description */
  description?: string;
  /** Optional central CTA button or link */
  action?: React.ReactNode;
  /** Fully custom center slot replacing eyebrow/title/description/action */
  center?: React.ReactNode;
  /** Orbital cruising speed in degrees per second */
  speedDegPerSec?: number;
  /** Start paused */
  defaultPaused?: boolean;
  /** Show compact Prev/Next and Play/Pause controls */
  showControls?: boolean;
  /** Accessible label overrides */
  labels?: Partial<OrbitalCardCarouselLabels>;
  className?: string;
}

const DEFAULT_LABELS: OrbitalCardCarouselLabels = {
  region: "环形轨道卡片展示",
  previous: "上一张卡片",
  next: "下一张卡片",
  pause: "暂停轨道",
  play: "恢复轨道",
  openItem: (title) => `查看 ${title}`,
};

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function OrbitalCardCarousel({
  items,
  onSelect,
  eyebrow,
  title,
  description,
  action,
  center,
  speedDegPerSec = 11,
  defaultPaused = false,
  showControls = true,
  labels,
  className = "",
}: OrbitalCardCarouselProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const reduced = usePrefersReducedMotion();

  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const cardRefs = React.useRef<Array<HTMLButtonElement | HTMLAnchorElement | null>>([]);

  const [size, setSize] = React.useState({ width: 520, height: 320 });
  const [userPaused, setUserPaused] = React.useState(defaultPaused);
  const [hoveredIdx, setHoveredIdx] = React.useState<number | null>(null);
  const [focusedIdx, setFocusedIdx] = React.useState<number | null>(null);
  const [inView, setInView] = React.useState(true);
  const [isDragging, setIsDragging] = React.useState(false);
  const [brokenImages, setBrokenImages] = React.useState<Record<string, boolean>>({});

  // Continuous physics state stored in refs for zero-rerender 60/120fps orbit
  const angleRef = React.useRef(Math.PI * 0.5);
  const targetAngleRef = React.useRef<number | null>(null);
  const velocityRef = React.useRef(0);
  const dragRef = React.useRef<{
    pointerId: number;
    lastX: number;
    totalDrag: number;
    lastTime: number;
  } | null>(null);
  const suppressClickRef = React.useRef(false);

  const activeIdx = hoveredIdx ?? focusedIdx;
  const activeIdxRef = React.useRef<number | null>(activeIdx);
  activeIdxRef.current = activeIdx;

  // Responsive stage dimensions via ResizeObserver
  React.useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const sync = () => {
      const w = Math.floor(el.clientWidth);
      const h = Math.floor(el.clientHeight);
      if (w > 0 && h > 0) setSize({ width: w, height: h });
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Pause automatically when off-screen
  React.useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => {
      setInView(Boolean(entry?.isIntersecting));
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const cardWidth = clamp(Math.round(size.width * 0.23), 76, 126);
  const cardHeight = Math.round(cardWidth * 0.72);
  const rx = Math.max(66, (size.width - cardWidth) * 0.43);
  const ry = Math.max(44, (size.height - cardHeight) * 0.35);

  // Position cards directly on their DOM nodes
  const layoutCards = React.useCallback(() => {
    const count = items.length;
    if (!count) return;
    const baseAngle = angleRef.current;
    const active = activeIdxRef.current;

    for (let i = 0; i < count; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;

      const theta = baseAngle + (i / count) * Math.PI * 2;
      const x = Math.cos(theta) * rx;
      const y = Math.sin(theta) * ry;
      const depth = (Math.sin(theta) + 1) / 2; // 0 = far back, 1 = front

      const isElevated = active === i;
      const scale = (0.76 + depth * 0.25) + (isElevated ? 0.08 : 0);
      const opacity = isElevated ? 1 : 0.42 + depth * 0.58;
      const rotY = isElevated ? 0 : -Math.cos(theta) * 14;
      const liftY = isElevated ? -5 : 0;
      const z = isElevated ? 45 : Math.round(10 + depth * 22);

      el.style.transform = `translate3d(calc(-50% + ${x.toFixed(2)}px), calc(-50% + ${(y + liftY).toFixed(2)}px), 0) perspective(680px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.zIndex = String(z);
    }
  }, [items.length, rx, ry]);

  // Re-layout immediately when geometry or active hover/focus changes
  React.useLayoutEffect(() => {
    if (reduced) return;
    layoutCards();
  }, [layoutCards, reduced, activeIdx, size.width, size.height]);

  // Orbital animation loop (respects reduced motion, visibility, off-screen, hover/focus)
  React.useEffect(() => {
    if (reduced || !inView) return;
    let rafId = 0;
    let lastTs = performance.now();
    const speedRad = (speedDegPerSec * Math.PI) / 180;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const docHidden = typeof document !== "undefined" && document.hidden;

      if (!docHidden && !dragRef.current) {
        if (targetAngleRef.current !== null) {
          const diff = targetAngleRef.current - angleRef.current;
          if (Math.abs(diff) < 0.002) {
            angleRef.current = targetAngleRef.current;
            targetAngleRef.current = null;
          } else {
            angleRef.current += diff * (1 - Math.exp(-10 * dt));
          }
        } else if (Math.abs(velocityRef.current) > 0.005) {
          angleRef.current += velocityRef.current * dt;
          velocityRef.current *= Math.pow(0.05, dt);
        } else if (!userPaused && activeIdxRef.current === null) {
          angleRef.current += speedRad * dt;
        }
      }

      layoutCards();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    const onVisibility = () => {
      lastTs = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [inView, layoutCards, reduced, speedDegPerSec, userPaused]);

  const stepOrbit = React.useCallback(
    (delta: number) => {
      if (!items.length) return;
      const step = (Math.PI * 2) / items.length;
      const base = targetAngleRef.current ?? angleRef.current;
      velocityRef.current = 0;
      targetAngleRef.current = base + delta * step;
    },
    [items.length],
  );

  const handleStagePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || event.button !== 0) return;
    // Allow interactive controls to handle their own clicks cleanly
    const target = event.target as HTMLElement | null;
    if (target?.closest("[data-orbit-control]")) return;

    targetAngleRef.current = null;
    velocityRef.current = 0;
    suppressClickRef.current = false;
    dragRef.current = {
      pointerId: event.pointerId,
      lastX: event.clientX,
      totalDrag: 0,
      lastTime: performance.now(),
    };
    setIsDragging(true);
  };

  const handleStagePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.lastX;
    const now = performance.now();
    const dt = Math.max(0.008, (now - drag.lastTime) / 1000);

    drag.lastX = event.clientX;
    drag.lastTime = now;
    drag.totalDrag += Math.abs(dx);

    if (drag.totalDrag > 6) {
      suppressClickRef.current = true;
    }

    const dAngle = (dx / Math.max(100, rx)) * 1.45;
    angleRef.current += dAngle;
    velocityRef.current = clamp(dAngle / dt, -5.5, 5.5);
    layoutCards();
  };

  const handleStagePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    setIsDragging(false);
    if (suppressClickRef.current) {
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 40);
    }
  };

  const handleStageKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (reduced) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepOrbit(1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      stepOrbit(-1);
    }
  };

  const renderCenterSlot = () => {
    if (center) return center;
    return (
      <div className="flex max-w-[220px] flex-col items-center text-center">
        {eyebrow && (
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            {eyebrow}
          </span>
        )}
        {title && (
          <h3 className="mt-1 text-[16px] font-semibold tracking-tight text-foreground sm:text-[18px]">
            {title}
          </h3>
        )}
        {description && (
          <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        )}
        {action && <div className="mt-2.5">{action}</div>}
      </div>
    );
  };

  const renderCardInner = (item: OrbitalCardItem, idx: number, isActive: boolean) => (
    <>
      {item.image && !brokenImages[item.id] ? (
        <img
          src={item.image}
          alt={item.title}
          draggable={false}
          onError={() => setBrokenImages((prev) => ({ ...prev, [item.id]: true }))}
          className="pointer-events-none h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-full w-full items-center justify-center bg-gradient-to-br from-muted via-card to-muted/80 text-muted-foreground"
        >
          {item.icon ? (
            <span className="[&>svg]:size-5">{item.icon}</span>
          ) : (
            <span className="font-mono text-[11px] tabular-nums">
              {String(idx + 1).padStart(2, "0")}
            </span>
          )}
        </div>
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/85 via-background/15 to-transparent"
      />
      <div className="absolute inset-x-1.5 bottom-1.5 flex items-end justify-between gap-1 text-left">
        <div className="min-w-0">
          {item.tag && (
            <span className="block truncate font-mono text-[9px] uppercase tracking-[0.08em] text-muted-foreground">
              {item.tag}
            </span>
          )}
          <span className="block truncate text-[11px] font-medium text-foreground">
            {item.title}
          </span>
        </div>
        <span
          className={[
            "inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-card/90 text-foreground shadow-xs ring-1 ring-border/70 transition-opacity duration-150",
            isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100",
          ].join(" ")}
        >
          <ArrowUpRight className="size-3" />
        </span>
      </div>
    </>
  );

  // Reduced-motion static selectable fan layout
  if (reduced) {
    return (
      <section
        aria-label={text.region}
        className={`flex w-full max-w-full min-w-0 flex-col items-center justify-between gap-4 overflow-hidden rounded-2xl border border-border/80 bg-card p-5 text-foreground ${className}`}
      >
        {renderCenterSlot()}
        <div className="grid w-full max-w-lg grid-cols-2 gap-2.5 sm:grid-cols-3">
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-label={text.openItem(item.title)}
              onClick={() => onSelect?.(item)}
              className="group relative aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-xl border border-border/80 bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]"
            >
              {renderCardInner(item, idx, false)}
            </button>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={stageRef}
      role="region"
      aria-label={text.region}
      tabIndex={0}
      onKeyDown={handleStageKeyDown}
      onPointerDown={handleStagePointerDown}
      onPointerMove={handleStagePointerMove}
      onPointerUp={handleStagePointerUp}
      onPointerCancel={handleStagePointerUp}
      className={[
        "relative w-full max-w-full min-w-0 select-none overflow-hidden rounded-2xl border border-border/80 bg-card text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isDragging ? "cursor-grabbing" : "cursor-grab",
        className,
      ].join(" ")}
    >
      {/* Subtle architectural ellipse guide */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full text-foreground"
        viewBox={`0 0 ${Math.max(1, size.width)} ${Math.max(1, size.height)}`}
      >
        <ellipse
          cx={size.width / 2}
          cy={size.height / 2}
          rx={rx}
          ry={ry}
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.09"
          strokeWidth="1"
          strokeDasharray="3 5"
        />
      </svg>

      {/* Central focal slot layered between back & front orbital depth */}
      <div className="pointer-events-none absolute inset-0 z-[22] flex items-center justify-center px-6">
        <div className="pointer-events-auto rounded-2xl bg-card/75 px-4 py-3 backdrop-blur-[2px]">
          {renderCenterSlot()}
        </div>
      </div>

      {/* Orbiting exhibit cards */}
      <div className="absolute inset-0">
        {items.map((item, idx) => {
          const isActive = activeIdx === idx;
          const commonClass = [
            "group absolute left-1/2 top-1/2 cursor-pointer overflow-hidden rounded-xl border bg-muted/50 transition-[border-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            isActive
              ? "border-foreground/45 shadow-[0_10px_28px_rgba(0,0,0,0.16)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.55)]"
              : "border-border/80 shadow-[0_2px_10px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_14px_rgba(0,0,0,0.42)]",
          ].join(" ");

          const commonProps = {
            style: { width: cardWidth, height: cardHeight, willChange: "transform, opacity" },
            "aria-label": text.openItem(item.title),
            onPointerEnter: (event: React.PointerEvent) => {
              if (event.pointerType !== "touch") setHoveredIdx(idx);
            },
            onPointerLeave: () => setHoveredIdx((prev) => (prev === idx ? null : prev)),
            onFocus: () => setFocusedIdx(idx),
            onBlur: () => setFocusedIdx((prev) => (prev === idx ? null : prev)),
          };

          if (item.href) {
            return (
              <a
                key={item.id}
                ref={(node) => {
                  cardRefs.current[idx] = node;
                }}
                href={item.href}
                draggable={false}
                onClick={(event) => {
                  if (suppressClickRef.current) {
                    event.preventDefault();
                    return;
                  }
                  if (onSelect) {
                    event.preventDefault();
                    onSelect(item);
                  }
                }}
                className={commonClass}
                {...commonProps}
              >
                {renderCardInner(item, idx, isActive)}
              </a>
            );
          }

          return (
            <button
              key={item.id}
              ref={(node) => {
                cardRefs.current[idx] = node;
              }}
              type="button"
              onClick={() => {
                if (suppressClickRef.current) return;
                onSelect?.(item);
              }}
              className={commonClass}
              {...commonProps}
            >
              {renderCardInner(item, idx, isActive)}
            </button>
          );
        })}
      </div>

      {/* Compact accessible controls */}
      {showControls && (
        <div
          data-orbit-control
          className="absolute bottom-2.5 right-2.5 z-50 flex items-center gap-1 rounded-full border border-border/80 bg-card/90 p-0.5 shadow-xs backdrop-blur-sm"
        >
          <button
            type="button"
            aria-label={text.previous}
            onClick={() => stepOrbit(1)}
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.95]"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            aria-label={userPaused ? text.play : text.pause}
            aria-pressed={userPaused}
            onClick={() => setUserPaused((p) => !p)}
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.95]"
          >
            {userPaused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
          </button>
          <button
            type="button"
            aria-label={text.next}
            onClick={() => stepOrbit(-1)}
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.95]"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      )}
    </section>
  );
}

export default OrbitalCardCarousel;
