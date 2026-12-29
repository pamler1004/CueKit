"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { motion, useReducedMotion } from "motion/react";

export interface SparklineDatum {
  /** Timestamp or x-axis label shown while scrubbing (e.g. "14:20" or "Day 6"). */
  label: string;
  /** Numeric telemetry value plotted on the sparkline. */
  value: number;
}

export interface SparklineStatCardProps {
  /** Metric title displayed in the card header. */
  title: string;
  /** Ordered time-series data points (at least 2 recommended). */
  data: readonly SparklineDatum[];
  /** Summary window label shown when not scrubbing (e.g. "Last 14 points"). */
  periodLabel?: string;
  /** Custom formatter for the headline metric value. */
  formatValue?: (value: number) => string;
  /** Optional unit suffix appended next to the formatted value (e.g. "ms", "tok/s"). */
  unit?: string;
  /** Set true when lower values are favorable (e.g. latency or error rate). */
  invertDelta?: boolean;
  /** Controlled active scrubbed point index (null when idle). */
  activeIndex?: number | null;
  /** Initial scrubbed point index for uncontrolled mode. */
  defaultActiveIndex?: number | null;
  /** Fired whenever the scrubbed index changes. */
  onActiveIndexChange?: (index: number | null) => void;
  /** Chart height in pixels. */
  chartHeight?: number;
  /** Accessible label for the interactive keyboard scrub slider. */
  scrubAriaLabel?: string;
  /** Extra classes for the outer card container. */
  className?: string;
}

interface PlotPoint {
  x: number;
  y: number;
  datum: SparklineDatum;
}

const SPRING_CROSSHAIR = {
  type: "spring" as const,
  stiffness: 460,
  damping: 34,
  mass: 0.7,
};

const EASE_ENTER: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Fritsch-Carlson monotone cubic interpolation produces a smooth C1 curve
 * passing through every exact datum without vertical overshoot on flat segments.
 */
