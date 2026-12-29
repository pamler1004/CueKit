"use client";

import * as React from "react";
import { motion, useReducedMotion, type Transition } from "motion/react";
import { ArrowUpRight, ChevronDown, ShieldCheck } from "lucide-react";

export interface SourceItem {
  id: string;
  title: string;
  domain: string;
  /** Only absolute http(s) URLs become links. */
  url?: string;
  excerpt?: string;
  /** Normalized relevance 0–1, rendered as a rounded percentage. */
  relevance?: number;
  /** Shows the tiny verified indicator on the card. */
  verified?: boolean;
  /** Overrides the monogram derived from the domain. */
  monogram?: string;
}

/** Built-in UI copy (visible text + assistive labels). Override every key to localize. */
export interface SourceStackPillLabels {
  /** Unit rendered after the tabular count, e.g. "处来源" or "sources". */
  sourceUnit: string;
  /** Accessible name of the trigger. */
  sources: (count: number) => string;
  /** Heading of the source panel. */
  sourcesTitle: string;
  /** Label in front of the relevance score. */
  match: string;
  verified: string;
  /** Accessible name of each source link. */
  openSource: string;
}

export interface SourceStackPillProps {
  sources: readonly SourceItem[];
  /** Monogram badges shown before the "+n" overflow badge. */
  maxMonograms?: number;
  /** Controlled open state. Omit to let the pill manage its own state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  labels?: Partial<SourceStackPillLabels>;
  className?: string;
}

const DEFAULT_LABELS: SourceStackPillLabels = {
  sourceUnit: "处来源",
  sources: (count) => `查看 ${count} 处来源`,
  sourcesTitle: "来源",
  match: "匹配",
  verified: "已核实",
  openSource: "打开来源",
};

const BADGE_PX = 24;
const STACK_STEP_PX = 5;
const FAN_STEP_PX = 22;
const VIEWPORT_MARGIN = 8;
/** Fan-out glides open on a fast-damped spring and snaps back about a third faster. */
const OPEN_SPRING: Transition = { type: "spring", stiffness: 440, damping: 33 };
const CLOSE: Transition = { duration: 0.15, ease: [0.4, 0, 1, 1] };
const NOTHING: Transition = { duration: 0 };

function safeUrl(url: string | undefined) {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : undefined;
  } catch {
    return undefined;
  }
}

function monogramOf(source: SourceItem) {
  if (source.monogram) return source.monogram.slice(0, 2);
  const label = source.domain.replace(/^www\./, "").trim();
  return (label.charAt(0) || "·").toUpperCase();
}

