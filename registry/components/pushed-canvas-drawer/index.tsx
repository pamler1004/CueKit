"use client";

import * as React from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export interface PushedDrawerItem {
  id: string;
  label: string;
  description?: string;
  meta?: string;
  icon?: React.ReactNode;
}

export interface PushedCanvasDrawerLabels {
  nav: string;
  openMenu: string;
  closeMenu: string;
  returnToCanvas: string;
  menuHeading: string;
}

export interface PushedCanvasDrawerProps {
  /** Navigation items displayed in the revealed panel */
  items: PushedDrawerItem[];
  /** Direction the canvas moves to expose the drawer */
  direction?: "side" | "top";
  /** Controlled active route id */
  value?: string;
  /** Uncontrolled initial active route id */
  defaultValue?: string;
  /** Fired when a route is selected */
  onValueChange?: (id: string) => void;
  /** Controlled open state */
  open?: boolean;
  /** Uncontrolled initial open state */
  defaultOpen?: boolean;
  /** Fired when open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Close drawer automatically after selecting a route */
  closeOnSelect?: boolean;
  /** Optional header brand/title on the pushed canvas bar */
  brand?: React.ReactNode;
  /** Optional trailing slot on the canvas header bar */
  headerEnd?: React.ReactNode;
  /** Optional footer text in the navigation panel */
  drawerFooter?: React.ReactNode;
  /** Main canvas stage content */
  children: React.ReactNode;
  /** Accessible labels override */
  labels?: Partial<PushedCanvasDrawerLabels>;
  className?: string;
}

const DEFAULT_LABELS: PushedCanvasDrawerLabels = {
  nav: "画布导航菜单",
  openMenu: "打开导航抽屉",
  closeMenu: "关闭导航抽屉",
  returnToCanvas: "点击返回主画布",
  menuHeading: "导览目录",
};

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_IN: [number, number, number, number] = [0.4, 0, 1, 1];