function buildMonotonePath(points: readonly PlotPoint[]): string {
  const n = points.length;
  if (n === 0) return "";
  if (n === 1) return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;

  const dx: number[] = new Array(n - 1);
  const dy: number[] = new Array(n - 1);
  const slopes: number[] = new Array(n - 1);

  for (let i = 0; i < n - 1; i++) {
    dx[i] = Math.max(points[i + 1].x - points[i].x, 0.0001);
    dy[i] = points[i + 1].y - points[i].y;
    slopes[i] = dy[i] / dx[i];
  }

  const tangents: number[] = new Array(n);
  tangents[0] = slopes[0];
  tangents[n - 1] = slopes[n - 2];

  for (let i = 1; i < n - 1; i++) {
    if (slopes[i - 1] * slopes[i] <= 0) {
      tangents[i] = 0;
    } else {
      tangents[i] = (slopes[i - 1] + slopes[i]) / 2;
    }
  }

  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(slopes[i]) < 1e-6) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const alpha = tangents[i] / slopes[i];
      const beta = tangents[i + 1] / slopes[i];
      const norm = Math.hypot(alpha, beta);
      if (norm > 3) {
        const scale = 3 / norm;
        tangents[i] = scale * alpha * slopes[i];
        tangents[i + 1] = scale * beta * slopes[i];
      }
    }
  }

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i];
    const c1x = points[i].x + h / 3;
    const c1y = points[i].y + (tangents[i] * h) / 3;
    const c2x = points[i + 1].x - h / 3;
    const c2y = points[i + 1].y - (tangents[i + 1] * h) / 3;
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${points[i + 1].x.toFixed(2)} ${points[i + 1].y.toFixed(2)}`;
  }

  return d;
}

function defaultFormatValue(value: number): string {
  if (Math.abs(value) >= 1000) {
    return value.toLocaleString(undefined, { maximumFractionDigits: 1 });
  }
  if (Number.isInteger(value)) return String(value);
  return value.toFixed(1);
}

export function SparklineStatCard({
  title,
  data,
  periodLabel,
  formatValue = defaultFormatValue,
  unit,
  invertDelta = false,
  activeIndex: controlledActiveIndex,
  defaultActiveIndex = null,
  onActiveIndexChange,
  chartHeight = 96,
  scrubAriaLabel,
  className = "",
}: SparklineStatCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const gradientId = useId();

  const isControlled = controlledActiveIndex !== undefined;
  const [uncontrolledIndex, setUncontrolledIndex] = useState<number | null>(
    defaultActiveIndex,
  );
  const rawActiveIndex = isControlled ? controlledActiveIndex : uncontrolledIndex;

  const activeIndex =
    rawActiveIndex !== null && data.length > 0
      ? Math.max(0, Math.min(data.length - 1, rawActiveIndex))
      : null;

  const chartBoxRef = useRef<HTMLDivElement>(null);
  const [chartWidth, setChartWidth] = useState(300);

  const setActiveIndex = useCallback(
    (next: number | null) => {
      if (!isControlled) {
        setUncontrolledIndex(next);
      }
      onActiveIndexChange?.(next);
    },
    [isControlled, onActiveIndexChange],
  );

  useEffect(() => {
    const el = chartBoxRef.current;
    if (!el) return;

    const updateWidth = () => {
      const nextWidth = Math.round(el.getBoundingClientRect().width);
      if (nextWidth > 0) setChartWidth(nextWidth);
    };

    updateWidth();

    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateWidth) : null;
    observer?.observe(el);
    return () => observer?.disconnect();
  }, []);

  const padX = 10;
  const padTop = 14;
  const padBottom = 10;
  const innerWidth = Math.max(chartWidth - padX * 2, 1);
  const innerHeight = Math.max(chartHeight - padTop - padBottom, 1);

  const { points, linePath, areaPath } = useMemo(() => {
    if (data.length === 0) {
      return { points: [] as PlotPoint[], linePath: "", areaPath: "" };
    }

    let min = Infinity;
    let max = -Infinity;
    for (const item of data) {
      if (item.value < min) min = item.value;
      if (item.value > max) max = item.value;
    }

    const range = max - min;
    const safeRange = range === 0 ? 1 : range;

    const plotted: PlotPoint[] = data.map((datum, idx) => {
      const t = data.length === 1 ? 0.5 : idx / (data.length - 1);
      const x = padX + t * innerWidth;
      const normalizedY = range === 0 ? 0.5 : (datum.value - min) / safeRange;
      const y = padTop + (1 - normalizedY) * innerHeight;
      return { x, y, datum };
    });

    const stroke = buildMonotonePath(plotted);
    const baselineY = chartHeight - padBottom + 4;
    const area =
      plotted.length >= 2
        ? `${stroke} L ${plotted[plotted.length - 1].x.toFixed(2)} ${baselineY.toFixed(2)} L ${plotted[0].x.toFixed(2)} ${baselineY.toFixed(2)} Z`
        : "";

    return { points: plotted, linePath: stroke, areaPath: area };
  }, [data, innerWidth, innerHeight, chartHeight]);

  const resolvedIndex =
    data.length === 0 ? -1 : activeIndex !== null ? activeIndex : data.length - 1;
  const displayedDatum = resolvedIndex >= 0 ? data[resolvedIndex] : null;
  const baselineDatum = data.length > 0 ? data[0] : null;

  const deltaPercent = useMemo(() => {
    if (!displayedDatum || !baselineDatum) return 0;
    if (baselineDatum.value === 0) return 0;
    return ((displayedDatum.value - baselineDatum.value) / Math.abs(baselineDatum.value)) * 100;
  }, [displayedDatum, baselineDatum]);

  const isFlat = Math.abs(deltaPercent) < 0.05;
  const isFavorable = isFlat ? null : invertDelta ? deltaPercent < 0 : deltaPercent > 0;

  const deltaBadgeClass = isFlat
    ? "border-border/80 bg-muted text-muted-foreground"
    : isFavorable
      ? "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
      : "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300";

  const formattedDelta = isFlat
    ? "0.0%"
    : `${deltaPercent > 0 ? "+" : ""}${deltaPercent.toFixed(1)}%`;

  const activePoint =
    activeIndex !== null && points[activeIndex] ? points[activeIndex] : null;

  const scrubFromClientX = useCallback(
    (clientX: number) => {
      const box = chartBoxRef.current;
      if (!box || points.length === 0) return;
      const rect = box.getBoundingClientRect();
      const relX = clientX - rect.left;
      const clampedX = Math.max(padX, Math.min(rect.width - padX, relX));
      const ratio = points.length === 1 ? 0 : (clampedX - padX) / Math.max(rect.width - padX * 2, 1);
      const nearest = Math.round(ratio * (points.length - 1));
      setActiveIndex(Math.max(0, Math.min(points.length - 1, nearest)));
    },
    [points.length, setActiveIndex],
  );

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    scrubFromClientX(event.clientX);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    scrubFromClientX(event.clientX);
  };

  const handlePointerLeave = () => {
    setActiveIndex(null);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (data.length === 0) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      const current = activeIndex ?? data.length - 1;
      setActiveIndex(Math.max(0, current - 1));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      const current = activeIndex ?? -1;
      setActiveIndex(Math.min(data.length - 1, current + 1));
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(data.length - 1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setActiveIndex(null);
    }
  };

  const handleFocus = () => {
    if (activeIndex === null && data.length > 0) {
      setActiveIndex(data.length - 1);
    }
  };

  const handleBlur = () => {
    setActiveIndex(null);
  };

  const formattedHeadline = displayedDatum ? formatValue(displayedDatum.value) : "—";
  const subtitleText =
    activePoint?.datum.label ?? periodLabel ?? displayedDatum?.label ?? "";

  return (
    <section
      className={`w-full rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[12.5px] font-medium text-muted-foreground">{title}</div>
          <div className="mt-1.5 flex items-baseline gap-1.5">
            <span className="font-mono text-[28px] font-semibold leading-none tracking-tight text-foreground tabular-nums">
              {formattedHeadline}
            </span>
            {unit && (
              <span className="font-mono text-[13px] font-medium text-muted-foreground tabular-nums">
                {unit}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[11.5px] font-medium tabular-nums transition-colors duration-150 ${deltaBadgeClass}`}
          >
            {formattedDelta}
          </span>
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {subtitleText}
          </span>
        </div>
      </div>

      <div
        ref={chartBoxRef}
        role="slider"
        tabIndex={0}
        aria-label={scrubAriaLabel ?? title}
        aria-valuemin={0}
        aria-valuemax={Math.max(0, data.length - 1)}
        aria-valuenow={Math.max(0, resolvedIndex)}
        aria-valuetext={
          displayedDatum
            ? `${displayedDatum.label}: ${formattedHeadline}${unit ? ` ${unit}` : ""}`
            : undefined
        }
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        onPointerLeave={handlePointerLeave}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        onBlur={handleBlur}
        style={{ height: chartHeight }}
        className="relative mt-4 w-full cursor-crosshair touch-none select-none rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <svg
          width={chartWidth}
          height={chartHeight}
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="block overflow-visible text-foreground"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity={0.14} />
              <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
            </linearGradient>
          </defs>

          {areaPath && (
            <path d={areaPath} fill={`url(#${gradientId})`} stroke="none" />
          )}

          {linePath && (
            <motion.path
              d={linePath}
              fill="none"
              stroke="currentColor"
              strokeWidth={1.75}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={prefersReducedMotion ? false : { pathLength: 0.92, opacity: 0.7 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.35, ease: EASE_ENTER }
              }
            />
          )}

          {/* Idle endpoint dot when not actively scrubbing */}
          {!activePoint && points.length > 0 && (
            <g>
              <circle
                cx={points[points.length - 1].x}
                cy={points[points.length - 1].y}
                r={3}
                fill="currentColor"
              />
            </g>
          )}

          {/* Pointer / keyboard snapping crosshair + glowing precision dot */}
          {activePoint && (
            <motion.g
              initial={false}
              animate={{ opacity: 1 }}
              transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.12 }}
            >
              <motion.line
                y1={padTop - 4}
                y2={chartHeight - padBottom + 4}
                initial={{ x1: activePoint.x, x2: activePoint.x }}
                animate={{ x1: activePoint.x, x2: activePoint.x }}
                transition={prefersReducedMotion ? { duration: 0 } : SPRING_CROSSHAIR}
                stroke="currentColor"
                strokeOpacity={0.22}
                strokeWidth={1}
                strokeDasharray="2.5 2.5"
              />

              <motion.g
                initial={{ x: activePoint.x, y: activePoint.y }}
                animate={{ x: activePoint.x, y: activePoint.y }}
                transition={prefersReducedMotion ? { duration: 0 } : SPRING_CROSSHAIR}
              >
                <circle r={11} fill="currentColor" fillOpacity={0.12} />
                <circle
                  r={5}
                  fill="var(--card)"
                  stroke="currentColor"
                  strokeWidth={1.75}
                />
                <circle r={2} fill="currentColor" />
              </motion.g>
            </motion.g>
          )}
        </svg>
      </div>
    </section>
  );
}