export function SourceStackPill({
  sources,
  maxMonograms = 3,
  open,
  defaultOpen = false,
  onOpenChange,
  labels,
  className = "",
}: SourceStackPillProps) {
  const t = { ...DEFAULT_LABELS, ...labels };
  const [localOpen, setLocalOpen] = React.useState(defaultOpen);
  const isOpen = open === undefined ? localOpen : open;
  const [hovered, setHovered] = React.useState(false);
  const reduced = Boolean(useReducedMotion());

  const wrapperRef = React.useRef<HTMLDivElement>(null);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const firstItemRef = React.useRef<HTMLElement | null>(null);
  const setFirstItem = (node: HTMLElement | null) => {
    firstItemRef.current = node;
  };
  const panelId = React.useId();

  const request = (next: boolean) => {
    if (next === isOpen) return;
    if (open === undefined) setLocalOpen(next);
    onOpenChange?.(next);
  };
  const requestRef = React.useRef(request);
  React.useLayoutEffect(() => {
    requestRef.current = request;
  }, [request]);

  // The panel lives in the top layer so ancestor overflow clipping cannot trap it.
  React.useLayoutEffect(() => {
    const trigger = buttonRef.current;
    const panel = panelRef.current;
    if (!trigger || !panel) return;
    const native = typeof panel.showPopover === "function";
    if (!isOpen) {
      if (native && panel.matches(":popover-open")) panel.hidePopover();
      if (!native) panel.hidden = true;
      return;
    }
    if (native) {
      if (!panel.matches(":popover-open")) panel.showPopover();
    } else panel.hidden = false;

    let frame = 0;
    const position = () => {
      if (!trigger || !panel) return;
      const anchor = trigger.getBoundingClientRect();
      const { clientWidth, clientHeight } = document.documentElement;
      const { offsetWidth: width, offsetHeight: height } = panel;
      const below = clientHeight - anchor.bottom;
      const above = anchor.top;
      const alignAbove = below < height + VIEWPORT_MARGIN && above > below;
      const left = anchor.left + (anchor.width - width) / 2;
      const top = alignAbove ? anchor.top - height : anchor.bottom;
      panel.dataset.side = alignAbove ? "top" : "bottom";
      panel.style.left = `${Math.max(VIEWPORT_MARGIN, Math.min(left, clientWidth - width - VIEWPORT_MARGIN))}px`;
      panel.style.top = `${Math.max(VIEWPORT_MARGIN, Math.min(top, clientHeight - height - VIEWPORT_MARGIN))}px`;
    };
    const schedulePosition = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(position);
    };

    position();
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(schedulePosition);
    observer?.observe(panel);
    observer?.observe(trigger);
    window.addEventListener("resize", schedulePosition);
    window.addEventListener("scroll", schedulePosition, true);

    return () => {
      observer?.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedulePosition);
      window.removeEventListener("scroll", schedulePosition, true);
    };
  }, [isOpen]);

  // Outside press and Escape close; keyboard users land back on the trigger.
  React.useEffect(() => {
    if (!isOpen) return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && wrapperRef.current?.contains(event.target)) return;
      requestRef.current(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      const active = document.activeElement;
      if (active instanceof Node && wrapperRef.current?.contains(active) && active !== buttonRef.current) {
        buttonRef.current?.focus({ preventScroll: true });
      }
      requestRef.current(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [isOpen]);

  const expanded = isOpen || hovered;
  const fan: Transition = reduced ? NOTHING : OPEN_SPRING;
  const collapse: Transition = reduced ? NOTHING : CLOSE;
  const fanTransition = expanded ? fan : collapse;

  const monograms = sources.slice(0, Math.max(1, maxMonograms));
  const overflow = sources.length - monograms.length;
  const badges: Array<{ key: string; text: string }> = [
    ...monograms.map((source) => ({ key: source.id, text: monogramOf(source) })),
    ...(overflow > 0 ? [{ key: "overflow", text: `+${overflow}` }] : []),
  ];
  const step = expanded ? FAN_STEP_PX : STACK_STEP_PX;
  const stackWidth = BADGE_PX + step * Math.max(0, badges.length - 1);

  return (
    <div
      ref={wrapperRef}
      onPointerEnter={(event) => {
        if (event.pointerType === "touch") return;
        setHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "touch") return;
        setHovered(false);
      }}
      className={["relative inline-flex max-w-full", className].filter(Boolean).join(" ")}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={t.sources(sources.length)}
        onClick={() => request(!isOpen)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" || !isOpen || !firstItemRef.current) return;
          event.preventDefault();
          firstItemRef.current?.focus({ preventScroll: true });
        }}
        className={[
          "inline-flex h-8 max-w-full cursor-pointer items-center gap-2 rounded-full pr-3.5 pl-1.5 text-[13px] text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] ring-1 ring-inset transition-[background-color,box-shadow] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]",
          isOpen ? "bg-muted ring-foreground/[0.14]" : "bg-card ring-foreground/[0.08] hover:bg-muted/60",
        ].join(" ")}
      >
        {/* Badges only translate and the track only changes measured width: no text is ever scaled. */}
        <motion.span
          aria-hidden="true"
          initial={false}
          animate={{ width: stackWidth }}
          transition={fanTransition}
          className="relative block h-6 shrink-0"
          style={{ width: BADGE_PX + STACK_STEP_PX * Math.max(0, badges.length - 1) }}
        >
          {badges.map((badge, index) => (
            <motion.span
              key={badge.key}
              initial={false}
              animate={{ x: index * step }}
              transition={fanTransition}
              style={{ zIndex: badges.length - index }}
              className="absolute top-0 left-0 flex size-6 items-center justify-center rounded-full bg-muted font-mono text-[10.5px] font-semibold uppercase text-foreground/80 ring-2 ring-card select-none"
            >
              {badge.text}
            </motion.span>
          ))}
        </motion.span>
        <span className="whitespace-nowrap">
          <span className="font-mono tabular-nums">{sources.length}</span> {t.sourceUnit}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={["size-3.5 text-muted-foreground transition-transform duration-200", isOpen ? "rotate-180" : ""].join(" ")}
        />
      </button>

      <div
        ref={panelRef}
        id={panelId}
        popover="manual"
        data-active={isOpen}
        inert={!isOpen}
        role="dialog"
        aria-label={t.sourcesTitle}
        onToggle={(event: React.ToggleEvent<HTMLDivElement>) => {
          // Keep React state honest if the browser hides the popover on its own.
          if (event.newState === "closed") requestRef.current(false);
        }}
        className="fixed inset-auto z-50 m-0 w-[min(20rem,calc(100vw_-_1rem))] max-w-none overflow-visible border-0 bg-transparent p-0 font-sans text-foreground data-[active=false]:pointer-events-none data-[side=top]:pb-1.5 data-[side=bottom]:pt-1.5 motion-safe:transition-[opacity,translate,overlay,display] motion-safe:[transition-behavior:allow-discrete] motion-safe:data-[active=true]:duration-[220ms] motion-safe:data-[active=true]:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:data-[active=false]:duration-[140ms] motion-safe:data-[active=false]:ease-[cubic-bezier(0.4,0,1,1)] motion-safe:data-[active=false]:translate-y-1 motion-safe:data-[active=false]:opacity-0 motion-safe:starting:translate-y-1 motion-safe:starting:opacity-0"
      >
        <div className="overflow-hidden rounded-2xl border border-border/80 bg-card/95 shadow-[0_8px_30px_rgba(0,0,0,0.14)] backdrop-blur-md">
          <div className="flex items-center justify-between gap-3 px-3.5 pt-3 pb-2">
            <span className="text-[12px] leading-4 font-medium text-foreground">{t.sourcesTitle}</span>
            <span className="font-mono text-[11px] leading-4 text-muted-foreground tabular-nums">
              {sources.length} {t.sourceUnit}
            </span>
          </div>
          <ul className="m-0 max-h-[min(50vh,22rem)] list-none overflow-y-auto p-1.5 pt-0.5">
            {sources.map((source, index) => {
              const href = safeUrl(source.url);
              const score =
                source.relevance !== undefined && Number.isFinite(source.relevance)
                  ? Math.round(Math.max(0, Math.min(1, source.relevance)) * 100)
                  : null;
              const body = (
                <>
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted font-mono text-[11px] font-semibold uppercase text-foreground/80"
                  >
                    {monogramOf(source)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-3">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-mono text-[11px] leading-4 text-muted-foreground">{source.domain}</span>
                        <span className="block truncate text-[13px] leading-[1.35] font-medium text-foreground">{source.title}</span>
                      </span>
                      {score !== null && (
                        <span className="shrink-0 pt-0.5 text-[11px] leading-4 text-muted-foreground">
                          {t.match} <span className="font-mono text-foreground tabular-nums">{score}%</span>
                        </span>
                      )}
                    </span>
                    {source.excerpt && (
                      <span className="mt-1.5 line-clamp-2 block rounded-lg bg-muted/60 px-2.5 py-1.5 text-[12px] leading-[1.5] text-muted-foreground [overflow-wrap:anywhere]">
                        {source.excerpt}
                      </span>
                    )}
                    {source.verified && (
                      <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] leading-4 text-emerald-700 dark:text-emerald-400">
                        <ShieldCheck aria-hidden="true" className="size-3" />
                        {t.verified}
                      </span>
                    )}
                  </span>
                </>
              );
              const itemClass =
                "flex gap-2.5 rounded-xl p-2.5 transition-colors duration-150 hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

              return (
                <li key={source.id}>
                  {href ? (
                    <a
                      ref={index === 0 ? setFirstItem : undefined}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${t.openSource}: ${source.title}`}
                      className={itemClass}
                    >
                      {body}
                      <ArrowUpRight aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                    </a>
                  ) : (
                    <div ref={index === 0 ? setFirstItem : undefined} tabIndex={-1} className={itemClass}>
                      {body}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
