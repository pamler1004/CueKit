"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type BorderBeamFinish = "silver" | "champagne";

export interface BorderBeamCardProps {
  children?: ReactNode;
  duration?: number;
  beamSize?: number;
  paused?: boolean;
  finish?: BorderBeamFinish;
  className?: string;
}

const beamStyles = `
  @keyframes cuekit-border-beam-travel { to { stroke-dashoffset: -100; } }
  @media (prefers-reduced-motion: reduce) {
    .cuekit-border-beam-light { display: none; }
  }
`;

export function BorderBeamCard({
  children,
  duration = 5,
  beamSize = 96,
  paused = false,
  finish = "silver",
  className,
}: BorderBeamCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [perimeter, setPerimeter] = useState({ width: 0, height: 0, radius: 0 });
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;

    const resize = new ResizeObserver(([entry]) => {
      const { inlineSize, blockSize } = entry.borderBoxSize[0];
      const width = Math.max(0, inlineSize - 1);
      const height = Math.max(0, blockSize - 1);
      const cssRadius = parseFloat(getComputedStyle(card).borderTopLeftRadius);
      const radius = Math.max(0, Math.min(cssRadius - 0.5, width / 2, height / 2));
      setPerimeter({ width, height, radius });
    });
    const intersection = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    resize.observe(card, { box: "border-box" });
    intersection.observe(card);
    return () => {
      resize.disconnect();
      intersection.disconnect();
    };
  }, []);

  const { width, height, radius } = perimeter;
  const length = 2 * (width + height - 4 * radius) + 2 * Math.PI * radius;
  const span = Math.max(1, Math.min(62, (Number.isFinite(beamSize) ? beamSize : 96) * 100 / Math.max(1, length)));
  const lapTime = Number.isFinite(duration) ? Math.max(0.2, duration) : 5;
  const animation: CSSProperties = {
    animationName: "cuekit-border-beam-travel",
    animationDuration: `${lapTime}s`,
    animationIterationCount: "infinite",
    animationTimingFunction: "linear",
    animationPlayState: paused || !visible ? "paused" : "running",
  };

  return (
    <div
      ref={cardRef}
      className={`relative isolate rounded-2xl bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-inset ring-border ${className ?? ""}`}
    >
      <style>{beamStyles}</style>
      {children}
      {length > 0 && (
        <svg
          aria-hidden="true"
          className={`cuekit-border-beam-light pointer-events-none absolute inset-0 size-full overflow-visible ${finish === "champagne"
            ? "text-[color-mix(in_oklch,var(--foreground)_76%,oklch(0.75_0.055_82))]"
            : "text-foreground"}`}
          fill="none"
        >
          {[{ fraction: 1, opacity: 0.28 }, { fraction: 0.63, opacity: 0.42 }, { fraction: 0.27, opacity: 0.66 }].map(({ fraction, opacity }) => (
            <rect
              key={fraction}
              x={0.5}
              y={0.5}
              width={width}
              height={height}
              rx={radius}
              pathLength={100}
              stroke="currentColor"
              strokeWidth={1}
              strokeOpacity={opacity}
              strokeDasharray={`${span * fraction} ${100 - span * fraction}`}
              style={{ ...animation, animationDelay: `-${span * (1 - fraction) * lapTime / 200}s` }}
            />
          ))}
        </svg>
      )}
    </div>
  );
}
