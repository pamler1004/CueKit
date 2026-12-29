"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export type FluidTooltipSide = "top" | "bottom" | "left" | "right";

interface RegisteredItem {
  id: string;
  label: string;
  shortcut?: string;
  element: HTMLElement | null;
}

interface TooltipGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface FluidTooltipContextValue {
  tooltipId: string;
  activeId: string | null;
  register: (item: RegisteredItem) => void;
  unregister: (id: string) => void;
  activate: (id: string) => void;
  scheduleClose: (id: string) => void;
  closeImmediately: () => void;
}

const FluidTooltipContext = createContext<FluidTooltipContextValue | null>(null);

const SPRING_GLIDE = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
  mass: 0.8,
};

const EASE_ENTER: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_EXIT: [number, number, number, number] = [0.4, 0, 1, 1];

export interface FluidTooltipGroupProps {
  children: ReactNode;
  /** Which side of the trigger the shared tooltip floats on. */
  side?: FluidTooltipSide;
  /** Gap in pixels between trigger edge and tooltip bubble. */
  sideOffset?: number;
  /** Grace period in ms before hiding so moving between sibling triggers never flickers. */
  closeDelay?: number;
  /** Controlled active trigger id. */
  activeId?: string | null;
  /** Initial active trigger id for uncontrolled mode. */
  defaultActiveId?: string | null;
  /** Fired whenever the active tooltip id changes. */
  onActiveIdChange?: (id: string | null) => void;
  /** Additional classes for the group wrapper. */
  className?: string;
}

