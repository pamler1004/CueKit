"use client";

import { ArrowUpRight, Globe2 } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";

export interface CitationReference {
  id: string;
  number: number;
  title: string;
  url: string;
  domain?: string;
  icon?: ReactNode;
  quote?: string;
  relevance?: number;
}

export type CitationPart = string | CitationReference;

export interface CitationPopoverLabels {
  citation: string;
  relevance: string;
  openSource: string;
}

export interface CitationPopoverProps {
  parts: readonly CitationPart[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (citationId: string | null) => void;
  labels?: Partial<CitationPopoverLabels>;
}

const LABELS: CitationPopoverLabels = {
  citation: "Citation",
  relevance: "Relevance",
  openSource: "Open source",
};
const HOVER_GRACE_MS = 180;
const VIEWPORT_MARGIN = 8;

function parseSource(url: string) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed : null;
  } catch {
    return null;
  }
}

function CitationBadge({
  source, open, request, labels,
}: {
  source: CitationReference;
  open: boolean;
  request: (id: string | null) => void;
  labels: CitationPopoverLabels;
}) {
  const id = useId();
  const wrapper = useRef<HTMLSpanElement>(null);
  const badge = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLSpanElement>(null);
  const sourceLink = useRef<HTMLAnchorElement>(null);
  const leaveTimer = useRef<number | undefined>(undefined);
  const pointerWithin = useRef(false);
  const skipFocus = useRef(false);
  const requestRef = useRef(request);
  const url = parseSource(source.url);
  const domain = source.domain ?? url?.hostname;
  const score = source.relevance !== undefined && Number.isFinite(source.relevance)
    ? Math.round(Math.max(0, Math.min(1, source.relevance)) * 100)
    : null;

  useLayoutEffect(() => { requestRef.current = request; }, [request]);

  useLayoutEffect(() => {
    const trigger = badge.current;
    const popover = panel.current;
    if (!trigger || !popover) return;
    const native = typeof popover.showPopover === "function";
    if (!open) {
      if (native && popover.matches(":popover-open")) popover.hidePopover();
      if (!native) popover.hidden = true;
      return;
    }
    if (native) {
      if (!popover.matches(":popover-open")) popover.showPopover();
    } else popover.hidden = false;

    let frame = 0;
    function position() {
      if (!trigger || !popover) return;
      const anchor = trigger.getBoundingClientRect();
      const { clientWidth, clientHeight } = document.documentElement;
      const { offsetWidth: width, offsetHeight: height } = popover;
      const below = clientHeight - anchor.bottom;
      const above = anchor.top;
      const alignAbove = below < height + VIEWPORT_MARGIN && above > below;
      const left = anchor.left + (anchor.width - width) / 2;
      const top = alignAbove ? anchor.top - height : anchor.bottom;
      popover.dataset.side = alignAbove ? "top" : "bottom";
      popover.style.left = `${Math.max(VIEWPORT_MARGIN, Math.min(left, clientWidth - width - VIEWPORT_MARGIN))}px`;
      popover.style.top = `${Math.max(VIEWPORT_MARGIN, Math.min(top, clientHeight - height - VIEWPORT_MARGIN))}px`;
    }

    function schedulePosition() {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(position);
    }

    position();
    const observer = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(schedulePosition);
    observer?.observe(popover);
    observer?.observe(trigger);
    window.addEventListener("resize", schedulePosition);
    window.addEventListener("scroll", schedulePosition, true);

    return () => {
      observer?.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedulePosition);
      window.removeEventListener("scroll", schedulePosition, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function outside(event: globalThis.PointerEvent) {
      if (!(event.target instanceof Node) || wrapper.current?.contains(event.target)) return;
      window.clearTimeout(leaveTimer.current);
      requestRef.current(null);
    }

    function escape(event: globalThis.KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      window.clearTimeout(leaveTimer.current);
      if (wrapper.current?.contains(document.activeElement) && document.activeElement !== badge.current) {
        skipFocus.current = true;
        badge.current?.focus({ preventScroll: true });
        skipFocus.current = false;
      }
      requestRef.current(null);
    }

    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      window.clearTimeout(leaveTimer.current);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  function openBadge() {
    window.clearTimeout(leaveTimer.current);
    if (!open) request(source.id);
  }

  function scheduleClose() {
    window.clearTimeout(leaveTimer.current);
    if (!open) return;
    leaveTimer.current = window.setTimeout(() => {
      if (!pointerWithin.current && !wrapper.current?.contains(document.activeElement)) requestRef.current(null);
    }, HOVER_GRACE_MS);
  }

  return (
    <span
      ref={wrapper}
      className="inline"
      onPointerEnter={(event) => {
        if (event.pointerType === "touch") return;
        pointerWithin.current = true;
        openBadge();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "touch") return;
        pointerWithin.current = false;
        scheduleClose();
      }}
      onBlur={(event) => {
        if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) scheduleClose();
      }}
    >
      <button
        ref={badge}
        type="button"
        aria-label={`${labels.citation} ${source.number}. ${source.title}`}
        aria-expanded={open}
        aria-controls={id}
        onFocus={() => { if (!skipFocus.current) openBadge(); }}
        onClick={openBadge}
        onKeyDown={(event) => {
          if ((event.key !== "ArrowDown" && (event.key !== "Tab" || event.shiftKey)) || !open || !sourceLink.current) return;
          event.preventDefault();
          sourceLink.current.focus({ preventScroll: true });
        }}
        className={`mx-0.5 inline-flex h-7 min-w-7 -translate-y-0.5 items-center justify-center rounded-md border border-border px-1 align-middle font-mono text-[11px] leading-none font-medium tabular-nums text-foreground outline-none hover:bg-muted hover:ring-1 hover:ring-inset hover:ring-border/70 focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-[background-color,translate] motion-safe:duration-150 motion-safe:active:translate-y-0 ${open ? "bg-muted ring-1 ring-inset ring-border/70" : "bg-card"}`}
      >
        [{source.number}]
      </button>
      <span
        ref={panel}
        id={id}
        popover="manual"
        data-active={open}
        inert={!open}
        role="group"
        aria-label={source.title}
        className="fixed inset-auto z-50 m-0 w-[min(17rem,calc(100vw_-_1rem))] max-w-none overflow-visible border-0 bg-transparent p-0 font-sans text-foreground data-[active=false]:pointer-events-none data-[side=top]:pb-1.5 data-[side=bottom]:pt-1.5 motion-safe:transition-[opacity,translate,overlay,display] motion-safe:[transition-behavior:allow-discrete] motion-safe:data-[active=true]:duration-[220ms] motion-safe:data-[active=true]:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:data-[active=false]:duration-[150ms] motion-safe:data-[active=false]:ease-[cubic-bezier(0.4,0,1,1)] motion-safe:data-[active=false]:translate-y-1 motion-safe:data-[active=false]:opacity-0 motion-safe:starting:translate-y-1 motion-safe:starting:opacity-0"
      >
        <span className="block rounded-2xl border border-border bg-card/95 p-3 shadow-[0_8px_28px_rgba(0,0,0,0.15)] backdrop-blur-md">
          <span className="flex items-center gap-2.5">
            <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-muted text-muted-foreground [&_img]:size-4 [&_svg]:size-4">
              {source.icon ?? <Globe2 />}
            </span>
            <span className="min-w-0 flex-1">
              {domain && <span className="block truncate text-[11px] leading-4 text-muted-foreground">{domain}</span>}
              <span className="block truncate text-[13px] leading-4 font-medium">{source.title}</span>
            </span>
          </span>
          {source.quote && (
            <span className="mt-2.5 block rounded-lg border border-border bg-muted/70 px-2.5 py-2">
              <q className="line-clamp-3 text-[12px] leading-[1.5] text-foreground [overflow-wrap:anywhere]">{source.quote}</q>
            </span>
          )}
          {(score !== null || url) && (
            <span className="mt-2 flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
              {score !== null && (
                <span className="flex items-baseline gap-1.5 text-[11px] text-muted-foreground">
                  {labels.relevance}<span className="font-mono tabular-nums text-foreground">{score}%</span>
                </span>
              )}
              {url && (
                <a
                  ref={sourceLink}
                  href={url.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${labels.openSource}. ${source.title}`}
                  className="ml-auto inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-[13px] leading-4 text-foreground outline-none hover:bg-muted hover:ring-1 hover:ring-inset hover:ring-border/70 focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {labels.openSource}<ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0" />
                </a>
              )}
            </span>
          )}
        </span>
      </span>
    </span>
  );
}

export function CitationPopover({
  parts,
  value,
  defaultValue = null,
  onValueChange,
  labels: customLabels,
}: CitationPopoverProps) {
  const [localValue, setLocalValue] = useState(defaultValue);
  const active = value === undefined ? localValue : value;
  const labels = { ...LABELS, ...customLabels };

  function request(id: string | null) {
    if (id === active) return;
    if (value === undefined) setLocalValue(id);
    onValueChange?.(id);
  }

  return (
    <p className="text-[14px] leading-[1.95] text-foreground">
      {parts.map((part) => typeof part === "string" ? part :
        <CitationBadge key={part.id} source={part} labels={labels} open={part.id === active} request={request} />
      )}
    </p>
  );
}
