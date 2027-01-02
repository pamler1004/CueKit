"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";

export interface ReelOption {
  value: string;
  label: string;
  ariaLabel?: string;
}

export interface ReelColumn {
  id: string;
  label: string;
  options: readonly ReelOption[];
  align?: "left" | "center" | "right";
  widthClass?: string;
}

export type ReelValue = Record<string, string>;

export interface InertialDateReelProps {
  /** Custom reel columns; defaults to a 3-column Month / Day / Hour schedule picker */
  columns?: readonly ReelColumn[];
  /** Controlled selected values keyed by column id */
  value?: ReelValue;
  /** Uncontrolled initial values keyed by column id */
  defaultValue?: ReelValue;
  /** Fires whenever a column settles or changes its active option */
  onValueChange?: (value: ReelValue, changedColumnId: string) => void;
  /** Height of each option row in pixels */
  itemHeight?: number;
  /** Number of visible rows per column (odd integer recommended, e.g. 5) */
  visibleCount?: number;
  /** Display uppercase column header labels above the drum */
  showHeaders?: boolean;
  /** Accessible group label */
  ariaLabel?: string;
  /** Disables drag, wheel, click, and keyboard interactions */
  disabled?: boolean;
  /** Optional footer summary formatter (or hide footer when omitted) */
  formatSummary?: (value: ReelValue) => string;
  className?: string;
}

const DEFAULT_MONTHS: readonly ReelOption[] = [
  { value: "01", label: "01", ariaLabel: "January" },
  { value: "02", label: "02", ariaLabel: "February" },
  { value: "03", label: "03", ariaLabel: "March" },
  { value: "04", label: "04", ariaLabel: "April" },
  { value: "05", label: "05", ariaLabel: "May" },
  { value: "06", label: "06", ariaLabel: "June" },
  { value: "07", label: "07", ariaLabel: "July" },
  { value: "08", label: "08", ariaLabel: "August" },
  { value: "09", label: "09", ariaLabel: "September" },
  { value: "10", label: "10", ariaLabel: "October" },
  { value: "11", label: "11", ariaLabel: "November" },
  { value: "12", label: "12", ariaLabel: "December" },
];

const DEFAULT_DAYS: readonly ReelOption[] = Array.from({ length: 31 }, (_, i) => {
  const s = String(i + 1).padStart(2, "0");
  return { value: s, label: s };
});

const DEFAULT_HOURS: readonly ReelOption[] = Array.from({ length: 24 }, (_, i) => {
  const s = String(i).padStart(2, "0");
  return { value: `${s}:00`, label: `${s}:00` };
});

export const DEFAULT_DATE_REEL_COLUMNS: readonly ReelColumn[] = [
  { id: "month", label: "MM", options: DEFAULT_MONTHS, align: "center" },
  { id: "day", label: "DD", options: DEFAULT_DAYS, align: "center" },
  { id: "hour", label: "TIME", options: DEFAULT_HOURS, align: "center" },
];

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function rubberBand(overshoot: number, limit = 44): number {
  if (overshoot === 0) return 0;
  const sign = overshoot > 0 ? 1 : -1;
  return sign * Math.min(limit, Math.log1p(Math.abs(overshoot) / 22) * 20);
}

function normalizeValue(
  columns: readonly ReelColumn[],
  source?: ReelValue
): ReelValue {
  const result: ReelValue = {};
  for (const col of columns) {
    const candidate = source?.[col.id];
    const match = col.options.find((opt) => opt.value === candidate);
    result[col.id] = match ? match.value : (col.options[0]?.value ?? "");
  }
  return result;
}

interface ReelColumnWheelProps {
  column: ReelColumn;
  selectedValue: string;
  itemHeight: number;
  visibleCount: number;
  disabled: boolean;
  reduced: boolean;
  idPrefix: string;
  onSelect: (columnId: string, value: string) => void;
}