export function FluidTooltipGroup({
  children,
  side = "top",
  sideOffset = 10,
  closeDelay = 80,
  activeId: controlledActiveId,
  defaultActiveId = null,
  onActiveIdChange,
  className = "",
}: FluidTooltipGroupProps) {
  const prefersReducedMotion = useReducedMotion();
  const tooltipId = useId();

  const isControlled = controlledActiveId !== undefined;
  const [uncontrolledActiveId, setUncontrolledActiveId] = useState<string | null>(defaultActiveId);
  const activeId = isControlled ? controlledActiveId : uncontrolledActiveId;

  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<Map<string, RegisteredItem>>(new Map());
  const closeTimerRef = useRef<number | null>(null);
  const lastCenterRef = useRef<{ x: number; y: number } | null>(null);
  const hasVisibleBubbleRef = useRef(false);

  const [registryTick, setRegistryTick] = useState(0);
  const [geometry, setGeometry] = useState<TooltipGeometry | null>(null);
  const [travelDelta, setTravelDelta] = useState<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const [shouldGlide, setShouldGlide] = useState(false);

  const setActive = useCallback(
    (next: string | null) => {
      if (!isControlled) {
        setUncontrolledActiveId(next);
      }
      onActiveIdChange?.(next);
    },
    [isControlled, onActiveIdChange],
  );

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const register = useCallback((item: RegisteredItem) => {
    const prev = itemsRef.current.get(item.id);
    itemsRef.current.set(item.id, item);
    if (
      !prev ||
      prev.label !== item.label ||
      prev.shortcut !== item.shortcut ||
      prev.element !== item.element
    ) {
      setRegistryTick((t) => t + 1);
    }
  }, []);

  const unregister = useCallback((id: string) => {
    itemsRef.current.delete(id);
  }, []);

  const activate = useCallback(
    (id: string) => {
      clearCloseTimer();
      setActive(id);
    },
    [clearCloseTimer, setActive],
  );

  const scheduleClose = useCallback(
    (id: string) => {
      clearCloseTimer();
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        if (!isControlled) {
          setUncontrolledActiveId((curr) => (curr === id ? null : curr));
        }
        onActiveIdChange?.(null);
      }, closeDelay);
    },
    [clearCloseTimer, closeDelay, isControlled, onActiveIdChange],
  );

  const closeImmediately = useCallback(() => {
    clearCloseTimer();
    setActive(null);
  }, [clearCloseTimer, setActive]);

  useEffect(() => {
    return () => {
      clearCloseTimer();
    };
  }, [clearCloseTimer]);

  const activeItem = activeId ? itemsRef.current.get(activeId) ?? null : null;
  const activeLabel = activeItem?.label ?? "";
  const activeShortcut = activeItem?.shortcut ?? "";

  const measureGeometry = useCallback(() => {
    const container = containerRef.current;
    const measureEl = measureRef.current;
    if (!activeId || !activeItem?.element || !container || !measureEl) {
      if (!activeId) {
        hasVisibleBubbleRef.current = false;
        lastCenterRef.current = null;
      }
      return;
    }

    const containerRect = container.getBoundingClientRect();
    const triggerRect = activeItem.element.getBoundingClientRect();
    const measureRect = measureEl.getBoundingClientRect();

    const bubbleWidth = Math.ceil(measureRect.width);
    const bubbleHeight = Math.ceil(measureRect.height) || 32;

    const triggerCenterX = triggerRect.left - containerRect.left + triggerRect.width / 2;
    const triggerCenterY = triggerRect.top - containerRect.top + triggerRect.height / 2;

    let x = 0;
    let y = 0;

    if (side === "top") {
      x = triggerCenterX - bubbleWidth / 2;
      y = triggerRect.top - containerRect.top - bubbleHeight - sideOffset;
    } else if (side === "bottom") {
      x = triggerCenterX - bubbleWidth / 2;
      y = triggerRect.bottom - containerRect.top + sideOffset;
    } else if (side === "right") {
      x = triggerRect.right - containerRect.left + sideOffset;
      y = triggerCenterY - bubbleHeight / 2;
    } else {
      x = triggerRect.left - containerRect.left - bubbleWidth - sideOffset;
      y = triggerCenterY - bubbleHeight / 2;
    }

    const prevCenter = lastCenterRef.current;
    if (prevCenter && hasVisibleBubbleRef.current) {
      setTravelDelta({
        dx: triggerCenterX - prevCenter.x,
        dy: triggerCenterY - prevCenter.y,
      });
      setShouldGlide(true);
    } else {
      setTravelDelta({ dx: 0, dy: 0 });
      setShouldGlide(false);
    }

    lastCenterRef.current = { x: triggerCenterX, y: triggerCenterY };
    hasVisibleBubbleRef.current = true;
    setGeometry({ x, y, width: bubbleWidth, height: bubbleHeight });
  }, [activeId, activeItem, activeLabel, activeShortcut, side, sideOffset]);

  useLayoutEffect(() => {
    measureGeometry();
  }, [measureGeometry, registryTick]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    const handleReflow = () => {
      if (!cancelled) measureGeometry();
    };

    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(handleReflow) : null;
    observer?.observe(container);
    window.addEventListener("resize", handleReflow);

    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(handleReflow).catch(() => {});
    }

    return () => {
      cancelled = true;
      observer?.disconnect();
      window.removeEventListener("resize", handleReflow);
    };
  }, [measureGeometry]);

  useEffect(() => {
    if (!activeId) return;
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        closeImmediately();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeId, closeImmediately]);

  const entryOffset =
    prefersReducedMotion
      ? { x: 0, y: 0 }
      : side === "top"
        ? { x: 0, y: 4 }
        : side === "bottom"
          ? { x: 0, y: -4 }
          : side === "right"
            ? { x: -4, y: 0 }
            : { x: 4, y: 0 };

  const textSlideX =
    prefersReducedMotion || !shouldGlide
      ? 0
      : Math.abs(travelDelta.dx) >= Math.abs(travelDelta.dy)
        ? Math.sign(travelDelta.dx) * 8
        : 0;
  const textSlideY =
    prefersReducedMotion || !shouldGlide
      ? 0
      : Math.abs(travelDelta.dy) > Math.abs(travelDelta.dx)
        ? Math.sign(travelDelta.dy) * 7
        : 0;

  const contextValue = useMemo<FluidTooltipContextValue>(
    () => ({
      tooltipId,
      activeId,
      register,
      unregister,
      activate,
      scheduleClose,
      closeImmediately,
    }),
    [tooltipId, activeId, register, unregister, activate, scheduleClose, closeImmediately],
  );

  return (
    <FluidTooltipContext.Provider value={contextValue}>
      <div
        ref={containerRef}
        className={`relative inline-flex ${className}`}
        onPointerLeave={() => {
          if (activeId) scheduleClose(activeId);
        }}
      >
        {children}

        {/* Hidden width probe matching exact bubble typography so text never wraps or warps */}
        <div
          ref={measureRef}
          aria-hidden="true"
          className="pointer-events-none invisible fixed -top-[9999px] left-0 inline-flex h-8 items-center gap-2 whitespace-nowrap px-3 text-[12.5px] font-medium"
        >
          <span>{activeItem?.label ?? ""}</span>
          {activeItem?.shortcut && (
            <span className="inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-md px-1 font-mono text-[10.5px] tabular-nums">
              {activeItem.shortcut}
            </span>
          )}
        </div>

        <AnimatePresence
          onExitComplete={() => {
            hasVisibleBubbleRef.current = false;
            lastCenterRef.current = null;
            setShouldGlide(false);
          }}
        >
          {activeItem && geometry && (
            <motion.div
              key="fluid-tooltip-bubble"
              id={tooltipId}
              role="tooltip"
              aria-live="off"
              initial={{
                opacity: 0,
                x: geometry.x + entryOffset.x,
                y: geometry.y + entryOffset.y,
                width: geometry.width,
              }}
              animate={{
                opacity: 1,
                x: geometry.x,
                y: geometry.y,
                width: geometry.width,
              }}
              exit={{
                opacity: 0,
                x: geometry.x + entryOffset.x,
                y: geometry.y + entryOffset.y,
                width: geometry.width,
                transition: prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.14, ease: EASE_EXIT },
              }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : shouldGlide
                    ? {
                        x: SPRING_GLIDE,
                        y: SPRING_GLIDE,
                        width: SPRING_GLIDE,
                        opacity: { duration: 0.16, ease: EASE_ENTER },
                      }
                    : {
                        x: { duration: 0.18, ease: EASE_ENTER },
                        y: { duration: 0.18, ease: EASE_ENTER },
                        width: { duration: 0 },
                        opacity: { duration: 0.16, ease: EASE_ENTER },
                      }
              }
              className="pointer-events-none absolute left-0 top-0 z-40 h-8 overflow-hidden rounded-full border border-border/90 bg-popover/95 text-popover-foreground shadow-[0_8px_24px_rgba(0,0,0,0.08)] backdrop-blur-md dark:shadow-[0_8px_28px_rgba(0,0,0,0.44)]"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={activeItem.id}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, x: textSlideX, y: textSlideY }
                  }
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, x: -textSlideX, y: -textSlideY }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0 }
                      : { duration: 0.16, ease: EASE_ENTER }
                  }
                  className="flex h-full w-max items-center gap-2 whitespace-nowrap px-3 text-[12.5px] font-medium"
                >
                  <span>{activeItem.label}</span>
                  {activeItem.shortcut && (
                    <kbd
                      aria-hidden="true"
                      className="inline-flex h-[18px] min-w-[20px] items-center justify-center rounded-md border border-border/80 bg-muted px-1 font-mono text-[10.5px] font-medium leading-none text-muted-foreground tabular-nums"
                    >
                      {activeItem.shortcut}
                    </kbd>
                  )}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </FluidTooltipContext.Provider>
  );
}

