"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";

export interface SailingTocItem {
  id: string;
  label: React.ReactNode;
  level?: 1 | 2 | 3;
}

export interface SailingTocProps {
  items: SailingTocItem[];
  /** Controlled active heading id */
  activeId?: string;
  /** Initial active heading when uncontrolled */
  defaultActiveId?: string;
  onActiveChange?: (id: string, index: number) => void;
  /**
   * Scroll container to follow. Headings inside it must carry `data-toc-id` matching an item id.
   * Without it the component is click-driven only.
   */
  scrollRef?: React.RefObject<HTMLElement | null>;
  /** Distance from the container top at which a heading becomes active (px) */
  offset?: number;
  ariaLabel?: string;
  className?: string;
}

interface RowGeometry {
  level: number;
  y: number;
  half: number;
}

interface RailGeometry {
  d: string;
  total: number;
  /** Cumulative path length at each item centre */
  stops: number[];
  height: number;
}

/** X position of the rail for each nesting level (px) */
const RAIL_X = [6, 15, 24];
const RAIL_WIDTH = 28;
const RAIL_TOP = 4;
const CORNER_SAMPLES = 6;

const RAIL_SPRING = { type: "spring" as const, stiffness: 380, damping: 36, restDelta: 0.01, restSpeed: 1 };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Appends a rounded quarter turn from direction `u` to direction `v` around corner point `p`. */
function appendCorner(points: number[], length: number, px: number, py: number, ux: number, uy: number, vx: number, vy: number, r: number) {
  const cx = px - ux * r + vx * r;
  const cy = py - uy * r + vy * r;
  const a0 = Math.atan2(-vy, -vx);
  const a1 = Math.atan2(uy, ux);
  const cross = ux * vy - uy * vx;
  let delta = a1 - a0;
  while (delta <= -Math.PI) delta += Math.PI * 2;
  while (delta > Math.PI) delta -= Math.PI * 2;
  if (cross > 0 && delta < 0) delta += Math.PI * 2;
  if (cross < 0 && delta > 0) delta -= Math.PI * 2;
  const n = points.length;
  let lastX = points[n - 2];
  let lastY = points[n - 1];
  for (let i = 1; i <= CORNER_SAMPLES; i += 1) {
    const angle = a0 + (delta * i) / CORNER_SAMPLES;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    length += Math.hypot(x - lastX, y - lastY);
    points.push(x, y);
    lastX = x;
    lastY = y;
  }
  return length;
}

/** Builds one continuous stepped polyline plus the path length at every item centre. */
function buildRail(rows: RowGeometry[], height: number): RailGeometry {
  const points: number[] = [];
  let length = 0;
  const push = (x: number, y: number) => {
    const n = points.length;
    if (n) length += Math.hypot(x - points[n - 2], y - points[n - 1]);
    points.push(x, y);
  };

  const bottom = Math.max(height - RAIL_TOP, RAIL_TOP + 8);
  let x = RAIL_X[rows[0]?.level ?? 0];
  push(x, RAIL_TOP);

  const stops: number[] = [];
  rows.forEach((row, index) => {
    push(x, clamp(row.y, RAIL_TOP, bottom));
    stops.push(length);
    const next = rows[index + 1];
    if (!next) return;
    const nextX = RAIL_X[next.level];
    if (nextX === x) return;

    const outA = Math.min(9, Math.max(3, row.half - 4));
    const outB = Math.min(9, Math.max(3, next.half - 4));
    const hy = clamp((row.y + outA + (next.y - outB)) / 2, row.y + 3, next.y - 3);
    const r = Math.max(0.5, Math.min(4, Math.abs(nextX - x) / 2, hy - (row.y + 2), next.y - 2 - hy));
    const dir = nextX > x ? 1 : -1;
    push(x, hy - r);
    length = appendCorner(points, length, x, hy, 0, 1, dir, 0, r);
    push(nextX - dir * r, hy);
    length = appendCorner(points, length, nextX, hy, dir, 0, 0, 1, r);
    x = nextX;
  });

  push(x, bottom);

  let d = "";
  for (let i = 0; i < points.length; i += 2) {
    d += `${i === 0 ? "M" : "L"}${Math.round(points[i] * 100) / 100} ${Math.round(points[i + 1] * 100) / 100}`;
  }
  return { d, total: length, stops, height };
}

