"use client";

import * as React from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type AnimationPlaybackControls,
} from "motion/react";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";

export type ReorderTone = "neutral" | "emerald" | "sky" | "amber" | "rose";

export interface ReorderItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: string;
  tone?: ReorderTone;
  disabled?: boolean;
}

export interface InertialReorderMessages {
  dragHandleLabel: (title: string, position: number, total: number) => string;
  moveUpLabel: (title: string) => string;
  moveDownLabel: (title: string) => string;
  grabbed: (title: string, position: number, total: number) => string;
  moved: (title: string, position: number, total: number) => string;
  dropped: (title: string, position: number, total: number) => string;
  cancelled: (title: string, position: number, total: number) => string;
}

export interface InertialReorderListProps {
  /** Controlled item list */
  items?: readonly ReorderItem[];
  /** Uncontrolled initial item list */
  defaultItems?: readonly ReorderItem[];
  /** Fires whenever items are reordered via pointer drag or keyboard */
  onReorder?: (items: ReorderItem[]) => void;
  /** Show monospace 01/02/03 execution index badges */
  showIndex?: boolean;
  /** Show explicit Move Up / Move Down buttons alongside Space-to-grab keyboard reordering */
  showMoveButtons?: boolean;
  /** Accessible label for the list */
  ariaLabel?: string;
  /** Localized screen-reader announcements & button labels */
  messages?: Partial<InertialReorderMessages>;
  className?: string;
}

const DEFAULT_MESSAGES: InertialReorderMessages = {
  dragHandleLabel: (title, pos, total) =>
    `Reorder ${title}, position ${pos} of ${total}. Press Space to grab, or drag.`,
  moveUpLabel: (title) => `Move ${title} up`,
  moveDownLabel: (title) => `Move ${title} down`,
  grabbed: (title, pos, total) =>
    `Grabbed ${title}, position ${pos} of ${total}. Use Arrow keys to move, Space to drop, Escape to cancel.`,
  moved: (title, pos, total) => `Moved ${title} to position ${pos} of ${total}`,
  dropped: (title, pos, total) => `Dropped ${title} at position ${pos} of ${total}`,
  cancelled: (title, pos, total) =>
    `Reordering cancelled, ${title} returned to position ${pos} of ${total}`,
};

const TONE_DOT: Record<ReorderTone, string> = {
  neutral: "bg-foreground/40",
  emerald: "bg-emerald-500",
  sky: "bg-sky-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
};

const SPRING_DISPLACE = { type: "spring" as const, stiffness: 440, damping: 34 };
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const MAX_TILT_DEG = 3.2; // Strictly <= 3.5deg per CueKit Constitution

