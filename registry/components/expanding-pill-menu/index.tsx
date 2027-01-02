"use client";

import * as React from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from "motion/react";

export interface PillMenuTab {
  value: string;
  label: React.ReactNode;
  icon?: React.ReactNode;
}

export interface PillMenuLink {
  id: string;
  label: string;
  description?: string;
  badge?: string;
  href?: string;
  icon?: React.ReactNode;
}

export interface PillMenuGroup {
  id: string;
  heading: string;
  items: PillMenuLink[];
}

export interface ExpandingPillMenuLabels {
  nav: string;
  openMenu: string;
  closeMenu: string;
  menuPanel: string;
}

export interface ExpandingPillMenuProps {
  /** Primary compact tabs shown inside the top capsule bar */
  tabs: PillMenuTab[];
  /** Multi-column navigation groups revealed when expanded */
  groups: PillMenuGroup[];
  /** Controlled active tab value */
  activeTab?: string;
  /** Uncontrolled initial active tab */
  defaultActiveTab?: string;
  /** Fired when active tab changes */
  onActiveTabChange?: (value: string) => void;
  /** Controlled open state */
  open?: boolean;
  /** Uncontrolled initial open state */
  defaultOpen?: boolean;
  /** Fired when open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Fired when any grouped navigation link is selected */
  onSelectItem?: (item: PillMenuLink, group: PillMenuGroup) => void;
  /** Optional leading brand badge or mark */
  brand?: React.ReactNode;
  /** Optional subtle footer note inside the expanded panel */
  footer?: React.ReactNode;
  /** Collapse automatically after clicking a panel item */
  closeOnSelect?: boolean;
  /** Accessible labels override */
  labels?: Partial<ExpandingPillMenuLabels>;
  className?: string;
}

const DEFAULT_LABELS: ExpandingPillMenuLabels = {
  nav: "胶囊导航菜单",
  openMenu: "展开导航菜单",
  closeMenu: "收起导航菜单",
  menuPanel: "导航分组面板",
};

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_IN: [number, number, number, number] = [0.4, 0, 1, 1];
const SHELL_SPRING = { type: "spring" as const, stiffness: 430, damping: 34, mass: 0.85 };
const TAB_SPRING = { type: "spring" as const, stiffness: 460, damping: 34 };
const BAR_HEIGHT = 44;
const EXPANDED_MAX_WIDTH = 448;

