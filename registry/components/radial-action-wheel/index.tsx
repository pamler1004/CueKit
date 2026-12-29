"use client";

import { Check, Sparkles } from "lucide-react";
import { motion, useMotionValue, useSpring } from "motion/react";
import {
  useEffect, useId, useRef, useState, useSyncExternalStore,
  type KeyboardEvent, type PointerEvent, type ReactNode,
} from "react";

export interface RadialAction {
  id: string;
  label: string;
  icon?: ReactNode;
}

export interface RadialActionWheelProps {
  actions: readonly RadialAction[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (id: string) => void;
  onSelect?: (action: RadialAction) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  label?: string;
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(notify: () => void) {
  const media = window.matchMedia(REDUCED_MOTION);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

const motionIsReduced = () => window.matchMedia(REDUCED_MOTION).matches;
const serverMotionIsReduced = () => true;

const HOLD_MS = 240;
const PETAL_RADIUS = 36;
const SPRING = { stiffness: 440, damping: 34 };
const TICKS = Array.from({ length: 48 }, (_, index) => index * 7.5);
const BUTTON_FOCUS = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card";

function polar(angle: number, radius: number) {
  const radians = (angle * Math.PI) / 180;
  return { x: Math.sin(radians) * radius, y: -Math.cos(radians) * radius };
}

function arc(radius: number, start: number, end: number) {
  const from = polar(start, radius);
  const to = polar(end, radius);
  return `M ${from.x} ${from.y} A ${radius} ${radius} 0 0 1 ${to.x} ${to.y}`;
}

function wedge(halfAngle: number) {
  const innerEnd = polar(halfAngle, 19);
  const innerStart = polar(-halfAngle, 19);
  return `${arc(43, -halfAngle, halfAngle)} L ${innerEnd.x} ${innerEnd.y} A 19 19 0 0 0 ${innerStart.x} ${innerStart.y} Z`;
}

export function RadialActionWheel({
  actions,
  value,
  defaultValue = null,
  onValueChange,
  onSelect,
  open,
  defaultOpen = false,
  onOpenChange,
  label = "AI actions",
}: RadialActionWheelProps) {
  const [localValue, setLocalValue] = useState(defaultValue);
  const [localOpen, setLocalOpen] = useState(defaultOpen);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [focusIndex, setFocusIndex] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const reduced = useSyncExternalStore(subscribeToMotionPreference, motionIsReduced, serverMotionIsReduced);
  const angle = useMotionValue(0);
  const rotation = useSpring(0, { stiffness: 450, damping: 34 });
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const petals = useRef<Array<HTMLButtonElement | null>>([]);
  const press = useRef<{ pointerId: number; held: boolean } | null>(null);
  const holdTimer = useRef<number | undefined>(undefined);
  const confirmTimer = useRef<number | undefined>(undefined);
  const suppressClick = useRef(false);
  const focusOnOpen = useRef(false);
  const isOpen = (open ?? localOpen) && actions.length > 0;
  const hasAim = isOpen && activeIndex >= 0 && activeIndex < actions.length;
  const selectedId = value === undefined ? localValue : value;
  const selected = actions.find((action) => action.id === selectedId);
  const sector = 360 / Math.max(1, actions.length);
  const currentFocus = Math.min(focusIndex, actions.length - 1);

  function aim(target: number) {
    const previous = angle.get();
    const delta = ((((target - previous + 180) % 360) + 360) % 360) - 180;
    const next = previous + delta;
    angle.set(next);
    if (reduced) rotation.jump(next);
    else rotation.set(next);
  }

  useEffect(() => {
    if (reduced) rotation.jump(angle.get());
  }, [angle, reduced, rotation]);

  function clearPress() {
    window.clearTimeout(holdTimer.current);
    press.current = null;
  }

  function requestOpen(next: boolean, focus = false) {
    if (next === isOpen) return;
    focusOnOpen.current = next && focus;
    if (!next) setActiveIndex(-1);
    if (open === undefined) setLocalOpen(next);
    onOpenChange?.(next);
  }

  function dismiss(restoreFocus = false) {
    clearPress();
    requestOpen(false);
    if (restoreFocus) trigger.current?.focus();
  }

  function select(index: number) {
    const action = actions[index];
    if (!action) return;
    if (value === undefined) setLocalValue(action.id);
    setConfirmed(true);
    window.clearTimeout(confirmTimer.current);
    confirmTimer.current = window.setTimeout(() => setConfirmed(false), 360);
    dismiss(true);
    onValueChange?.(action.id);
    onSelect?.(action);
  }

  useEffect(() => {
    if (isOpen && focusOnOpen.current) {
      focusOnOpen.current = false;
      petals.current[currentFocus]?.focus();
    }
  }, [isOpen, currentFocus]);

  useEffect(() => {
    if (!isOpen) return;
    function onOutsidePress(event: globalThis.PointerEvent) {
      if (!(event.target instanceof Node) || root.current?.contains(event.target)) return;
      window.clearTimeout(holdTimer.current);
      press.current = null;
      setActiveIndex(-1);
      if (open === undefined) setLocalOpen(false);
      onOpenChange?.(false);
    }
    document.addEventListener("pointerdown", onOutsidePress);
    return () => document.removeEventListener("pointerdown", onOutsidePress);
  }, [isOpen, open, onOpenChange]);

  useEffect(() => () => {
    window.clearTimeout(holdTimer.current);
    window.clearTimeout(confirmTimer.current);
  }, []);

  function pointerSector(event: PointerEvent<HTMLDivElement | HTMLButtonElement>) {
    const bounds = root.current?.getBoundingClientRect();
    if (!bounds) return { index: -1, degrees: 0 };
    const x = event.clientX - bounds.left - bounds.width / 2;
    const y = event.clientY - bounds.top - bounds.height / 2;
    const degrees = Math.atan2(x, -y) * 180 / Math.PI;
    const hit = event.target instanceof Element
      ? event.target.closest<HTMLButtonElement>("[data-wheel-index]")?.dataset.wheelIndex
      : undefined;
    const radius = Math.hypot(x, y) / bounds.width;
    if (hit !== undefined) return { index: Number(hit), degrees };
    if (radius < 0.19 || radius > 0.57) return { index: -1, degrees };
    const index = Math.round((degrees + 360) / sector) % actions.length;
    return { index, degrees };
  }

  function movePointer(event: PointerEvent<HTMLDivElement>) {
    if (!isOpen || (event.pointerType === "touch" && !press.current?.held)) return;
    const { index, degrees } = pointerSector(event);
    setActiveIndex(index);
    if (index >= 0) aim(degrees);
  }

  function releaseTrigger(event: PointerEvent<HTMLButtonElement>) {
    const gesture = press.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    clearPress();
    if (!gesture.held) return;
    suppressClick.current = true;
    if (!isOpen) return;
    const { index } = pointerSector(event);
    if (index >= 0) select(index);
    else petals.current[currentFocus]?.focus();
  }

  function rotateFocus(index: number) {
    setFocusIndex(index);
    setActiveIndex(index);
    aim(index * sector);
    petals.current[index]?.focus();
  }

  function onKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (!actions.length) return;
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      event.stopPropagation();
      dismiss(true);
      return;
    }
    if (event.key === "Tab" && isOpen) {
      if (event.target !== trigger.current) trigger.current?.focus();
      dismiss();
      return;
    }
    const { key } = event;
    const next = key === "ArrowDown" || key === "ArrowRight";
    const previous = key === "ArrowUp" || key === "ArrowLeft";
    if (!next && !previous && key !== "Home" && key !== "End") return;
    event.preventDefault();

    const index = key === "Home" || (!isOpen && next) ? 0
      : key === "End" || !isOpen ? actions.length - 1
      : (currentFocus + (next ? 1 : -1) + actions.length) % actions.length;

    rotateFocus(index);
    if (!isOpen) requestOpen(true, true);
  }

  return (
    <div
      ref={root}
      className="@container relative isolate aspect-square w-full max-w-[280px] touch-manipulation select-none"
      onPointerMove={movePointer}
      onPointerLeave={() => { if (!press.current?.held) setActiveIndex(-1); }}
      onKeyDown={onKeys}
      onBlur={(event) => {
        if (isOpen && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) dismiss();
      }}
    >
      <svg viewBox="-50 -50 100 100" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
        <circle r="45" className="fill-card stroke-border" strokeWidth=".36" />
        <circle r="40.5" className="fill-none stroke-border/70" strokeWidth=".3" />
        <circle r="20.5" className="fill-muted/50 stroke-border" strokeWidth=".35" />
        {TICKS.map((tick, index) => (
          <line
            key={tick}
            y1={index % 4 === 0 ? -42 : -43}
            y2="-44"
            transform={`rotate(${tick})`}
            className={index % 4 === 0 ? "stroke-muted-foreground/45" : "stroke-border"}
            strokeWidth=".32"
          />
        ))}
        {hasAim && (
          <path
            d={wedge(Math.max(1, Math.min(sector / 2 - 1, 38)))}
            transform={`rotate(${activeIndex * sector})`}
            className="fill-muted stroke-border/70"
            strokeWidth=".35"
          />
        )}
      </svg>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 motion-safe:transition-opacity motion-safe:duration-150"
        style={{ rotate: reduced ? angle : rotation, opacity: hasAim ? 1 : 0 }}
      >
        <svg viewBox="-50 -50 100 100" className="size-full">
          <path
            d={arc(45, -13, 13)}
            className="fill-none stroke-foreground/75"
            strokeLinecap="round"
            strokeWidth=".55"
          />
          <path d={arc(46.2, -5, 5)} className="fill-none stroke-muted-foreground/55" strokeLinecap="round" strokeWidth=".28" />
        </svg>
      </motion.div>
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={confirmed && !reduced ? { scale: [0.86, 1.14], opacity: [0.8, 0] } : { scale: 1, opacity: 0 }}
        transition={{ duration: reduced ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-[29.5%] rounded-full border border-foreground/50"
      />
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={id}
        disabled={!actions.length}
        onPointerDown={(event) => {
          if (!event.isPrimary || event.button !== 0) return;
          suppressClick.current = false;
          if (isOpen) return;
          const gesture = { pointerId: event.pointerId, held: false };
          press.current = gesture;
          event.currentTarget.setPointerCapture(event.pointerId);
          holdTimer.current = window.setTimeout(() => {
            if (press.current !== gesture) return;
            gesture.held = true;
            requestOpen(true);
          }, HOLD_MS);
        }}
        onPointerUp={releaseTrigger}
        onPointerCancel={clearPress}
        onLostPointerCapture={clearPress}
        onClick={(event) => {
          if (event.detail > 0 && suppressClick.current) {
            suppressClick.current = false;
            return;
          }
          if (isOpen) dismiss(true);
          else {
            setFocusIndex(Math.max(0, actions.findIndex((action) => action.id === selectedId)));
            requestOpen(true, true);
          }
        }}
        className={`absolute inset-[34%] z-10 grid min-h-8 min-w-8 touch-none place-items-center rounded-full border border-border bg-foreground text-background shadow-[0_1px_2px_rgba(0,0,0,0.04)] disabled:opacity-50 motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[0.96] ${BUTTON_FOCUS}`}
      >
        <span aria-hidden="true" className="grid size-6 place-items-center [&_svg]:size-5">
          {confirmed ? <Check /> : selected?.icon ?? <Sparkles />}
        </span>
      </button>
      <div
        id={id}
        role="menu"
        aria-label={label}
        aria-hidden={!isOpen}
        inert={!isOpen}
        className="pointer-events-none absolute inset-0 z-20"
      >
        {actions.map((action, index) => {
          const petal = polar(index * sector, PETAL_RADIUS);
          return (
            <div
              key={action.id}
              className="absolute -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${50 + petal.x}%`, top: `${50 + petal.y}%` }}
            >
              <motion.button
                ref={(node) => { petals.current[index] = node; }}
                type="button"
                role="menuitem"
                data-wheel-index={index}
                tabIndex={isOpen && index === currentFocus ? 0 : -1}
                onFocus={() => {
                  setFocusIndex(index);
                  setActiveIndex(index);
                  aim(index * sector);
                }}
                onClick={() => select(index)}
                aria-label={action.label}
                initial={false}
                animate={isOpen
                  ? { x: 0, y: 0, opacity: 1 }
                  : { x: reduced ? 0 : -petal.x * 1.12, y: reduced ? 0 : -petal.y * 1.12, opacity: 0 }}
                transition={reduced ? { duration: 0 } : isOpen
                  ? { type: "spring", ...SPRING, delay: Math.min(index, 7) * 0.018, opacity: { duration: 0.13, delay: Math.min(index, 7) * 0.018 } }
                  : { duration: 0.15, ease: [0.4, 0, 1, 1] }}
                className={`flex h-11 w-[clamp(2.75rem,23cqi,4.25rem)] max-w-[68px] min-w-11 flex-col items-center justify-center gap-0.5 rounded-xl border border-border px-1 text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-muted hover:ring-1 hover:ring-inset hover:ring-border/70 motion-safe:active:scale-[0.96] ${BUTTON_FOCUS} ${isOpen ? "pointer-events-auto" : "pointer-events-none"} ${activeIndex === index ? "bg-muted ring-1 ring-inset ring-border/70" : "bg-card"}`}
              >
                {action.icon && <span aria-hidden="true" className="grid size-4 place-items-center [&_svg]:size-4">{action.icon}</span>}
                <span className="line-clamp-2 max-w-full text-[11px] leading-3">{action.label}</span>
              </motion.button>
            </div>
          );
        })}
      </div>
      <span role="status" className="sr-only">{selected?.label}</span>
    </div>
  );
}