function arrayMove<T>(list: readonly T[], from: number, to: number): T[] {
  const next = [...list];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

interface RowRect {
  top: number;
  height: number;
}

interface DragState {
  id: string;
  fromIndex: number;
  toIndex: number;
  rects: RowRect[];
  gap: number;
  settling: boolean;
}

type FocusTargetKind = "handle" | "up" | "down";

export function InertialReorderList({
  items: controlledItems,
  defaultItems = [],
  onReorder,
  showIndex = true,
  showMoveButtons = true,
  ariaLabel = "Reorderable list",
  messages: customMessages,
  className = "",
}: InertialReorderListProps) {
  const reduced = Boolean(useReducedMotion());
  const msg: InertialReorderMessages = React.useMemo(
    () => ({ ...DEFAULT_MESSAGES, ...customMessages }),
    [customMessages]
  );

  const isControlled = controlledItems !== undefined;
  const [uncontrolled, setUncontrolled] = React.useState<ReorderItem[]>(() => [
    ...defaultItems,
  ]);
  const items: readonly ReorderItem[] = isControlled ? controlledItems : uncontrolled;

  const [dragState, setDragState] = React.useState<DragState | null>(null);
  const [grabbedId, setGrabbedId] = React.useState<string | null>(null);
  const [announcement, setAnnouncement] = React.useState("");

  // Refs for DOM geometry & deterministic focus preservation after DOM reorder
  const rowRefs = React.useRef<Map<string, HTMLLIElement>>(new Map());
  const handleRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const upBtnRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const downBtnRefs = React.useRef<Map<string, HTMLButtonElement>>(new Map());
  const pendingFocusRef = React.useRef<{ id: string; kind: FocusTargetKind } | null>(null);
  const preGrabSnapshotRef = React.useRef<ReorderItem[] | null>(null);

  // Pointer drag tracking refs (zero React re-renders per pixel)
  const dragY = useMotionValue(0);
  const dragX = useMotionValue(0);
  const tiltRaw = useMotionValue(0);
  const tiltSpring = useSpring(tiltRaw, { stiffness: 320, damping: 24 });

  const settleControlsRef = React.useRef<AnimationPlaybackControls[]>([]);
  const pointerSessionRef = React.useRef<{
    pointerId: number;
    itemId: string;
    fromIndex: number;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    lastT: number;
    smoothVx: number;
    smoothVy: number;
    activated: boolean;
    rects: RowRect[];
    gap: number;
    toIndex: number;
    captureEl: HTMLElement | null;
  } | null>(null);

  const itemsRef = React.useRef(items);
  itemsRef.current = items;

  const stopSettleAnims = React.useCallback(() => {
    for (const ctrl of settleControlsRef.current) {
      ctrl.stop();
    }
    settleControlsRef.current = [];
  }, []);

  React.useEffect(() => {
    return () => {
      stopSettleAnims();
    };
  }, [stopSettleAnims]);

  // Deterministically preserve keyboard focus on the moved item after reorder
  React.useLayoutEffect(() => {
    const pending = pendingFocusRef.current;
    if (!pending) return;
    pendingFocusRef.current = null;

    const index = items.findIndex((it) => it.id === pending.id);
    if (index < 0) return;

    let targetEl: HTMLButtonElement | undefined;
    if (pending.kind === "up") {
      targetEl =
        index > 0
          ? upBtnRefs.current.get(pending.id)
          : downBtnRefs.current.get(pending.id) ?? handleRefs.current.get(pending.id);
    } else if (pending.kind === "down") {
      targetEl =
        index < items.length - 1
          ? downBtnRefs.current.get(pending.id)
          : upBtnRefs.current.get(pending.id) ?? handleRefs.current.get(pending.id);
    } else {
      targetEl = handleRefs.current.get(pending.id);
    }

    targetEl?.focus();
  }, [items]);

  const commitOrder = React.useCallback(
    (
      next: ReorderItem[],
      announcementText?: string,
      focusAfter?: { id: string; kind: FocusTargetKind }
    ) => {
      if (focusAfter) {
        pendingFocusRef.current = focusAfter;
      }
      if (!isControlled) {
        setUncontrolled(next);
      }
      onReorder?.(next);
      if (announcementText) {
        setAnnouncement(announcementText);
      }
    },
    [isControlled, onReorder]
  );

  const moveItemByKeyboardOrButton = React.useCallback(
    (fromIndex: number, toIndex: number, focusKind: FocusTargetKind) => {
      if (fromIndex === toIndex) return;
      if (toIndex < 0 || toIndex >= items.length) return;
      const movedItem = items[fromIndex];
      if (!movedItem || movedItem.disabled) return;

      const next = arrayMove(items, fromIndex, toIndex);
      commitOrder(
        next,
        msg.moved(movedItem.title, toIndex + 1, next.length),
        { id: movedItem.id, kind: focusKind }
      );
    },
    [commitOrder, items, msg]
  );

  // Measure live row rects at drag start
  const snapshotGeometry = (): { rects: RowRect[]; gap: number } | null => {
    const rects: RowRect[] = [];
    for (const item of itemsRef.current) {
      const node = rowRefs.current.get(item.id);
      if (!node) return null;
      const r = node.getBoundingClientRect();
      rects.push({ top: r.top, height: r.height });
    }
    const gap =
      rects.length >= 2
        ? Math.max(0, Math.round(rects[1].top - (rects[0].top + rects[0].height)))
        : 8;
    return { rects, gap };
  };

  const handleRowPointerDown = (
    event: React.PointerEvent<HTMLLIElement>,
    item: ReorderItem,
    index: number
  ) => {
    if (item.disabled || dragState?.settling) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;
    const target = event.target as HTMLElement | null;
    if (target?.closest("[data-reorder-move-btn='true']")) return;

    const geom = snapshotGeometry();
    if (!geom) return;

    // Exit keyboard grab mode if user initiates pointer interaction
    if (grabbedId !== null) {
      setGrabbedId(null);
      preGrabSnapshotRef.current = null;
    }

    stopSettleAnims();
    event.currentTarget.setPointerCapture?.(event.pointerId);

    pointerSessionRef.current = {
      pointerId: event.pointerId,
      itemId: item.id,
      fromIndex: index,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      lastT: performance.now(),
      smoothVx: 0,
      smoothVy: 0,
      activated: false,
      rects: geom.rects,
      gap: geom.gap,
      toIndex: index,
      captureEl: event.currentTarget,
    };
  };

  const handleRowPointerMove = (event: React.PointerEvent<HTMLLIElement>) => {
    const session = pointerSessionRef.current;
    if (!session || session.pointerId !== event.pointerId) return;

    const dx = event.clientX - session.startX;
    const dy = event.clientY - session.startY;

    if (!session.activated) {
      if (Math.hypot(dx, dy) < 4) return;
      session.activated = true;
      dragX.set(0);
      dragY.set(dy);
      tiltRaw.set(0);
      setDragState({
        id: session.itemId,
        fromIndex: session.fromIndex,
        toIndex: session.fromIndex,
        rects: session.rects,
        gap: session.gap,
        settling: false,
      });
    }

    const now = performance.now();
    const dt = Math.max(4, now - session.lastT);
    const vx = ((event.clientX - session.lastX) / dt) * 1000;
    const vy = ((event.clientY - session.lastY) / dt) * 1000;
    session.lastX = event.clientX;
    session.lastY = event.clientY;
    session.lastT = now;

    // Low-pass smooth velocity for tactile inertial micro-tilt (strictly <= 3.2deg)
    session.smoothVx = session.smoothVx * 0.65 + vx * 0.35;
    session.smoothVy = session.smoothVy * 0.65 + vy * 0.35;

    const rawTilt = reduced
      ? 0
      : clamp(
          session.smoothVx * 0.0032 + session.smoothVy * 0.0018,
          -MAX_TILT_DEG,
          MAX_TILT_DEG
        );

    dragY.set(dy);
    dragX.set(reduced ? 0 : clamp(dx * 0.14, -8, 8));
    tiltRaw.set(rawTilt);

    // Determine destination slot by comparing dragged midpoint against sibling midpoints
    const startRect = session.rects[session.fromIndex];
    const draggedCenter = startRect.top + startRect.height / 2 + dy;
    let nextTo = 0;
    for (let i = 0; i < session.rects.length; i++) {
      if (i === session.fromIndex) continue;
      const mid = session.rects[i].top + session.rects[i].height / 2;
      if (mid < draggedCenter) {
        nextTo++;
      }
    }

    if (nextTo !== session.toIndex) {
      session.toIndex = nextTo;
      setDragState((prev) => (prev ? { ...prev, toIndex: nextTo } : null));
    }
  };

  const finishPointerDrag = (event: React.PointerEvent<HTMLLIElement>) => {
    const session = pointerSessionRef.current;
    if (!session || session.pointerId !== event.pointerId) return;
    if (session.captureEl?.hasPointerCapture?.(event.pointerId)) {
      session.captureEl.releasePointerCapture(event.pointerId);
    }
    pointerSessionRef.current = null;

    if (!session.activated) return;

    const { fromIndex, toIndex, rects, gap } = session;
    let finalDeltaY = 0;
    if (fromIndex < toIndex) {
      for (let k = fromIndex + 1; k <= toIndex; k++) {
        finalDeltaY += rects[k].height + gap;
      }
    } else if (fromIndex > toIndex) {
      for (let k = toIndex; k < fromIndex; k++) {
        finalDeltaY -= rects[k].height + gap;
      }
    }

    const finalize = () => {
      stopSettleAnims();
      const currentList = itemsRef.current;
      const movedItem = currentList[fromIndex];
      dragX.set(0);
      dragY.set(0);
      tiltRaw.set(0);
      setDragState(null);

      if (fromIndex !== toIndex && movedItem) {
        const next = arrayMove(currentList, fromIndex, toIndex);
        commitOrder(next, msg.moved(movedItem.title, toIndex + 1, next.length));
      }
    };

    if (reduced) {
      finalize();
      return;
    }

    setDragState((prev) => (prev ? { ...prev, settling: true } : null));
    tiltRaw.set(0);

    const ctrlY = animate(dragY, finalDeltaY, {
      duration: 0.16,
      ease: EASE_OUT,
      onComplete: finalize,
    });
    const ctrlX = animate(dragX, 0, {
      duration: 0.16,
      ease: EASE_OUT,
    });
    settleControlsRef.current = [ctrlY, ctrlX];
  };

  const handleGripKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    item: ReorderItem,
    index: number
  ) => {
    if (item.disabled) return;
    const isGrabbed = grabbedId === item.id;

    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (isGrabbed) {
        setGrabbedId(null);
        preGrabSnapshotRef.current = null;
        setAnnouncement(msg.dropped(item.title, index + 1, items.length));
      } else {
        setGrabbedId(item.id);
        preGrabSnapshotRef.current = [...items];
        setAnnouncement(msg.grabbed(item.title, index + 1, items.length));
      }
      return;
    }

    if (event.key === "Escape" && isGrabbed) {
      event.preventDefault();
      const snapshot = preGrabSnapshotRef.current;
      setGrabbedId(null);
      preGrabSnapshotRef.current = null;
      if (snapshot) {
        const originalIdx = snapshot.findIndex((it) => it.id === item.id);
        commitOrder(
          snapshot,
          msg.cancelled(item.title, (originalIdx >= 0 ? originalIdx : index) + 1, snapshot.length),
          { id: item.id, kind: "handle" }
        );
      }
      return;
    }

    if (isGrabbed) {
      if (event.key === "ArrowUp") {
        event.preventDefault();
        moveItemByKeyboardOrButton(index, Math.max(0, index - 1), "handle");
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        moveItemByKeyboardOrButton(index, Math.min(items.length - 1, index + 1), "handle");
      } else if (event.key === "Home") {
        event.preventDefault();
        moveItemByKeyboardOrButton(index, 0, "handle");
      } else if (event.key === "End") {
        event.preventDefault();
        moveItemByKeyboardOrButton(index, items.length - 1, "handle");
      }
    } else {
      // Standard focus navigation between handles when not grabbed
      if (event.key === "ArrowDown" && index < items.length - 1) {
        event.preventDefault();
        handleRefs.current.get(items[index + 1].id)?.focus();
      } else if (event.key === "ArrowUp" && index > 0) {
        event.preventDefault();
        handleRefs.current.get(items[index - 1].id)?.focus();
      }
    }
  };

  return (
    <div className={["w-full max-w-full min-w-0", className].filter(Boolean).join(" ")}>
      <ol
        aria-label={ariaLabel}
        className="relative m-0 flex w-full min-w-0 list-none flex-col gap-2 p-0"
      >
        {items.map((item, idx) => {
          const isDragged = dragState?.id === item.id;
          const isGrabbed = grabbedId === item.id;

          let siblingShift = 0;
          if (dragState && !isDragged) {
            const { fromIndex, toIndex, rects, gap } = dragState;
            const draggedSpan = (rects[fromIndex]?.height ?? 56) + gap;
            if (fromIndex < toIndex && idx > fromIndex && idx <= toIndex) {
              siblingShift = -draggedSpan;
            } else if (fromIndex > toIndex && idx >= toIndex && idx < fromIndex) {
              siblingShift = draggedSpan;
            }
          }

          const indexLabel = String(idx + 1).padStart(2, "0");

          return (
            <motion.li
              key={item.id}
              ref={(node) => {
                if (node) rowRefs.current.set(item.id, node);
                else rowRefs.current.delete(item.id);
              }}
              onPointerDown={(e) => handleRowPointerDown(e, item, idx)}
              onPointerMove={handleRowPointerMove}
              onPointerUp={finishPointerDrag}
              onPointerCancel={finishPointerDrag}
              onLostPointerCapture={finishPointerDrag}
              style={
                isDragged
                  ? {
                      x: dragX,
                      y: dragY,
                      rotate: reduced ? 0 : tiltSpring,
                      zIndex: 30,
                    }
                  : { zIndex: isGrabbed ? 20 : 1 }
              }
              animate={
                isDragged
                  ? { scale: reduced ? 1 : 1.015 }
                  : {
                      y: siblingShift,
                      scale: isGrabbed && !reduced ? 1.01 : 1,
                    }
              }
              transition={
                reduced
                  ? { duration: 0 }
                  : dragState
                    ? { y: SPRING_DISPLACE, scale: { duration: 0.14, ease: EASE_OUT } }
                    : { y: { duration: 0 }, scale: { duration: 0.15, ease: EASE_OUT } }
              }
              className={[
                "relative flex w-full min-w-0 touch-none select-none items-center gap-2 rounded-2xl bg-card px-2.5 py-2.5 transition-shadow duration-150",
                item.disabled ? "cursor-not-allowed opacity-45" : "cursor-grab active:cursor-grabbing",
                isDragged
                  ? "ring-1 ring-inset ring-foreground/25 shadow-[0_14px_32px_-12px_color-mix(in_oklch,var(--foreground)_28%,transparent)]"
                  : isGrabbed
                    ? "ring-2 ring-inset ring-ring shadow-[0_8px_22px_-10px_color-mix(in_oklch,var(--foreground)_22%,transparent)]"
                    : "ring-1 ring-inset ring-border/85 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:ring-foreground/18",
              ].join(" ")}
            >
              {/* Keyboard-accessible drag / grab handle */}
              <button
                ref={(node) => {
                  if (node) handleRefs.current.set(item.id, node);
                  else handleRefs.current.delete(item.id);
                }}
                type="button"
                disabled={item.disabled}
                aria-pressed={isGrabbed}
                aria-label={msg.dragHandleLabel(item.title, idx + 1, items.length)}
                onKeyDown={(e) => handleGripKeyDown(e, item, idx)}
                onBlur={() => {
                  if (grabbedId === item.id && !pendingFocusRef.current) {
                    setGrabbedId(null);
                    preGrabSnapshotRef.current = null;
                  }
                }}
                className={[
                  "flex size-8 shrink-0 cursor-grab items-center justify-center rounded-lg transition-colors active:cursor-grabbing",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  isGrabbed
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                ].join(" ")}
              >
                <GripVertical className="size-4" />
              </button>

              {/* Step index telemetry */}
              {showIndex && (
                <span className="inline-flex h-6 min-w-[24px] shrink-0 items-center justify-center rounded-md bg-muted px-1 font-mono text-[11px] font-medium tabular-nums text-muted-foreground ring-1 ring-inset ring-border/60">
                  {indexLabel}
                </span>
              )}

              {/* Content */}
              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-1.5">
                  {item.tone && (
                    <span
                      aria-hidden="true"
                      className={[
                        "size-1.5 shrink-0 rounded-full",
                        TONE_DOT[item.tone],
                      ].join(" ")}
                    />
                  )}
                  <span className="truncate text-[13.5px] font-medium text-foreground">
                    {item.title}
                  </span>
                </div>
                {item.subtitle && (
                  <p className="mt-0.5 truncate text-[11.5px] text-muted-foreground">
                    {item.subtitle}
                  </p>
                )}
              </div>

              {/* Optional metadata pill */}
              {item.badge && (
                <span className="hidden shrink-0 rounded-md bg-muted/85 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-muted-foreground ring-1 ring-inset ring-border/70 sm:inline-flex">
                  {item.badge}
                </span>
              )}

              {/* Explicit keyboard & touch Move Up / Move Down buttons */}
              {showMoveButtons && (
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    ref={(node) => {
                      if (node) upBtnRefs.current.set(item.id, node);
                      else upBtnRefs.current.delete(item.id);
                    }}
                    type="button"
                    data-reorder-move-btn="true"
                    disabled={item.disabled || idx === 0}
                    aria-label={msg.moveUpLabel(item.title)}
                    onClick={(e) => {
                      e.stopPropagation();
                      moveItemByKeyboardOrButton(idx, idx - 1, "up");
                    }}
                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg bg-muted/60 text-muted-foreground ring-1 ring-inset ring-border/60 transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.94] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ArrowUp className="size-3.5" />
                  </button>
                  <button
                    ref={(node) => {
                      if (node) downBtnRefs.current.set(item.id, node);
                      else downBtnRefs.current.delete(item.id);
                    }}
                    type="button"
                    data-reorder-move-btn="true"
                    disabled={item.disabled || idx === items.length - 1}
                    aria-label={msg.moveDownLabel(item.title)}
                    onClick={(e) => {
                      e.stopPropagation();
                      moveItemByKeyboardOrButton(idx, idx + 1, "down");
                    }}
                    className="flex size-8 cursor-pointer items-center justify-center rounded-lg bg-muted/60 text-muted-foreground ring-1 ring-inset ring-border/60 transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.94] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ArrowDown className="size-3.5" />
                  </button>
                </div>
              )}
            </motion.li>
          );
        })}
      </ol>

      {/* Screen-reader live region for reorder announcements */}
      <div className="sr-only" aria-live="assertive" aria-atomic="true">
        {announcement}
      </div>
    </div>
  );
}

export default InertialReorderList;