export function SailingToc({
  items,
  activeId,
  defaultActiveId,
  onActiveChange,
  scrollRef,
  offset = 16,
  ariaLabel = "目录",
  className = "",
}: SailingTocProps) {
  const reduced = Boolean(useReducedMotion());
  const rootRef = React.useRef<HTMLOListElement | null>(null);
  const itemRefs = React.useRef(new Map<number, HTMLButtonElement>());
  const [internal, setInternal] = React.useState(defaultActiveId ?? items[0]?.id ?? "");
  const [rail, setRail] = React.useState<RailGeometry | null>(null);
  const isControlled = activeId !== undefined;
  const current = isControlled ? activeId : internal;
  const activeIndex = Math.max(0, items.findIndex((item) => item.id === current));
  const tabStop = items[activeIndex] ? activeIndex : 0;

  const position = useMotionValue(0);
  const segment = useMotionValue(20);
  const totalLength = rail?.total ?? 0;
  const dashArray = useTransform(
    [segment],
    ([len]: number[]) => `${len} ${Math.max(totalLength - len, 0.001)}`,
  );
  const dashOffset = useTransform([segment, position], ([len, pos]: number[]) => len / 2 - pos);

  // --- geometry -------------------------------------------------------------
  const geometry = React.useRef("");
  const jumpNext = React.useRef(true);
  const measure = React.useCallback(
    (snap: boolean) => {
      const root = rootRef.current;
      if (!root) return;
      const rows: RowGeometry[] = [];
      items.forEach((item, index) => {
        const node = itemRefs.current.get(index);
        if (!node) return;
        rows.push({
          level: clamp((item.level ?? 1) - 1, 0, 2),
          y: node.offsetTop + node.offsetHeight / 2,
          half: node.offsetHeight / 2,
        });
      });
      const next = buildRail(rows, root.scrollHeight);
      const key = JSON.stringify(next);
      if (key === geometry.current) return;
      geometry.current = key;
      if (snap) jumpNext.current = true;
      setRail(next);
    },
    [items],
  );

  React.useLayoutEffect(() => {
    measure(false);
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => measure(true));
    observer.observe(root);
    itemRefs.current.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [measure, items]);

  // --- glide the active stroke along the rail --------------------------------
  const animatedOnce = React.useRef(false);
  React.useLayoutEffect(() => {
    if (!rail || !items.length) return;
    const stop = rail.stops[activeIndex] ?? 0;
    const before = rail.stops[activeIndex - 1] ?? stop - 28;
    const after = rail.stops[activeIndex + 1] ?? stop + 28;
    const seg = clamp((after - before) / 2, 10, 20);
    const target = clamp(stop, seg / 2, rail.total - seg / 2);
    if (!animatedOnce.current || reduced || jumpNext.current) {
      jumpNext.current = false;
      position.jump(target);
      segment.jump(seg);
      animatedOnce.current = true;
    } else {
      animate(position, target, RAIL_SPRING);
      animate(segment, seg, RAIL_SPRING);
    }
  }, [rail, activeIndex, items.length, reduced, position, segment]);

  // --- scroll tracking -------------------------------------------------------
  const lockRef = React.useRef<string | null>(null);
  const lockTimer = React.useRef<number | null>(null);
  const reducedRef = React.useRef(reduced);
  reducedRef.current = reduced;

  const releaseLock = React.useCallback(() => {
    lockRef.current = null;
    if (lockTimer.current !== null) {
      window.clearTimeout(lockTimer.current);
      lockTimer.current = null;
    }
  }, []);

  React.useEffect(() => {
    if (!scrollRef) return;
    const root = scrollRef.current;
    if (!root) return;
    const known = new Set(items.map((item) => item.id));
    const headings = Array.from(root.querySelectorAll<HTMLElement>("[data-toc-id]")).filter(
      (node) => known.has(node.dataset.tocId ?? ""),
    );
    if (!headings.length) return;

    let frame = 0;
    const compute = () => {
      frame = 0;
      const rootTop = root.getBoundingClientRect().top;
      let index = 0;
      headings.forEach((node, i) => {
        if (node.getBoundingClientRect().top - rootTop <= offset + 1) index = i;
      });
      const atEnd = root.scrollTop + root.clientHeight >= root.scrollHeight - 2;
      if (atEnd) index = headings.length - 1;
      const id = headings[index]?.dataset.tocId ?? "";
      if (lockRef.current) {
        if (id !== lockRef.current) return;
        releaseLock();
      }
      if (id === current) return;
      if (!isControlled) setInternal(id);
      onActiveChange?.(id, items.findIndex((item) => item.id === id));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(compute);
    };
    const interrupt = () => releaseLock();

    root.addEventListener("scroll", schedule, { passive: true });
    root.addEventListener("wheel", interrupt, { passive: true });
    root.addEventListener("touchstart", interrupt, { passive: true });
    root.addEventListener("keydown", interrupt);
    schedule();
    return () => {
      root.removeEventListener("scroll", schedule);
      root.removeEventListener("wheel", interrupt);
      root.removeEventListener("touchstart", interrupt);
      root.removeEventListener("keydown", interrupt);
      if (frame) cancelAnimationFrame(frame);
      releaseLock();
    };
  }, [scrollRef, items, offset, current, isControlled, onActiveChange, releaseLock]);

  React.useEffect(() => releaseLock, [releaseLock]);

  const select = (index: number) => {
    const item = items[index];
    if (!item) return;
    if (!isControlled) setInternal(item.id);
    onActiveChange?.(item.id, index);

    const root = scrollRef?.current;
    const target = root?.querySelector<HTMLElement>(`[data-toc-id="${CSS.escape(item.id)}"]`);
    if (!root || !target) return;
    const top =
      target.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop - offset;
    lockRef.current = item.id;
    if (lockTimer.current !== null) window.clearTimeout(lockTimer.current);
    lockTimer.current = window.setTimeout(releaseLock, 1600);
    root.scrollTo({ top: Math.max(0, top), behavior: reducedRef.current ? "auto" : "smooth" });
  };

  const handleKeyDown = (event: React.KeyboardEvent, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowDown") nextIndex = Math.min(items.length - 1, index + 1);
    else if (event.key === "ArrowUp") nextIndex = Math.max(0, index - 1);
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = items.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    select(nextIndex);
    itemRefs.current.get(nextIndex)?.focus();
  };

  const startX = RAIL_X[clamp((items[0]?.level ?? 1) - 1, 0, 2)];
  const endX = rail ? RAIL_X[clamp((items[items.length - 1]?.level ?? 1) - 1, 0, 2)] : startX;
  const railHeight = rail?.height ?? 0;

  return (
    <nav aria-label={ariaLabel} className={["relative min-w-0", className].filter(Boolean).join(" ")}>
      {rail && (
        <svg
          aria-hidden="true"
          width={RAIL_WIDTH}
          height={railHeight}
          className="pointer-events-none absolute left-0 top-0 overflow-visible text-muted-foreground/70"
        >
          <circle cx={startX} cy={RAIL_TOP} r={1.6} fill="currentColor" stroke="none" />
          <circle cx={endX} cy={Math.max(railHeight - RAIL_TOP, RAIL_TOP + 8)} r={1.6} fill="currentColor" stroke="none" />
          <path
            d={rail.d}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.25}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="2 4"
            opacity={0.75}
          />
          <motion.path
            d={rail.d}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ strokeDasharray: dashArray, strokeDashoffset: dashOffset }}
            className="text-foreground"
          />
        </svg>
      )}
      <ol ref={rootRef} className="flex flex-col gap-1">
        {items.map((item, index) => {
          const active = item.id === current;
          return (
            <li key={item.id}>
              <button
                ref={(node) => {
                  if (node) itemRefs.current.set(index, node);
                  else itemRefs.current.delete(index);
                }}
                type="button"
                aria-current={active ? "location" : undefined}
                tabIndex={index === tabStop ? 0 : -1}
                onClick={() => select(index)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                style={{ paddingLeft: 40 + clamp((item.level ?? 1) - 1, 0, 2) * 10 }}
                className={[
                  "block w-full cursor-pointer truncate rounded-md py-1 pr-1.5 text-left text-[13px] leading-[1.45] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  item.level === 1 ? "font-medium" : "",
                  active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                {item.label}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default SailingToc;
