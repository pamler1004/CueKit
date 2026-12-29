"use client";

import {
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

export interface BoundingBoxValue {
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number;
}

type ResizeHandle = "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";
type Operation = ResizeHandle | "move" | "rotate";
type Point = { x: number; y: number };
type Gesture = {
  operation: Operation;
  id: number;
  origin: Point;
  center: Point;
  initial: BoundingBoxValue;
};

export interface CanvasBoundingBoxProps {
  children?: ReactNode;
  value?: BoundingBoxValue;
  defaultValue?: BoundingBoxValue;
  onValueChange?: (value: BoundingBoxValue) => void;
  labels?: Partial<Record<Operation | "selection", string>>;
  className?: string;
}

const minimumSize = 72;
const initialValue: BoundingBoxValue = { x: 0, y: 0, width: 138, height: 94, angle: 0 };

const handles: readonly { id: ResizeHandle; x: number; y: number; label: string }[] = [
  { id: "nw", x: -1, y: -1, label: "Resize top left" },
  { id: "n", x: 0, y: -1, label: "Resize top" },
  { id: "ne", x: 1, y: -1, label: "Resize top right" },
  { id: "e", x: 1, y: 0, label: "Resize right" },
  { id: "se", x: 1, y: 1, label: "Resize bottom right" },
  { id: "s", x: 0, y: 1, label: "Resize bottom" },
  { id: "sw", x: -1, y: 1, label: "Resize bottom left" },
  { id: "w", x: -1, y: 0, label: "Resize left" },
];

const cursors = ["ew-resize", "nwse-resize", "ns-resize", "nesw-resize"] as const;
const controlClass = "absolute z-10 grid size-8 touch-none place-items-center rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

function rotate(point: Point, degrees: number): Point {
  const angle = degrees * Math.PI / 180;
  const sin = Math.sin(angle);
  const cos = Math.cos(angle);
  return { x: point.x * cos - point.y * sin, y: point.x * sin + point.y * cos };
}

function resize(initial: BoundingBoxValue, handle: ResizeHandle, displacement: Point, lock: boolean) {
  const edge = handles.find(({ id }) => id === handle);
  if (!edge) return initial;
  const local = rotate(displacement, -initial.angle);
  let width = Math.max(minimumSize, initial.width + local.x * edge.x);
  let height = Math.max(minimumSize, initial.height + local.y * edge.y);

  if (lock) {
    const along = { x: initial.width * edge.x, y: initial.height * edge.y };
    const progress = (along.x * local.x + along.y * local.y) / (along.x ** 2 + along.y ** 2);
    const scale = Math.max(1 + progress, minimumSize / initial.width, minimumSize / initial.height);
    width = initial.width * scale;
    height = initial.height * scale;
  }

  const centerOffset = rotate({
    x: (width - initial.width) * edge.x / 2,
    y: (height - initial.height) * edge.y / 2,
  }, initial.angle);

  return { ...initial, x: initial.x + centerOffset.x, y: initial.y + centerOffset.y, width, height };
}

function normalizeAngle(angle: number) {
  return ((angle + 180) % 360 + 360) % 360 - 180;
}

function constrainPosition(box: BoundingBoxValue, stage: HTMLDivElement) {
  const horizontal = Math.max(0, stage.clientWidth / 2 - 40);
  const vertical = Math.max(0, stage.clientHeight / 2 - 44);
  return {
    ...box,
    x: Math.min(horizontal, Math.max(-horizontal, box.x)),
    y: Math.min(vertical, Math.max(-vertical, box.y)),
  };
}

function fitResize(
  initial: BoundingBoxValue,
  handle: ResizeHandle,
  displacement: Point,
  lock: boolean,
  stage: HTMLDivElement,
) {
  const proposed = resize(initial, handle, displacement, lock);

  function fits(box: BoundingBoxValue) {
    const cornerX = rotate({ x: box.width / 2, y: 0 }, box.angle);
    const cornerY = rotate({ x: 0, y: box.height / 2 }, box.angle);
    const right = Math.abs(box.x) + Math.abs(cornerX.x) + Math.abs(cornerY.x);
    const bottom = Math.abs(box.y) + Math.abs(cornerX.y) + Math.abs(cornerY.y);
    return right <= stage.clientWidth / 2 - 16 && bottom <= stage.clientHeight / 2 - 16;
  }

  if (fits(proposed)) return proposed;
  // Keep the opposing edge fixed as a resize meets the canvas boundary.
  let low = 0;
  let high = 1;
  let result = initial;
  for (let attempt = 0; attempt < 12; attempt++) {
    const amount = (low + high) / 2;
    const next = resize(initial, handle, { x: displacement.x * amount, y: displacement.y * amount }, lock);
    if (fits(next)) {
      low = amount;
      result = next;
    } else {
      high = amount;
    }
  }
  return result;
}

export function CanvasBoundingBox({
  children,
  value,
  defaultValue = initialValue,
  onValueChange,
  labels,
  className,
}: CanvasBoundingBoxProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const [internal, setInternal] = useState(defaultValue);
  const [operation, setOperation] = useState<Operation | null>(null);
  const box = value ?? internal;

  function update(next: BoundingBoxValue) {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  }

  function start(event: PointerEvent<HTMLButtonElement>, action: Operation) {
    if (event.button !== 0 || !event.isPrimary || gesture.current) return;
    const stage = stageRef.current;
    if (!stage) return;
    const bounds = stage.getBoundingClientRect();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = {
      operation: action,
      id: event.pointerId,
      origin: { x: event.clientX, y: event.clientY },
      center: { x: bounds.left + bounds.width / 2 + box.x, y: bounds.top + bounds.height / 2 + box.y },
      initial: box,
    };
    setOperation(action);
  }

  function drag(event: PointerEvent<HTMLButtonElement>) {
    const stage = stageRef.current;
    const current = gesture.current;
    if (!stage || !current || current.id !== event.pointerId) return;
    const { operation: action, origin, center, initial } = current;
    const displacement = { x: event.clientX - origin.x, y: event.clientY - origin.y };

    if (action === "move") {
      update(constrainPosition({ ...initial, x: initial.x + displacement.x, y: initial.y + displacement.y }, stage));
    } else if (action === "rotate") {
      const startAngle = Math.atan2(origin.y - center.y, origin.x - center.x);
      const nextAngle = Math.atan2(event.clientY - center.y, event.clientX - center.x);
      update({ ...initial, angle: normalizeAngle(initial.angle + (nextAngle - startAngle) * 180 / Math.PI) });
    } else {
      update(fitResize(initial, action, displacement, event.shiftKey, stage));
    }
  }

  function finish(event: PointerEvent<HTMLButtonElement>, cancel = false) {
    const current = gesture.current;
    if (!current || current.id !== event.pointerId) return;
    gesture.current = null;
    setOperation(null);
    if (cancel) update(current.initial);
  }

  function keydown(event: KeyboardEvent<HTMLButtonElement>, action: Operation) {
    const stage = stageRef.current;
    if (!stage) return;
    if (event.key === "Escape" && gesture.current) {
      const current = gesture.current;
      gesture.current = null;
      setOperation(null);
      update(current.initial);
      if (event.currentTarget.hasPointerCapture(current.id)) event.currentTarget.releasePointerCapture(current.id);
      event.preventDefault();
      return;
    }

    if (action === "move" && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      update(defaultValue);
      return;
    }

    const arrows: Record<string, Point | undefined> = {
      ArrowLeft: { x: -1, y: 0 },
      ArrowRight: { x: 1, y: 0 },
      ArrowUp: { x: 0, y: -1 },
      ArrowDown: { x: 0, y: 1 },
    };
    const arrow = arrows[event.key];
    if (!arrow) return;
    event.preventDefault();

    if (action === "rotate") {
      update({ ...box, angle: normalizeAngle(box.angle + (arrow.x || arrow.y) * (event.shiftKey ? 15 : 1)) });
    } else if (action === "move") {
      const step = event.shiftKey ? 10 : 1;
      update(constrainPosition({ ...box, x: box.x + arrow.x * step, y: box.y + arrow.y * step }, stage));
    } else {
      update(fitResize(box, action, rotate(arrow, box.angle), event.shiftKey, stage));
    }
  }

  function listeners(action: Operation) {
    return {
      onPointerDown: (event: PointerEvent<HTMLButtonElement>) => start(event, action),
      onPointerMove: drag,
      onPointerUp: (event: PointerEvent<HTMLButtonElement>) => finish(event),
      onPointerCancel: (event: PointerEvent<HTMLButtonElement>) => finish(event, true),
      onLostPointerCapture: (event: PointerEvent<HTMLButtonElement>) => finish(event, true),
      onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => keydown(event, action),
    };
  }

  return (
    <div
      ref={stageRef}
      role="group"
      aria-label={labels?.selection ?? "Canvas selection"}
      className={`relative isolate min-h-[250px] w-full select-none overflow-hidden rounded-2xl border border-border bg-card text-foreground ${className ?? ""}`}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 text-foreground/15 [background-image:radial-gradient(currentColor_0.75px,transparent_0.75px)] [background-size:14px_14px]" />
      <div className="absolute" style={{ left: `calc(50% + ${box.x}px)`, top: `calc(50% + ${box.y}px)`, width: box.width, height: box.height, transform: "translate(-50%, -50%)" }}>
        <div className="absolute inset-0" style={{ transform: `rotate(${box.angle}deg)` }}>
          <div className="pointer-events-none absolute inset-0 grid place-items-center overflow-hidden rounded-md bg-muted/75">
            {children}
          </div>
          <button
            type="button"
            aria-label={labels?.move ?? "Move selection or reset with Enter"}
            className="absolute inset-0 size-full cursor-grab touch-none rounded-md border border-foreground/80 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none active:cursor-grabbing"
            onDoubleClick={() => update(defaultValue)}
            {...listeners("move")}
          />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-full left-1/2 h-7 w-px -translate-x-1/2 bg-foreground/65" />
          <button
            type="button"
            aria-label={labels?.rotate ?? "Rotate selection"}
            className={`${controlClass} left-1/2 top-[-28px] -translate-x-1/2 -translate-y-1/2 cursor-crosshair`}
            {...listeners("rotate")}
          >
            <span aria-hidden="true" className="size-2.5 rounded-full border border-foreground bg-card" />
          </button>
          {handles.map(({ id, x, y, label }) => {
            const direction = Math.round((Math.atan2(y, x) * 180 / Math.PI + box.angle) / 45);
            return (
              <button
                type="button"
                key={id}
                aria-label={labels?.[id] ?? label}
                className={`${controlClass} -translate-x-1/2 -translate-y-1/2`}
                style={{ left: `${(x + 1) * 50}%`, top: `${(y + 1) * 50}%`, cursor: cursors[((direction % 4) + 4) % 4] }}
                {...listeners(id)}
              >
                <span aria-hidden="true" className="size-[7px] border border-foreground bg-card" />
              </button>
            );
          })}
        </div>
        <output
          aria-live={operation ? "off" : "polite"}
          className="pointer-events-none absolute left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-md border border-border bg-card px-2 py-1 font-mono text-[11px] leading-none tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
          style={{ top: `calc(50% + ${Math.abs(rotate({ x: box.width / 2, y: 0 }, box.angle).y) + Math.abs(rotate({ x: 0, y: box.height / 2 }, box.angle).y) + 17}px)` }}
        >
          <span>{Math.round(box.width)} × {Math.round(box.height)}</span>
          <span className="border-l border-border pl-2 text-muted-foreground">{Math.round(box.angle)}°</span>
        </output>
      </div>
    </div>
  );
}
