"use client";

import * as React from "react";
import {
  AnimatePresence,
  animate,
  motion,
  motionValue,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";

export type LiveCursorTone = "sky" | "amber" | "emerald" | "rose";
type CursorTone = LiveCursorTone | "neutral";

export interface StageNode {
  id: string;
  /** Left / top / size in percent of the stage */
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface StageWaypoint {
  /** Position in percent of the stage */
  x: number;
  y: number;
  /** Travel time in ms to reach this waypoint (default 2200) */
  travel?: number;
  /** Time in ms to linger on this waypoint (default 1800) */
  dwell?: number;
  /** Node id highlighted while lingering here */
  focus?: string | null;
  /** Curve strength of the incoming path, signed (default alternates ±0.24) */
  bow?: number;
}

export interface StageAgent {
  id: string;
  name: string;
  tone: LiveCursorTone;
  /** Closed loop of waypoints the cursor travels along */
  path: StageWaypoint[];
  /** Extra offset in ms into the loop, used to desynchronize agents */
  offset?: number;
}

export interface LiveCursorsStageProps {
  nodes: StageNode[];
  /** Memoize this array: the path timeline is derived from it */
  agents: StageAgent[];
  /** Renders the body of a mini card */
  renderNode: (node: StageNode) => React.ReactNode;
  /** Name tag of the real pointer (default "You") */
  youName?: string;
  /** Playback speed multiplier (default 1) */
  speed?: number;
  /** Freezes every agent cursor in place */
  paused?: boolean;
  ariaLabel?: string;
  className?: string;
}

const DEFAULT_TRAVEL = 2200;
const DEFAULT_DWELL = 1800;
/** Pause between waypoints when the user prefers reduced motion */
const REDUCED_STEP_MS = 3200;
/** Past these percentages from the left / top edge the name pill flips to the other side */
const FLIP_X_AT = 70;
const FLIP_Y_AT = 72;

const TONE: Record<CursorTone, { cursor: string; dot: string; pill: string; ring: string; wash: string; handle: string }> = {
  neutral: {
    cursor: "fill-foreground",
    dot: "bg-foreground",
    pill: "text-foreground ring-foreground/25",
    ring: "ring-foreground/40",
    wash: "bg-foreground/[0.04]",
    handle: "bg-foreground",
  },
  sky: {
    cursor: "fill-sky-500",
    dot: "bg-sky-500",
    pill: "text-sky-700 ring-sky-500/50 dark:text-sky-400",
    ring: "ring-sky-500/70",
    wash: "bg-sky-500/[0.05]",
    handle: "bg-sky-500",
  },
  amber: {
    cursor: "fill-amber-500",
    dot: "bg-amber-500",
    pill: "text-amber-700 ring-amber-500/55 dark:text-amber-400",
    ring: "ring-amber-500/70",
    wash: "bg-amber-500/[0.06]",
    handle: "bg-amber-500",
  },
  emerald: {
    cursor: "fill-emerald-500",
    dot: "bg-emerald-500",
    pill: "text-emerald-700 ring-emerald-500/50 dark:text-emerald-400",
    ring: "ring-emerald-500/70",
    wash: "bg-emerald-500/[0.05]",
    handle: "bg-emerald-500",
  },
  rose: {
    cursor: "fill-rose-500",
    dot: "bg-rose-500",
    pill: "text-rose-700 ring-rose-500/50 dark:text-rose-400",
    ring: "ring-rose-500/70",
    wash: "bg-rose-500/[0.05]",
    handle: "bg-rose-500",
  },
};

/** Arrow spring: near-critically damped so the cursor glides without wobbling */
const GLIDE = { stiffness: 170, damping: 26 };
/** Pill spring: softer than the arrow, which makes the name tag trail behind */
const TRAIL = { stiffness: 110, damping: 22 };
/** Real pointer: stiff enough to feel direct while still smoothing jitter */
const POINTER = { stiffness: 560, damping: 42 };

interface Leg {
  fx: number;
  fy: number;
  c1x: number;
  c1y: number;
  c2x: number;
  c2y: number;
  tx: number;
  ty: number;
  travel: number;
  dwell: number;
  focus: string | null;
  start: number;
}

interface Timeline {
  legs: Leg[];
  total: number;
}

interface Sample {
  x: number;
  y: number;
  focus: string | null;
}

/** Turns a waypoint loop into timed cubic-Bezier legs that bow alternately left and right. */
function buildTimeline(path: StageWaypoint[]): Timeline {
  const first = path[0] ?? { x: 50, y: 50 };
  if (path.length < 2) {
    return {
      total: 1,
      legs: [
        {
          fx: first.x,
          fy: first.y,
          c1x: first.x,
          c1y: first.y,
          c2x: first.x,
          c2y: first.y,
          tx: first.x,
          ty: first.y,
          travel: 0,
          dwell: 1,
          focus: first.focus ?? null,
          start: 0,
        },
      ],
    };
  }

  const legs: Leg[] = [];
  let start = 0;
  for (let index = 0; index < path.length; index += 1) {
    const from = path[(index - 1 + path.length) % path.length];
    const to = path[index];
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dist = Math.hypot(dx, dy);
    const travel = dist < 0.001 ? 0 : to.travel ?? DEFAULT_TRAVEL;
    const dwell = to.dwell ?? DEFAULT_DWELL;
    const bow = (to.bow ?? (index % 2 === 0 ? 0.24 : -0.24)) * dist;
    const nx = dist > 0 ? -dy / dist : 0;
    const ny = dist > 0 ? dx / dist : 0;
    legs.push({
      fx: from.x,
      fy: from.y,
      tx: to.x,
      ty: to.y,
      c1x: from.x + dx / 3 + nx * bow,
      c1y: from.y + dy / 3 + ny * bow,
      c2x: from.x + (2 * dx) / 3 + nx * bow,
      c2y: from.y + (2 * dy) / 3 + ny * bow,
      travel,
      dwell,
      focus: to.focus ?? null,
      start,
    });
    start += travel + dwell;
  }
  return { legs, total: Math.max(start, 1) };
}

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function sample(timeline: Timeline, time: number): Sample {
  const t = ((time % timeline.total) + timeline.total) % timeline.total;
  const leg =
    timeline.legs.find((item) => t < item.start + item.travel + item.dwell) ??
    timeline.legs[timeline.legs.length - 1];
  const local = t - leg.start;
  if (local >= leg.travel) return { x: leg.tx, y: leg.ty, focus: leg.focus };
  const p = leg.travel > 0 ? easeInOut(local / leg.travel) : 1;
  const q = 1 - p;
  return {
    x: q * q * q * leg.fx + 3 * q * q * p * leg.c1x + 3 * q * p * p * leg.c2x + p * p * p * leg.tx,
    y: q * q * q * leg.fy + 3 * q * q * p * leg.c1y + 3 * q * p * p * leg.c2y + p * p * p * leg.ty,
    focus: null,
  };
}

function CursorArrow({ tone }: { tone: CursorTone }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="absolute -left-[4px] -top-[2px] size-[18px] overflow-visible"
    >
      <path
        d="M5 2.5 L5 18.6 L9.4 14.6 L12.2 20.7 L15 19.4 L12.3 13.5 L18.4 13.5 Z"
        className={TONE[tone].cursor}
        stroke="var(--background)"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface CursorProps {
  name: string;
  tone: CursorTone;
  /** Stacking order above the mini cards */
  layer: string;
  x: MotionValue<number>;
  y: MotionValue<number>;
  /** Softer springs so the name pill trails the arrow */
  pillX: MotionValue<number>;
  pillY: MotionValue<number>;
  opacity?: MotionValue<number>;
  flipX: boolean;
  flipY: boolean;
}

function Cursor({ name, tone, layer, x, y, pillX, pillY, opacity, flipX, flipY }: CursorProps) {
  return (
    <motion.div
      aria-hidden="true"
      style={{ opacity }}
      className={`pointer-events-none absolute inset-0 ${layer}`}
    >
      <motion.div style={{ x, y }} className="absolute left-0 top-0 will-change-transform">
        <CursorArrow tone={tone} />
      </motion.div>
      <motion.div style={{ x: pillX, y: pillY }} className="absolute left-0 top-0 will-change-transform">
        <span
          className={[
            "absolute flex items-center gap-1.5 whitespace-nowrap rounded-full bg-card/95 py-0.5 pl-1.5 pr-2 text-[11px] font-medium leading-4 ring-1 shadow-[0_2px_8px_rgba(0,0,0,0.08)]",
            flipX ? "right-3.5" : "left-3.5",
            flipY ? "bottom-3.5" : "top-3.5",
            TONE[tone].pill,
          ].join(" ")}
        >
          <span aria-hidden="true" className={`size-1.5 rounded-full ${TONE[tone].dot}`} />
          {name}
        </span>
      </motion.div>
    </motion.div>
  );
}

interface AgentCursorProps {
  agent: StageAgent;
  timeline: Timeline;
  clock: MotionValue<number>;
  size: { width: number; height: number };
  reduced: boolean;
  flipX: boolean;
  flipY: boolean;
}

/**
 * Pure motion-value pipeline. Nothing here may set React state: every
 * `useTransform` value is also written synchronously during render.
 */
function AgentCursor({ agent, timeline, clock, size, reduced, flipX, flipY }: AgentCursorProps) {
  const rawX = useTransform(clock, (time) => (sample(timeline, time).x / 100) * size.width);
  const rawY = useTransform(clock, (time) => (sample(timeline, time).y / 100) * size.height);
  const glideX = useSpring(rawX, GLIDE);
  const glideY = useSpring(rawY, GLIDE);
  const trailX = useSpring(rawX, TRAIL);
  const trailY = useSpring(rawY, TRAIL);
  // Reduced motion bypasses the springs: cursors step between waypoints instead of gliding.
  return (
    <Cursor
      name={agent.name}
      tone={agent.tone}
      layer="z-20"
      x={reduced ? rawX : glideX}
      y={reduced ? rawY : glideY}
      pillX={reduced ? rawX : trailX}
      pillY={reduced ? rawY : trailY}
      flipX={flipX}
      flipY={flipY}
    />
  );
}

function Selection({ tone, index, reduced }: { tone: LiveCursorTone; index: number; reduced: boolean }) {
  return (
    <motion.span
      aria-hidden="true"
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98, transition: { duration: reduced ? 0 : 0.14, ease: [0.4, 0, 1, 1] } }}
      transition={reduced ? { duration: 0 } : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      style={{ inset: -4 - index * 4 }}
      className={`pointer-events-none absolute rounded-xl ring-1 ${TONE[tone].ring} ${TONE[tone].wash}`}
    >
      {["left", "right"].flatMap((horizontal) =>
        ["top", "bottom"].map((vertical) => (
          <span
            key={`${horizontal}-${vertical}`}
            className={`absolute size-1.5 rounded-[3px] border border-background ${TONE[tone].handle} ${
              horizontal === "left" ? "-left-[3px]" : "-right-[3px]"
            } ${vertical === "top" ? "-top-[3px]" : "-bottom-[3px]"}`}
          />
        )),
      )}
    </motion.span>
  );
}

interface AgentView {
  /** Node id the agent is currently inspecting */
  node: string | null;
  flipX: boolean;
  flipY: boolean;
}

export function LiveCursorsStage({
  nodes,
  agents,
  renderNode,
  youName = "You",
  speed = 1,
  paused = false,
  ariaLabel = "Live collaboration stage",
  className = "",
}: LiveCursorsStageProps) {
  const reduced = Boolean(useReducedMotion());
  const rootRef = React.useRef<HTMLDivElement>(null);
  const [size, setSize] = React.useState({ width: 0, height: 0 });
  const [inView, setInView] = React.useState(true);
  const [views, setViews] = React.useState<Record<string, AgentView>>({});
  const viewsRef = React.useRef<Record<string, AgentView>>({});

  const timelines = React.useMemo(() => agents.map((agent) => buildTimeline(agent.path)), [agents]);
  const timelineById = React.useMemo(() => {
    const map = new Map<string, Timeline>();
    agents.forEach((agent, index) => map.set(agent.id, timelines[index]));
    return map;
  }, [agents, timelines]);

  // Clocks live in a ref keyed by agent id so a new `agents` array identity never resets the loop.
  const clocksRef = React.useRef(new Map<string, MotionValue<number>>());
  const clocks = agents.map((agent, index) => {
    let clock = clocksRef.current.get(agent.id);
    if (!clock) {
      clock = motionValue((timelines[index].legs[0]?.travel ?? 0) + (agent.offset ?? 0));
      clocksRef.current.set(agent.id, clock);
    }
    return clock;
  });

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const pointerOpacity = useMotionValue(0);
  const pointerGlideX = useSpring(pointerX, POINTER);
  const pointerGlideY = useSpring(pointerY, POINTER);
  const pointerTrailX = useSpring(pointerX, TRAIL);
  const pointerTrailY = useSpring(pointerY, TRAIL);

  // The pointer motion values only change inside DOM event handlers, so this never fires during render.
  const [pointerFlipX, setPointerFlipX] = React.useState(false);
  const [pointerFlipY, setPointerFlipY] = React.useState(false);
  useMotionValueEvent(pointerX, "change", (value) => setPointerFlipX(value > (size.width * FLIP_X_AT) / 100));
  useMotionValueEvent(pointerY, "change", (value) => setPointerFlipY(value > (size.height * FLIP_Y_AT) / 100));

  const commitView = React.useCallback((agentId: string, next: AgentView) => {
    const current = viewsRef.current[agentId];
    if (
      current &&
      current.node === next.node &&
      current.flipX === next.flipX &&
      current.flipY === next.flipY
    ) {
      return;
    }
    viewsRef.current = { ...viewsRef.current, [agentId]: next };
    setViews(viewsRef.current);
  }, []);

  const syncAgent = React.useCallback(
    (agentId: string, timeline: Timeline | undefined, clock: MotionValue<number> | undefined) => {
      if (!timeline || !clock) return;
      const point = sample(timeline, clock.get());
      commitView(agentId, {
        node: point.focus,
        flipX: point.x > FLIP_X_AT,
        flipY: point.y > FLIP_Y_AT,
      });
    },
    [commitView],
  );

  // Publish the resting waypoint before the first frame, so a paused or reduced-motion stage still shows a selection.
  React.useEffect(() => {
    for (const [agentId, timeline] of timelineById) {
      syncAgent(agentId, timeline, clocksRef.current.get(agentId));
    }
  }, [timelineById, syncAgent]);

  React.useLayoutEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const measure = () => {
      const rect = node.getBoundingClientRect();
      setSize((prev) =>
        prev.width === rect.width && prev.height === rect.height ? prev : { width: rect.width, height: rect.height },
      );
    };
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Sleep as soon as the stage leaves the viewport.
  React.useEffect(() => {
    const node = rootRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "80px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // One requestAnimationFrame loop advances every agent clock and derives selection + pill state.
  // It runs outside React's render phase, which is the only safe place to set state from motion values.
  React.useEffect(() => {
    if (reduced || paused || !inView) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(now - last, 80);
      last = now;
      for (const [agentId, timeline] of timelineById) {
        const clock = clocksRef.current.get(agentId);
        if (!clock) continue;
        clock.set((clock.get() + delta * speed) % timeline.total);
        syncAgent(agentId, timeline, clock);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduced, paused, inView, speed, timelineById, syncAgent]);

  // Reduced motion keeps the clear state change (the selection moves on) without the continuous glide.
  React.useEffect(() => {
    if (!reduced || paused || !inView) return;
    let timer = 0;
    const step = () => {
      for (const [agentId, timeline] of timelineById) {
        const clock = clocksRef.current.get(agentId);
        if (!clock) continue;
        const current = clock.get() % timeline.total;
        const next = timeline.legs.find((leg) => leg.start + leg.travel > current) ?? timeline.legs[0];
        if (!next) continue;
        clock.set(next.start + next.travel);
        syncAgent(agentId, timeline, clock);
      }
      timer = window.setTimeout(step, REDUCED_STEP_MS);
    };
    timer = window.setTimeout(step, REDUCED_STEP_MS);
    return () => window.clearTimeout(timer);
  }, [reduced, paused, inView, timelineById, syncAgent]);

  const ownersByNode = React.useMemo(() => {
    const map: Record<string, number[]> = {};
    agents.forEach((agent, index) => {
      const nodeId = views[agent.id]?.node;
      if (nodeId) (map[nodeId] ??= []).push(index);
    });
    return map;
  }, [agents, views]);

  const placePointer = (clientX: number, clientY: number) => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    pointerX.set(Math.min(Math.max(clientX - rect.left, 0), rect.width));
    pointerY.set(Math.min(Math.max(clientY - rect.top, 0), rect.height));
  };

  const showPointer = (visible: boolean) => {
    animate(pointerOpacity, visible ? 1 : 0, { duration: reduced ? 0 : visible ? 0.18 : 0.28 });
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 48 : 16;
    let handled = true;
    if (event.key === "ArrowLeft") pointerX.set(Math.max(0, pointerX.get() - step));
    else if (event.key === "ArrowRight") pointerX.set(Math.min(size.width, pointerX.get() + step));
    else if (event.key === "ArrowUp") pointerY.set(Math.max(0, pointerY.get() - step));
    else if (event.key === "ArrowDown") pointerY.set(Math.min(size.height, pointerY.get() + step));
    else if (event.key === "Escape") showPointer(false);
    else handled = false;
    if (handled) event.preventDefault();
  };

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      role="group"
      aria-label={ariaLabel}
      onPointerEnter={(event) => {
        placePointer(event.clientX, event.clientY);
        showPointer(true);
      }}
      onPointerMove={(event) => placePointer(event.clientX, event.clientY)}
      onPointerDown={(event) => {
        placePointer(event.clientX, event.clientY);
        showPointer(true);
      }}
      onPointerLeave={() => showPointer(false)}
      onPointerUp={(event) => {
        if (event.pointerType !== "mouse") showPointer(false);
      }}
      onPointerCancel={() => showPointer(false)}
      onFocus={(event) => {
        let keyboard = false;
        try {
          keyboard = event.currentTarget.matches(":focus-visible");
        } catch {
          keyboard = false;
        }
        if (!keyboard) return;
        pointerX.set(size.width / 2);
        pointerY.set(size.height / 2);
        showPointer(true);
      }}
      onBlur={() => showPointer(false)}
      onKeyDown={handleKeyDown}
      className={[
        "relative aspect-[2/1] w-full cursor-default touch-pan-y select-none overflow-hidden rounded-2xl border border-border bg-muted/60 bg-[image:radial-gradient(circle,var(--border)_1px,transparent_1.2px)] bg-[size:18px_18px] bg-center text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {nodes.map((node) => {
        const owners = ownersByNode[node.id] ?? [];
        return (
          <div
            key={node.id}
            className="absolute"
            style={{ left: `${node.x}%`, top: `${node.y}%`, width: `${node.width}%`, height: `${node.height}%` }}
          >
            <div className="h-full w-full overflow-hidden rounded-xl border border-border/80 bg-card text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
              {renderNode(node)}
            </div>
            <AnimatePresence>
              {owners.map((agentIndex, order) => {
                const agent = agents[agentIndex];
                if (!agent) return null;
                return <Selection key={agent.id} tone={agent.tone} index={order} reduced={reduced} />;
              })}
            </AnimatePresence>
          </div>
        );
      })}

      {/* Agent cursors mount once the stage is measured, so springs start at the first waypoint */}
      {size.width > 0 &&
        agents.map((agent, index) => (
          <AgentCursor
            key={agent.id}
            agent={agent}
            timeline={timelines[index]}
            clock={clocks[index]}
            size={size}
            reduced={reduced}
            flipX={Boolean(views[agent.id]?.flipX)}
            flipY={Boolean(views[agent.id]?.flipY)}
          />
        ))}

      <Cursor
        name={youName}
        tone="neutral"
        layer="z-30"
        x={reduced ? pointerX : pointerGlideX}
        y={reduced ? pointerY : pointerGlideY}
        pillX={reduced ? pointerX : pointerTrailX}
        pillY={reduced ? pointerY : pointerTrailY}
        opacity={pointerOpacity}
        flipX={pointerFlipX}
        flipY={pointerFlipY}
      />
    </div>
  );
}