export interface FluidTooltipTriggerProps {
  /** Unique identifier within the parent FluidTooltipGroup. */
  id: string;
  /** Text displayed inside the shared floating tooltip. */
  label: string;
  /** Optional visual keyboard shortcut pill (e.g. "⌘K"). */
  shortcut?: string;
  /** Accessible override if button text differs from tooltip label. */
  ariaLabel?: string;
  /** Whether this trigger represents an active/selected tool state. */
  active?: boolean;
  /** Disable interactions on this trigger. */
  disabled?: boolean;
  /** Click handler for the trigger button. */
  onClick?: () => void;
  /** Extra classes for the trigger button. */
  className?: string;
  children: ReactNode;
}

export function FluidTooltipTrigger({
  id,
  label,
  shortcut,
  ariaLabel,
  active = false,
  disabled = false,
  onClick,
  className = "",
  children,
}: FluidTooltipTriggerProps) {
  const ctx = useContext(FluidTooltipContext);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const registerFn = ctx?.register;
  const unregisterFn = ctx?.unregister;

  useLayoutEffect(() => {
    if (!registerFn || !unregisterFn) return;
    registerFn({ id, label, shortcut, element: buttonRef.current });
    return () => unregisterFn(id);
  }, [registerFn, unregisterFn, id, label, shortcut]);

  const isTooltipActive = ctx?.activeId === id;

  const handlePointerEnter = (event: PointerEvent<HTMLButtonElement>) => {
    if (disabled || event.pointerType === "touch") return;
    ctx?.activate(id);
  };

  const handlePointerLeave = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "touch") return;
    ctx?.scheduleClose(id);
  };

  const handleFocus = (_event: FocusEvent<HTMLButtonElement>) => {
    if (disabled) return;
    ctx?.activate(id);
  };

  const handleBlur = (_event: FocusEvent<HTMLButtonElement>) => {
    ctx?.scheduleClose(id);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Escape") {
      ctx?.closeImmediately();
    }
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      disabled={disabled}
      aria-label={ariaLabel ?? label}
      aria-pressed={active ? true : undefined}
      aria-describedby={isTooltipActive && ctx ? ctx.tooltipId : undefined}
      onClick={onClick}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={`inline-flex size-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-[background-color,color,transform] duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40 motion-safe:active:scale-[0.96] ${
        active
          ? "bg-muted text-foreground ring-1 ring-inset ring-border/80"
          : ""
      } ${className}`}
    >
      {children}
    </button>
  );
}