export function ExpandingPillMenu({
  tabs,
  groups,
  activeTab,
  defaultActiveTab,
  onActiveTabChange,
  open,
  defaultOpen = false,
  onOpenChange,
  onSelectItem,
  brand,
  footer,
  closeOnSelect = true,
  labels,
  className = "",
}: ExpandingPillMenuProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const reduced = Boolean(useReducedMotion());
  const panelId = React.useId();

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isOpenControlled = open !== undefined;
  const isOpen = isOpenControlled ? open : uncontrolledOpen;

  const [uncontrolledTab, setUncontrolledTab] = React.useState(
    defaultActiveTab ?? tabs[0]?.value ?? "",
  );
  const isTabControlled = activeTab !== undefined;
  const currentTab = isTabControlled ? activeTab : uncontrolledTab;

  const hostRef = React.useRef<HTMLDivElement | null>(null);
  const shellRef = React.useRef<HTMLDivElement | null>(null);
  const barMeasureRef = React.useRef<HTMLDivElement | null>(null);
  const panelMeasureRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const tabListRef = React.useRef<HTMLDivElement | null>(null);
  const tabRefs = React.useRef(new Map<string, HTMLButtonElement>());

  const [hostWidth, setHostWidth] = React.useState(EXPANDED_MAX_WIDTH);
  const [hoveredTab, setHoveredTab] = React.useState<string | null>(null);
  const [indicator, setIndicator] = React.useState<{ x: number; width: number; ready: boolean }>({
    x: 0,
    width: 0,
    ready: false,
  });

  const shellWidth = useMotionValue(0);
  const shellHeight = useMotionValue(BAR_HEIGHT);
  const hasMeasuredShell = React.useRef(false);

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

  const selectTab = React.useCallback(
    (value: string) => {
      if (!isTabControlled) setUncontrolledTab(value);
      onActiveTabChange?.(value);
    },
    [isTabControlled, onActiveTabChange],
  );

  // Measure host container width so expanded & collapsed states never overflow at 320px
  React.useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const syncHost = () => {
      const w = Math.floor(host.clientWidth);
      if (w > 0) setHostWidth(w);
    };
    syncHost();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(syncHost);
    ro.observe(host);
    return () => ro.disconnect();
  }, []);

  // Measure active tab pill geometry relative to tablist
  const syncActivePill = React.useCallback(() => {
    const listEl = tabListRef.current;
    const btnEl = tabRefs.current.get(currentTab);
    if (!listEl || !btnEl) return;
    const listRect = listEl.getBoundingClientRect();
    const btnRect = btnEl.getBoundingClientRect();
    setIndicator({
      x: btnRect.left - listRect.left,
      width: btnRect.width,
      ready: true,
    });
  }, [currentTab]);

  React.useLayoutEffect(() => {
    syncActivePill();
    const listEl = tabListRef.current;
    if (!listEl || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(syncActivePill);
    ro.observe(listEl);
    return () => ro.disconnect();
  }, [syncActivePill, tabs, hostWidth]);

  // Measure real content width & height via ResizeObserver (never scale text!)
  const syncShellDimensions = React.useCallback(() => {
    const barEl = barMeasureRef.current;
    if (!barEl) return;
    // Left brand+tabs width + divider/trigger/padding allowance (58px)
    const naturalBarW = Math.ceil(barEl.scrollWidth) + 58;
    const clampedBarW = Math.min(hostWidth, Math.max(176, naturalBarW));
    const expandedTargetW = Math.min(hostWidth, Math.max(clampedBarW, EXPANDED_MAX_WIDTH));
    const panelH = isOpen && panelMeasureRef.current ? Math.ceil(panelMeasureRef.current.offsetHeight) : 0;

    const targetW = isOpen ? expandedTargetW : clampedBarW;
    const targetH = BAR_HEIGHT + panelH;

    if (!hasMeasuredShell.current || reduced) {
      shellWidth.jump(targetW);
      shellHeight.jump(targetH);
      hasMeasuredShell.current = true;
    } else {
      animate(shellWidth, targetW, SHELL_SPRING);
      animate(shellHeight, targetH, SHELL_SPRING);
    }
  }, [hostWidth, isOpen, reduced, shellHeight, shellWidth]);

  React.useLayoutEffect(() => {
    syncShellDimensions();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(syncShellDimensions);
    if (barMeasureRef.current) ro.observe(barMeasureRef.current);
    if (panelMeasureRef.current) ro.observe(panelMeasureRef.current);
    return () => ro.disconnect();
  }, [syncShellDimensions, isOpen, groups, tabs]);

  // Outside click and Escape collapse with focus restoration
  React.useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (shellRef.current && target && !shellRef.current.contains(target)) {
        setOpenState(false, false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpenState(false, true);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, setOpenState]);

  const handleTabKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (!tabs.length) return;
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const nextTab = tabs[nextIndex];
    if (!nextTab) return;
    selectTab(nextTab.value);
    tabRefs.current.get(nextTab.value)?.focus();
  };

  const expandedPanelWidth = Math.min(hostWidth, EXPANDED_MAX_WIDTH);
  const useTwoColumns = expandedPanelWidth >= 340 && groups.length > 1;

  return (
    <div ref={hostRef} className={`flex w-full max-w-full min-w-0 justify-center ${className}`}>
      <motion.nav
        ref={shellRef}
        aria-label={text.nav}
        style={{
          width: hasMeasuredShell.current ? shellWidth : "auto",
          height: shellHeight,
        }}
        animate={{ borderRadius: isOpen ? 20 : 22 }}
        transition={reduced ? { duration: 0 } : { duration: 0.24, ease: EASE_OUT }}
        className="relative max-w-full overflow-hidden border border-border/80 bg-card text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.05),0_8px_28px_rgba(0,0,0,0.08)] dark:border-border/70 dark:shadow-[0_1px_2px_rgba(0,0,0,0.45),0_10px_30px_rgba(0,0,0,0.42)]"
      >
        {/* Top capsule bar — fixed height, never scaled */}
        <div className="flex h-11 w-full items-center justify-between gap-1 px-1.5">
          <div
            ref={barMeasureRef}
            className="flex min-w-0 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            onPointerLeave={() => setHoveredTab(null)}
          >
            {brand && (
              <div className="mr-0.5 flex shrink-0 items-center pl-1.5 pr-1 text-foreground">
                {brand}
              </div>
            )}

            <div
              ref={tabListRef}
              role="tablist"
              aria-label={text.nav}
              className="relative flex shrink-0 items-center gap-0.5"
            >
              {indicator.ready && (
                <motion.span
                  aria-hidden="true"
                  initial={false}
                  animate={{ x: indicator.x, width: indicator.width }}
                  transition={reduced ? { duration: 0 } : TAB_SPRING}
                  className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-foreground"
                />
              )}

              {tabs.map((tab, idx) => {
                const selected = tab.value === currentTab;
                const hovered = hoveredTab === tab.value && !selected;
                return (
                  <button
                    key={tab.value}
                    ref={(node) => {
                      if (node) tabRefs.current.set(tab.value, node);
                      else tabRefs.current.delete(tab.value);
                    }}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => selectTab(tab.value)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    onPointerEnter={() => setHoveredTab(tab.value)}
                    className={[
                      "relative z-10 inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[13px] font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]",
                      selected
                        ? "text-background"
                        : hovered
                          ? "bg-muted text-foreground"
                          : "text-muted-foreground hover:text-foreground",
                    ].join(" ")}
                  >
                    {tab.icon && <span className="inline-flex shrink-0 [&>svg]:size-3.5">{tab.icon}</span>}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <span className="h-4 w-px shrink-0 bg-border/80" aria-hidden="true" />

            {/* Trigger button (+ rotates cleanly into ×) */}
            <button
              ref={triggerRef}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              aria-label={isOpen ? text.closeMenu : text.openMenu}
              onClick={() => setOpenState(!isOpen, false)}
              className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.95]"
            >
              <motion.span
                animate={{ rotate: isOpen ? 45 : 0 }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : isOpen
                      ? { duration: 0.24, ease: EASE_OUT }
                      : { duration: 0.16, ease: EASE_IN }
                }
                className="inline-flex items-center justify-center"
              >
                <Plus className="size-4" strokeWidth={2} />
              </motion.span>
            </button>
          </div>
        </div>

        {/* Expanded grouped navigation panel */}
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              id={panelId}
              ref={panelMeasureRef}
              role="region"
              aria-label={text.menuPanel}
              style={{ width: expandedPanelWidth }}
              initial={reduced ? false : { opacity: 0, y: -4 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: reduced ? { duration: 0 } : { duration: 0.24, ease: EASE_OUT, delay: 0.04 },
              }}
              exit={{
                opacity: 0,
                y: -3,
                transition: reduced ? { duration: 0 } : { duration: 0.14, ease: EASE_IN },
              }}
              className="border-t border-border/70 px-3 pb-3 pt-2.5"
            >
              <div
                className={
                  useTwoColumns
                    ? "grid grid-cols-2 gap-x-3 gap-y-2.5"
                    : "grid grid-cols-1 gap-y-2.5"
                }
              >
                {groups.map((group, groupIdx) => (
                  <div key={group.id} className="min-w-0">
                    <p className="mb-1 px-2 font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                      {group.heading}
                    </p>
                    <ul className="space-y-0.5">
                      {group.items.map((item, itemIdx) => {
                        const staggerDelay = reduced ? 0 : 0.03 + (groupIdx * 2 + itemIdx) * 0.025;
                        const content = (
                          <>
                            <span className="flex min-w-0 items-center gap-2">
                              {item.icon && (
                                <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-lg bg-muted/80 text-muted-foreground transition-colors group-hover/item:text-foreground [&>svg]:size-3.5">
                                  {item.icon}
                                </span>
                              )}
                              <span className="min-w-0 truncate">
                                <span className="block truncate text-[13px] font-medium text-foreground">
                                  {item.label}
                                </span>
                                {item.description && (
                                  <span className="block truncate text-[11px] text-muted-foreground">
                                    {item.description}
                                  </span>
                                )}
                              </span>
                            </span>
                            <span className="ml-2 flex shrink-0 items-center gap-1">
                              {item.badge && (
                                <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-muted-foreground">
                                  {item.badge}
                                </span>
                              )}
                              <ArrowUpRight className="size-3.5 text-muted-foreground opacity-0 transition-opacity duration-150 group-hover/item:opacity-100 group-focus-visible/item:opacity-100" />
                            </span>
                          </>
                        );

                        const itemClass =
                          "group/item flex min-h-8 w-full cursor-pointer items-center justify-between rounded-xl px-2 py-1.5 text-left transition-colors duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]";

                        return (
                          <motion.li
                            key={item.id}
                            initial={reduced ? false : { opacity: 0, y: 5 }}
                            animate={{
                              opacity: 1,
                              y: 0,
                              transition: reduced
                                ? { duration: 0 }
                                : { duration: 0.22, ease: EASE_OUT, delay: staggerDelay },
                            }}
                          >
                            {item.href ? (
                              <a
                                href={item.href}
                                onClick={(event) => {
                                  if (onSelectItem) {
                                    event.preventDefault();
                                    onSelectItem(item, group);
                                  }
                                  if (closeOnSelect) setOpenState(false, true);
                                }}
                                className={itemClass}
                              >
                                {content}
                              </a>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  onSelectItem?.(item, group);
                                  if (closeOnSelect) setOpenState(false, true);
                                }}
                                className={itemClass}
                              >
                                {content}
                              </button>
                            )}
                          </motion.li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>

              {footer && (
                <div className="mt-2.5 flex items-center justify-between border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
                  {footer}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>
    </div>
  );
}

export default ExpandingPillMenu;