function ReelColumnWheel({
  column,
  selectedValue,
  itemHeight,
  visibleCount,
  disabled,
  reduced,
  idPrefix,
  onSelect,
}: ReelColumnWheelProps) {
  const count = column.options.length;
  const maxIndex = Math.max(0, count - 1);
  const selectedIndex = Math.max(
    0,
    column.options.findIndex((o) => o.value === selectedValue)
  );

  const wheelRef = React.useRef<HTMLDivElement | null>(null);
  const itemRefs = React.useRef<Array<HTMLDivElement | null>>([]);
  const trackRef = React.useRef<HTMLDivElement | null>(null);

  // Continuous drum position in index units (0 .. maxIndex, plus overscroll)
  const posRef = React.useRef<number>(selectedIndex);
  const velRef = React.useRef<number>(0); // indices per second
  const targetRef = React.useRef<number | null>(null);
  const rafRef = React.useRef<number | null>(null);
  const lastTimeRef = React.useRef<number>(0);
  const draggingRef = React.useRef<boolean>(false);
  const dragStartYRef = React.useRef<number>(0);
  const dragStartPosRef = React.useRef<number>(selectedIndex);
  const movedPxRef = React.useRef<number>(0);
  const samplesRef = React.useRef<Array<{ y: number; t: number }>>([]);
  const wheelSnapTimerRef = React.useRef<number | null>(null);
  const lastEmittedIndexRef = React.useRef<number>(selectedIndex);
  const onSelectRef = React.useRef(onSelect);
  onSelectRef.current = onSelect;
  const optionsRef = React.useRef(column.options);
  optionsRef.current = column.options;
  const colIdRef = React.useRef(column.id);
  colIdRef.current = column.id;

  const [isDragging, setIsDragging] = React.useState(false);

  const wheelHeight = itemHeight * visibleCount;
  const centerOffset = (wheelHeight - itemHeight) / 2;

  const applyVisualPosition = React.useCallback(
    (pos: number) => {
      const track = trackRef.current;
      if (track) {
        const translateY = centerOffset - pos * itemHeight;
        track.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0)`;
      }
      const halfSpan = Math.max(1, (visibleCount - 1) / 2);
      for (let i = 0; i < count; i++) {
        const node = itemRefs.current[i];
        if (!node) continue;
        const dist = i - pos;
        const absDist = Math.abs(dist);
        if (absDist > halfSpan + 1.5) {
          node.style.opacity = "0";
          continue;
        }
        const norm = clamp(absDist / (halfSpan + 0.35), 0, 1);
        const opacity = 1 - norm * 0.72;
        const scale = reduced ? 1 : 1 - norm * 0.11;
        const rotateX = reduced ? 0 : clamp(dist * -14, -42, 42);
        node.style.opacity = opacity.toFixed(3);
        node.style.transform = reduced
          ? "none"
          : `perspective(260px) rotateX(${rotateX.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      }
    },
    [centerOffset, count, itemHeight, reduced, visibleCount]
  );

  const emitIndexIfChanged = React.useCallback((idx: number) => {
    const safeIdx = clamp(Math.round(idx), 0, Math.max(0, optionsRef.current.length - 1));
    if (safeIdx === lastEmittedIndexRef.current) return;
    lastEmittedIndexRef.current = safeIdx;
    const opt = optionsRef.current[safeIdx];
    if (opt) {
      onSelectRef.current(colIdRef.current, opt.value);
    }
  }, []);

  const stopAnim = React.useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startPhysicsLoop = React.useCallback(() => {
    stopAnim();
    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimeRef.current) / 1000));
      lastTimeRef.current = now;

      let pos = posRef.current;
      let vel = velRef.current;
      const target = targetRef.current;

      if (reduced) {
        const dest = clamp(Math.round(target ?? pos), 0, maxIndex);
        posRef.current = dest;
        velRef.current = 0;
        targetRef.current = null;
        applyVisualPosition(dest);
        emitIndexIfChanged(dest);
        rafRef.current = null;
        return;
      }

      if (target !== null) {
        // Fast-damped spring toward explicit target index (CueKit precision detent)
        const stiffness = 240;
        const damping = 28;
        const force = (target - pos) * stiffness - vel * damping;
        vel += force * dt;
        pos += vel * dt;

        if (Math.abs(target - pos) < 0.003 && Math.abs(vel) < 0.04) {
          pos = target;
          vel = 0;
          posRef.current = pos;
          velRef.current = 0;
          targetRef.current = null;
          applyVisualPosition(pos);
          emitIndexIfChanged(pos);
          rafRef.current = null;
          return;
        }
      } else {
        // Free inertial coasting with smooth exponential decay & boundary spring
        const friction = Math.exp(-5.4 * dt);
        vel *= friction;
        pos += vel * dt;

        if (pos < 0 || pos > maxIndex) {
          const bound = pos < 0 ? 0 : maxIndex;
          targetRef.current = bound;
          vel *= 0.35;
        } else if (Math.abs(vel) < 1.15) {
          // Engage crisp detent capture to nearest slot
          targetRef.current = clamp(Math.round(pos), 0, maxIndex);
        }
      }

      posRef.current = pos;
      velRef.current = vel;
      applyVisualPosition(pos);
      emitIndexIfChanged(pos);
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [applyVisualPosition, emitIndexIfChanged, maxIndex, reduced, stopAnim]);

  // Sync external/controlled value changes smoothly
  React.useLayoutEffect(() => {
    lastEmittedIndexRef.current = selectedIndex;
    if (draggingRef.current) return;
    if (Math.abs(posRef.current - selectedIndex) < 0.005 && targetRef.current === null) {
      posRef.current = selectedIndex;
      applyVisualPosition(selectedIndex);
      return;
    }
    if (reduced) {
      stopAnim();
      posRef.current = selectedIndex;
      velRef.current = 0;
      targetRef.current = null;
      applyVisualPosition(selectedIndex);
    } else {
      targetRef.current = selectedIndex;
      startPhysicsLoop();
    }
  }, [applyVisualPosition, reduced, selectedIndex, startPhysicsLoop, stopAnim]);

  // Initial visual paint
  React.useLayoutEffect(() => {
    applyVisualPosition(posRef.current);
  }, [applyVisualPosition]);

  // Non-passive wheel listener for responsive trackpad/mouse wheel spinning
  React.useEffect(() => {
    const el = wheelRef.current;
    if (!el) return;

    const handleWheel = (event: WheelEvent) => {
      if (disabled) return;
      event.preventDefault();
      stopAnim();
      targetRef.current = null;
      velRef.current = 0;

      const deltaItems = event.deltaY / (itemHeight * 1.15);
      const nextRaw = posRef.current + deltaItems;
      const clamped = clamp(nextRaw, -0.45, maxIndex + 0.45);
      posRef.current = clamped;
      applyVisualPosition(clamped);
      emitIndexIfChanged(clamped);

      if (wheelSnapTimerRef.current !== null) {
        window.clearTimeout(wheelSnapTimerRef.current);
      }
      wheelSnapTimerRef.current = window.setTimeout(() => {
        targetRef.current = clamp(Math.round(posRef.current), 0, maxIndex);
        startPhysicsLoop();
      }, 95);
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleWheel);
      if (wheelSnapTimerRef.current !== null) {
        window.clearTimeout(wheelSnapTimerRef.current);
        wheelSnapTimerRef.current = null;
      }
    };
  }, [applyVisualPosition, disabled, emitIndexIfChanged, itemHeight, maxIndex, startPhysicsLoop, stopAnim]);

  // Clean up all timers & rAF on unmount
  React.useEffect(() => {
    return () => {
      stopAnim();
      if (wheelSnapTimerRef.current !== null) {
        window.clearTimeout(wheelSnapTimerRef.current);
      }
    };
  }, [stopAnim]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;
    event.currentTarget.focus();
    event.currentTarget.setPointerCapture?.(event.pointerId);

    stopAnim();
    if (wheelSnapTimerRef.current !== null) {
      window.clearTimeout(wheelSnapTimerRef.current);
      wheelSnapTimerRef.current = null;
    }

    draggingRef.current = true;
    setIsDragging(true);
    dragStartYRef.current = event.clientY;
    dragStartPosRef.current = posRef.current;
    movedPxRef.current = 0;
    targetRef.current = null;
    velRef.current = 0;
    samplesRef.current = [{ y: event.clientY, t: performance.now() }];
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dy = event.clientY - dragStartYRef.current;
    movedPxRef.current = Math.max(movedPxRef.current, Math.abs(dy));

    const now = performance.now();
    samplesRef.current.push({ y: event.clientY, t: now });
    // Keep only recent ~90ms samples for crisp flick velocity
    while (samplesRef.current.length > 2 && now - samplesRef.current[0].t > 90) {
      samplesRef.current.shift();
    }

    const rawPos = dragStartPosRef.current - dy / itemHeight;
    let visualPos = rawPos;
    if (rawPos < 0) {
      visualPos = rubberBand(rawPos * itemHeight) / itemHeight;
    } else if (rawPos > maxIndex) {
      visualPos = maxIndex + rubberBand((rawPos - maxIndex) * itemHeight) / itemHeight;
    }

    posRef.current = visualPos;
    applyVisualPosition(visualPos);
    emitIndexIfChanged(visualPos);
  };

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    draggingRef.current = false;
    setIsDragging(false);

    // Tap / click-to-select when pointer barely moved
    if (movedPxRef.current < 5 && wheelRef.current) {
      const rect = wheelRef.current.getBoundingClientRect();
      const relY = event.clientY - rect.top - rect.height / 2;
      const deltaSlots = Math.round(relY / itemHeight);
      if (deltaSlots !== 0) {
        const clickedIndex = clamp(Math.round(posRef.current) + deltaSlots, 0, maxIndex);
        targetRef.current = clickedIndex;
        velRef.current = 0;
        startPhysicsLoop();
        return;
      }
    }

    const samples = samplesRef.current;
    let velocityIndicesPerSec = 0;
    if (samples.length >= 2) {
      const first = samples[0];
      const last = samples[samples.length - 1];
      const dtSec = Math.max(0.008, (last.t - first.t) / 1000);
      const dyPx = last.y - first.y;
      velocityIndicesPerSec = clamp(-(dyPx / itemHeight) / dtSec, -48, 48);
    }

    if (posRef.current < 0 || posRef.current > maxIndex) {
      targetRef.current = clamp(Math.round(posRef.current), 0, maxIndex);
      velRef.current = velocityIndicesPerSec * 0.25;
    } else if (Math.abs(velocityIndicesPerSec) > 1.8 && !reduced) {
      targetRef.current = null;
      velRef.current = velocityIndicesPerSec;
    } else {
      targetRef.current = clamp(Math.round(posRef.current), 0, maxIndex);
      velRef.current = velocityIndicesPerSec * 0.3;
    }

    startPhysicsLoop();
  };

  const stepTo = (nextIdx: number) => {
    const clamped = clamp(nextIdx, 0, maxIndex);
    targetRef.current = clamped;
    velRef.current = 0;
    if (reduced) {
      posRef.current = clamped;
      applyVisualPosition(clamped);
      emitIndexIfChanged(clamped);
    } else {
      startPhysicsLoop();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const base = targetRef.current ?? Math.round(posRef.current);
    if (event.key === "ArrowDown") {
      event.preventDefault();
      stepTo(base + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      stepTo(base - 1);
    } else if (event.key === "PageDown") {
      event.preventDefault();
      stepTo(base + 5);
    } else if (event.key === "PageUp") {
      event.preventDefault();
      stepTo(base - 5);
    } else if (event.key === "Home") {
      event.preventDefault();
      stepTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      stepTo(maxIndex);
    }
  };

  const alignClass =
    column.align === "left"
      ? "justify-start pl-3"
      : column.align === "right"
        ? "justify-end pr-3"
        : "justify-center";

  const activeOptionId = `${idPrefix}-${column.id}-opt-${selectedIndex}`;

  return (
    <div
      className={[
        "flex min-w-0 flex-1 flex-col items-stretch",
        column.widthClass ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div
        ref={wheelRef}
        role="listbox"
        tabIndex={disabled ? -1 : 0}
        aria-label={column.label}
        aria-activedescendant={activeOptionId}
        aria-disabled={disabled || undefined}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onLostPointerCapture={finishDrag}
        onKeyDown={handleKeyDown}
        style={{
          height: `${wheelHeight}px`,
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 22%, black 78%, transparent 100%)",
        }}
        className={[
          "relative w-full touch-none select-none overflow-hidden rounded-lg outline-none transition-shadow",
          "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
          isDragging ? "cursor-grabbing" : "cursor-grab",
        ].join(" ")}
      >
        <div ref={trackRef} className="will-change-transform">
          {column.options.map((opt, idx) => {
            const isSelected = idx === selectedIndex;
            return (
              <div
                key={opt.value}
                id={`${idPrefix}-${column.id}-opt-${idx}`}
                ref={(node) => {
                  itemRefs.current[idx] = node;
                }}
                role="option"
                aria-selected={isSelected}
                aria-label={opt.ariaLabel ?? opt.label}
                style={{ height: `${itemHeight}px` }}
                className={[
                  "flex w-full items-center whitespace-nowrap px-2 font-mono text-[14px] tabular-nums transition-colors duration-150 will-change-transform",
                  alignClass,
                  isSelected
                    ? "font-medium text-foreground"
                    : "font-normal text-muted-foreground",
                ].join(" ")}
              >
                <span className="truncate">{opt.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function InertialDateReel({
  columns = DEFAULT_DATE_REEL_COLUMNS,
  value: controlledValue,
  defaultValue,
  onValueChange,
  itemHeight = 36,
  visibleCount = 5,
  showHeaders = true,
  ariaLabel = "Inertial date and time reel",
  disabled = false,
  formatSummary,
  className = "",
}: InertialDateReelProps) {
  const reduced = Boolean(useReducedMotion());
  const idPrefix = React.useId();
  const safeVisibleCount = Math.max(3, visibleCount % 2 === 0 ? visibleCount + 1 : visibleCount);

  const [uncontrolled, setUncontrolled] = React.useState<ReelValue>(() =>
    normalizeValue(columns, defaultValue)
  );
  const isControlled = controlledValue !== undefined;

  const current = React.useMemo(
    () => normalizeValue(columns, isControlled ? controlledValue : uncontrolled),
    [columns, controlledValue, isControlled, uncontrolled]
  );

  const handleSelect = React.useCallback(
    (columnId: string, nextColValue: string) => {
      if (current[columnId] === nextColValue) return;
      const next: ReelValue = { ...current, [columnId]: nextColValue };
      if (!isControlled) {
        setUncontrolled(next);
      }
      onValueChange?.(next, columnId);
    },
    [current, isControlled, onValueChange]
  );

  const summaryText = formatSummary ? formatSummary(current) : null;

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={[
        "w-full max-w-[360px] min-w-0 rounded-2xl bg-muted/45 p-2 ring-1 ring-inset ring-foreground/[0.07]",
        "shadow-[0_1px_2px_rgba(0,0,0,0.04)]",
        disabled ? "pointer-events-none opacity-50" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Column headers */}
      {showHeaders && (
        <div className="mb-1.5 flex items-center divide-x divide-border/50 px-1 pt-0.5">
          {columns.map((col) => (
            <div
              key={col.id}
              className={[
                "min-w-0 flex-1 truncate text-center font-mono text-[10.5px] font-medium tracking-[0.08em] uppercase tabular-nums text-muted-foreground",
                col.widthClass ?? "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {col.label}
            </div>
          ))}
        </div>
      )}

      {/* Optical drum chamber */}
      <div className="relative overflow-hidden rounded-xl bg-card ring-1 ring-inset ring-foreground/[0.07]">
        {/* Recessed central optical reading window */}
        <div
          aria-hidden="true"
          style={{ height: `${itemHeight}px` }}
          className="pointer-events-none absolute inset-x-1.5 top-1/2 z-0 -translate-y-1/2 rounded-lg bg-muted/75 ring-1 ring-inset ring-border/75"
        >
          {/* Left & right vernier index pins */}
          <span className="absolute top-1/2 left-1 h-2.5 w-[2px] -translate-y-1/2 rounded-full bg-foreground/45" />
          <span className="absolute top-1/2 right-1 h-2.5 w-[2px] -translate-y-1/2 rounded-full bg-foreground/45" />
        </div>

        {/* Interactive columns */}
        <div className="relative z-10 flex items-center divide-x divide-border/45 px-1.5">
          {columns.map((col) => (
            <ReelColumnWheel
              key={col.id}
              column={col}
              selectedValue={current[col.id] ?? ""}
              itemHeight={itemHeight}
              visibleCount={safeVisibleCount}
              disabled={disabled}
              reduced={reduced}
              idPrefix={idPrefix}
              onSelect={handleSelect}
            />
          ))}
        </div>
      </div>

      {/* Optional live telemetry footer */}
      {summaryText !== null && (
        <div
          aria-live="polite"
          className="mt-2 flex items-center justify-between gap-2 px-2 pb-0.5 font-mono text-[11.5px] tabular-nums text-muted-foreground"
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <span className="size-1.5 shrink-0 rounded-full bg-emerald-500/80" />
            <span className="truncate text-foreground">{summaryText}</span>
          </span>
        </div>
      )}
    </div>
  );
}

export default InertialDateReel;
