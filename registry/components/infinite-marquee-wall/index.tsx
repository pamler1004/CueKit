"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export interface MarqueeWallItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  graphic?: ReactNode;
}

export interface InfiniteMarqueeWallProps {
  items: readonly MarqueeWallItem[];
  secondRow?: readonly MarqueeWallItem[];
  speed?: number;
  direction?: "left" | "right";
  pauseOnHover?: boolean;
  paused?: boolean;
  label?: string;
  className?: string;
}

const marqueeStyles = `
  @keyframes cuekit-marquee-wall-travel { to { transform: translateX(-50%); } }
  .cuekit-marquee-wall-window {
    mask-image: linear-gradient(to right, transparent, black min(8%, 48px), black max(92%, calc(100% - 48px)), transparent);
  }
  @media (hover: hover) {
    .cuekit-marquee-wall-hover:hover .cuekit-marquee-wall-track { animation-play-state: paused; }
  }
  .cuekit-marquee-wall-window:focus-visible { mask-image: none; overflow-x: auto; }
  .cuekit-marquee-wall-window:focus-visible [data-marquee-copy] { display: none; }
  .cuekit-marquee-wall-window:focus-visible .cuekit-marquee-wall-track { animation: none !important; }
  @media (prefers-reduced-motion: reduce) {
    .cuekit-marquee-wall-window { mask-image: none; overflow-x: auto; }
    .cuekit-marquee-wall-window [data-marquee-copy] { display: none; }
    .cuekit-marquee-wall-track { animation: none !important; }
  }
`;

function MarqueeStrip({
  items,
  speed,
  reverse,
  running,
}: {
  items: readonly MarqueeWallItem[];
  speed: number;
  reverse: boolean;
  running: boolean;
}) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const sequenceRef = useRef<HTMLUListElement>(null);
  const [metrics, setMetrics] = useState({ copies: 1, width: 0 });

  useEffect(() => {
    const viewport = viewportRef.current;
    const sequence = sequenceRef.current;
    if (!viewport || !sequence) return;

    function measure() {
      if (!viewport || !sequence) return;
      const width = sequence.getBoundingClientRect().width;
      const copies = width ? Math.max(1, Math.ceil(viewport.getBoundingClientRect().width / width)) : 1;
      setMetrics({ copies, width });
    }

    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(viewport);
    resize.observe(sequence);
    return () => resize.disconnect();
  }, [items.length]);

  if (!items.length) return null;
  const duration = metrics.copies * metrics.width / speed;

  return (
    <div
      ref={viewportRef}
      tabIndex={0}
      className="cuekit-marquee-wall-window overflow-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      <div
        className="cuekit-marquee-wall-track flex w-max"
        style={{
          animationName: duration > 0 ? "cuekit-marquee-wall-travel" : undefined,
          animationDuration: `${duration}s`,
          animationIterationCount: "infinite",
          animationTimingFunction: "linear",
          animationDirection: reverse ? "reverse" : "normal",
          animationPlayState: !running ? "paused" : undefined,
        }}
      >
        {Array.from({ length: metrics.copies * 2 }, (_, index) => (
          <ul
            key={index}
            ref={index === 0 ? sequenceRef : undefined}
            aria-hidden={index ? true : undefined}
            inert={index > 0 ? true : undefined}
            data-marquee-copy={index || undefined}
            className="m-0 flex shrink-0 list-none gap-3 p-0 pr-3"
          >
            {items.map((item) => (
              <li key={item.id} className="flex w-[164px] shrink-0 flex-col gap-2 rounded-2xl border border-border bg-card p-2.5 text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                {item.graphic && (
                  <div aria-hidden="true" className="grid h-[54px] shrink-0 place-items-center overflow-hidden rounded-lg bg-muted text-foreground/65">
                    {item.graphic}
                  </div>
                )}
                <div className="flex min-w-0 items-center justify-between gap-2">
                  <span className="min-w-0 truncate text-[13px] font-medium">{item.title}</span>
                  {item.badge && <span className="shrink-0 rounded-md border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">{item.badge}</span>}
                </div>
                {item.subtitle && <p className="truncate text-[11px] leading-tight text-muted-foreground">{item.subtitle}</p>}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function InfiniteMarqueeWall({
  items,
  secondRow = items,
  speed = 32,
  direction = "left",
  pauseOnHover = true,
  paused = false,
  label,
  className,
}: InfiniteMarqueeWallProps) {
  const wallRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const wall = wallRef.current;
    if (!wall) return;
    const intersection = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    intersection.observe(wall);
    return () => intersection.disconnect();
  }, []);

  const pixelsPerSecond = Number.isFinite(speed) ? Math.max(1, speed) : 32;
  const reverse = direction === "right";

  return (
    <div
      ref={wallRef}
      role="group"
      aria-label={label}
      className={`grid w-full min-w-0 gap-3 ${pauseOnHover ? "cuekit-marquee-wall-hover" : ""} ${className ?? ""}`}
    >
      <style>{marqueeStyles}</style>
      <MarqueeStrip items={items} speed={pixelsPerSecond} reverse={reverse} running={visible && !paused} />
      <MarqueeStrip items={secondRow} speed={pixelsPerSecond} reverse={!reverse} running={visible && !paused} />
    </div>
  );
}