export function PushedCanvasDrawer({
  items,
  direction = "side",
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  closeOnSelect = true,
  brand,
  headerEnd,
  drawerFooter,
  children,
  labels,
  className = "",
}: PushedCanvasDrawerProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const reduced = Boolean(useReducedMotion());
  const navId = React.useId();

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpenControlled = open !== undefined;
  const isOpen = isOpenControlled ? open : uncontrolledOpen;

  const [uncontrolledValue, setUncontrolledValue] = React.useState(
    defaultValue ?? items[0]?.id ?? "",
  );
  const isValueControlled = value !== undefined;
  const currentId = isValueControlled ? value : uncontrolledValue;

  const stageRef = React.useRef<HTMLDivElement | null>(null);
  const topPanelRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const itemRefs = React.useRef(new Map<string, HTMLButtonElement>());

  const [stageWidth, setStageWidth] = React.useState(520);
  const [topPanelHeight, setTopPanelHeight] = React.useState(148);

  const setOpenState = React.useCallback(
    (next: boolean, restoreFocus = false) => {
      if (!isOpenControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
      if (!next && restoreFocus) {
        requestAnimationFrame(() => triggerRef.current?.focus());
      }
    },
    [isOpenControlled, onOpenChange],
  );

  const selectItem = React.useCallback(
    (id: string) => {
      if (!isValueControlled) setUncontrolledValue(id);
      onValueChange?.(id);
      if (closeOnSelect) setOpenState(false, true);
    },
    [closeOnSelect, isValueControlled, onValueChange, setOpenState],
  );

  React.useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const sync = () => {
      const w = Math.floor(el.clientWidth);
      if (w > 0) setStageWidth(w);
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  React.useLayoutEffect(() => {
    if (direction !== "top") return;
    const el = topPanelRef.current;
    if (!el) return;
    const sync = () => {
      const h = Math.ceil(el.offsetHeight);
      if (h > 0) setTopPanelHeight(h);
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [direction, items, stageWidth]);

  // Escape collapses drawer & restores focus to trigger
  React.useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpenState(false, true);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, setOpenState]);

  // Focus active nav link softly when opened via keyboard
  const handleItemKeyDown = (event: React.KeyboardEvent, idx: number) => {
    if (!items.length) return;
    const isTop = direction === "top";
    let nextIdx: number | null = null;
    if ((!isTop && event.key === "ArrowDown") || (isTop && event.key === "ArrowRight")) {
      nextIdx = (idx + 1) % items.length;
    } else if ((!isTop && event.key === "ArrowUp") || (isTop && event.key === "ArrowLeft")) {
      nextIdx = (idx - 1 + items.length) % items.length;
    } else if (event.key === "Home") {
      nextIdx = 0;
    } else if (event.key === "End") {
      nextIdx = items.length - 1;
    }
    if (nextIdx === null) return;
    event.preventDefault();
    const target = items[nextIdx];
    if (target) itemRefs.current.get(target.id)?.focus();
  };

  const sideDrawerWidth = Math.min(228, Math.max(180, Math.round(stageWidth * 0.64)));
  const activeItem = items.find((it) => it.id === currentId);

  const canvasAnimate = isOpen
    ? direction === "side"
      ? { x: sideDrawerWidth, y: 0, scale: reduced ? 1 : 0.945 }
      : { x: 0, y: topPanelHeight, scale: reduced ? 1 : 0.945 }
    : { x: 0, y: 0, scale: 1 };

  const canvasTransition = reduced
    ? { duration: 0 }
    : isOpen
      ? { duration: 0.34, ease: EASE_OUT }
      : { duration: 0.24, ease: EASE_IN };

  return (
    <div
      ref={stageRef}
      className={`relative w-full max-w-full min-w-0 overflow-hidden rounded-2xl border border-border/80 bg-muted/55 text-foreground ${className}`}
    >
      {/* Underlying architectural navigation panel */}
      <nav
        id={navId}
        aria-label={text.nav}
        aria-hidden={!isOpen}
        className={
          direction === "side"
            ? "absolute inset-y-0 left-0 z-0 flex flex-col justify-between px-3 py-3.5"
            : "absolute inset-x-0 top-0 z-0"
        }
        style={direction === "side" ? { width: sideDrawerWidth } : undefined}
      >
        {direction === "side" ? (
          <>
            <div className="min-w-0">
              <div className="mb-2.5 flex items-center justify-between px-2">
                <span className="font-mono text-[10px] font-medium uppercase tracking-[0.09em] text-muted-foreground">
                  {text.menuHeading}
                </span>
                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  aria-label={text.closeMenu}
                  onClick={() => setOpenState(false, true)}
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-background/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.95]"
                >
                  <X className="size-3.5" />
                </button>
              </div>

              <ul className="space-y-1">
                {items.map((item, idx) => {
                  const selected = item.id === currentId;
                  return (
                    <motion.li
                      key={item.id}
                      initial={false}
                      animate={
                        isOpen
                          ? { opacity: 1, x: 0 }
                          : { opacity: 0, x: reduced ? 0 : -10 }
                      }
                      transition={
                        reduced
                          ? { duration: 0 }
                          : isOpen
                            ? { duration: 0.24, ease: EASE_OUT, delay: 0.05 + idx * 0.035 }
                            : { duration: 0.14, ease: EASE_IN }
                      }
                    >
                      <button
                        ref={(node) => {
                          if (node) itemRefs.current.set(item.id, node);
                          else itemRefs.current.delete(item.id);
                        }}
                        type="button"
                        tabIndex={isOpen ? 0 : -1}
                        aria-current={selected ? "page" : undefined}
                        onClick={() => selectItem(item.id)}
                        onKeyDown={(e) => handleItemKeyDown(e, idx)}
                        className={[
                          "group flex min-h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]",
                          selected
                            ? "bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-inset ring-border/75"
                            : "text-muted-foreground hover:bg-background/70 hover:text-foreground",
                        ].join(" ")}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            aria-hidden="true"
                            className={[
                              "size-1.5 shrink-0 rounded-full transition-all duration-150",
                              selected
                                ? "scale-100 bg-foreground"
                                : "scale-75 bg-muted-foreground/35 group-hover:bg-foreground/60",
                            ].join(" ")}
                          />
                          <span className="min-w-0 truncate">
                            <span className="block truncate text-[13px] font-medium">
                              {item.label}
                            </span>
                            {item.description && (
                              <span className="block truncate text-[11px] text-muted-foreground">
                                {item.description}
                              </span>
                            )}
                          </span>
                        </span>
                        {item.meta && (
                          <span className="shrink-0 font-mono text-[10px] tabular-nums text-muted-foreground">
                            {item.meta}
                          </span>
                        )}
                      </button>
                    </motion.li>
                  );
                })}
              </ul>
            </div>

            {drawerFooter && (
              <div className="mt-2 truncate px-2 font-mono text-[11px] text-muted-foreground">
                {drawerFooter}
              </div>
            )}
          </>
        ) : (
          <div ref={topPanelRef} className="px-3 pb-3 pt-3">
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.09em] text-muted-foreground">
                {text.menuHeading}
              </span>
              <button
                type="button"
                tabIndex={isOpen ? 0 : -1}
                aria-label={text.closeMenu}
                onClick={() => setOpenState(false, true)}
                className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-background/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.95]"
              >
                <X className="size-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {items.map((item, idx) => {
                const selected = item.id === currentId;
                return (
                  <motion.button
                    key={item.id}
                    ref={(node) => {
                      if (node) itemRefs.current.set(item.id, node);
                      else itemRefs.current.delete(item.id);
                    }}
                    type="button"
                    tabIndex={isOpen ? 0 : -1}
                    aria-current={selected ? "page" : undefined}
                    initial={false}
                    animate={
                      isOpen
                        ? { opacity: 1, y: 0 }
                        : { opacity: 0, y: reduced ? 0 : -8 }
                    }
                    transition={
                      reduced
                        ? { duration: 0 }
                        : isOpen
                          ? { duration: 0.24, ease: EASE_OUT, delay: 0.04 + idx * 0.035 }
                          : { duration: 0.14, ease: EASE_IN }
                    }
                    onClick={() => selectItem(item.id)}
                    onKeyDown={(e) => handleItemKeyDown(e, idx)}
                    className={[
                      "group flex min-h-16 min-w-0 cursor-pointer flex-col justify-between rounded-xl p-2.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]",
                      selected
                        ? "bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-1 ring-inset ring-border"
                        : "bg-background/65 text-muted-foreground ring-1 ring-inset ring-border/60 hover:bg-card hover:text-foreground",
                    ].join(" ")}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
                        {item.meta ?? String(idx + 1).padStart(2, "0")}
                      </span>
                      <ArrowUpRight className="size-3.5 opacity-60 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
                    </div>
                    <span className="mt-1.5 block truncate text-[12px] font-medium text-foreground">
                      {item.label}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      {/* Main pushed canvas surface */}
      <motion.div
        initial={false}
        animate={canvasAnimate}
        transition={canvasTransition}
        style={{
          transformOrigin: direction === "side" ? "left center" : "center top",
        }}
        className={[
          "relative z-10 flex h-full w-full flex-col overflow-hidden bg-card transition-shadow duration-300",
          isOpen
            ? "rounded-2xl shadow-[-12px_12px_32px_rgba(0,0,0,0.14)] ring-1 ring-border/80 dark:shadow-[-12px_14px_36px_rgba(0,0,0,0.52)]"
            : "rounded-2xl shadow-none",
        ].join(" ")}
      >
        {/* Top bar inside canvas */}
        <header className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/70 px-3">
          <div className="flex min-w-0 items-center gap-2">
            <button
              ref={triggerRef}
              type="button"
              aria-expanded={isOpen}
              aria-controls={navId}
              aria-label={isOpen ? text.closeMenu : text.openMenu}
              onClick={() => setOpenState(!isOpen, false)}
              className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-foreground transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
            >
              {isOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
            <div className="flex min-w-0 items-center gap-2">
              {brand && <span className="shrink-0 text-[13px] font-semibold tracking-tight">{brand}</span>}
              {activeItem && (
                <>
                  {brand && <span className="text-border" aria-hidden="true">/</span>}
                  <span className="truncate text-[13px] text-muted-foreground">{activeItem.label}</span>
                </>
              )}
            </div>
          </div>

          {headerEnd && <div className="flex shrink-0 items-center gap-1.5">{headerEnd}</div>}
        </header>

        {/* Canvas body */}
        <div className="relative flex-1 overflow-hidden">{children}</div>

        {/* Depth scrim overlay when pushed: clicking restores canvas cleanly */}
        <AnimatePresence>
          {isOpen && (
            <motion.button
              type="button"
              aria-label={text.returnToCanvas}
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1, transition: reduced ? { duration: 0 } : { duration: 0.22 } }}
              exit={{ opacity: 0, transition: reduced ? { duration: 0 } : { duration: 0.16 } }}
              onClick={() => setOpenState(false, true)}
              className="absolute inset-0 z-20 cursor-pointer bg-foreground/[0.05] backdrop-blur-[0.5px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring dark:bg-background/35"
            />
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export default PushedCanvasDrawer;
