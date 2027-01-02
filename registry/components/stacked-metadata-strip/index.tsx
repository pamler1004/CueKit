"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronsLeftRight, ChevronsRightLeft } from "lucide-react";

export type MetadataChipTone = "neutral" | "emerald" | "sky" | "amber" | "rose";

export interface MetadataChipItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  tone?: MetadataChipTone;
  mono?: boolean;
  ariaLabel?: string;
}

export interface StackedMetadataStripProps {
  /** Metadata chips rendered in the compact stack */
  items: readonly MetadataChipItem[];
  /** Optional row title displayed alongside the stacked chips */
  title?: string;
  /** Optional short row index or status indicator */
  leading?: React.ReactNode;
  /** Controlled expanded state */
  expanded?: boolean;
  /** Initial expanded state when uncontrolled */
  defaultExpanded?: boolean;
  /** Fired when expanded state changes via hover, focus, or toggle */
  onExpandedChange?: (expanded: boolean) => void;
  /** Fired when a metadata chip is clicked */
  onItemSelect?: (item: MetadataChipItem) => void;
  /** Automatically fan out on pointer hover and keyboard focus-within */
  expandOnHover?: boolean;
  /** Accessible labels for the touch/keyboard expand toggle */
  toggleLabel?: {
    expand: string;
    collapse: string;
  };
  className?: string;
}

const TONE_CLASSES: Record<MetadataChipTone, string> = {
  neutral:
    "border-border bg-card text-foreground hover:bg-muted",
  emerald:
    "border-emerald-500/25 bg-card text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400",
  sky:
    "border-sky-500/25 bg-card text-sky-700 hover:bg-sky-500/10 dark:text-sky-400",
  amber:
    "border-amber-500/25 bg-card text-amber-700 hover:bg-amber-500/10 dark:text-amber-400",
  rose:
    "border-rose-500/25 bg-card text-rose-700 hover:bg-rose-500/10 dark:text-rose-400",
};

const TONE_DOT_CLASSES: Record<MetadataChipTone, string> = {
  neutral: "bg-muted-foreground/60",
  emerald: "bg-emerald-500 dark:bg-emerald-400",
  sky: "bg-sky-500 dark:bg-sky-400",
  amber: "bg-amber-500 dark:bg-amber-400",
  rose: "bg-rose-500 dark:bg-rose-400",
};

export function StackedMetadataStrip({
  items,
  title,
  leading,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  onItemSelect,
  expandOnHover = true,
  toggleLabel = { expand: "Expand metadata", collapse: "Collapse metadata" },
  className = "",
}: StackedMetadataStripProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [pinned, setPinned] = React.useState(defaultExpanded);
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const stripRef = React.useRef<HTMLDivElement>(null);

  const isControlled = expanded !== undefined;
  const isExpanded = isControlled
    ? expanded
    : pinned || (expandOnHover && (hovered || focused));

  const setExpandedState = (next: boolean) => {
    if (!isControlled) {
      setPinned(next);
      if (!next) {
        setHovered(false);
        setFocused(false);
      }
    }
    onExpandedChange?.(next);
  };

  const handleToggle = () => {
    setExpandedState(!isExpanded);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape" && isExpanded) {
      event.stopPropagation();
      setExpandedState(false);
      if (document.activeElement instanceof HTMLElement && stripRef.current?.contains(document.activeElement)) {
        document.activeElement.blur();
      }
    }
  };

  const handleMouseEnter = () => {
    if (!expandOnHover) return;
    setHovered(true);
    if (isControlled && !expanded) onExpandedChange?.(true);
  };

  const handleMouseLeave = () => {
    if (!expandOnHover) return;
    setHovered(false);
    if (isControlled && expanded) onExpandedChange?.(false);
  };

  const handleFocus = () => {
    if (!expandOnHover) return;
    setFocused(true);
  };

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setFocused(false);
    }
  };

  return (
    <div
      ref={stripRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={[
        "group relative flex w-full max-w-full min-w-0 flex-wrap items-center justify-between gap-x-2.5 gap-y-2 rounded-xl border border-border/75 bg-card px-3 py-2 text-foreground transition-colors hover:bg-muted/35",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {(leading || title) && (
        <div className="flex min-w-[110px] flex-1 items-center gap-2 overflow-hidden">
          {leading && <span className="shrink-0">{leading}</span>}
          {title && (
            <span className="truncate text-[13.5px] font-medium tracking-tight text-foreground">
              {title}
            </span>
          )}
        </div>
      )}

      <div className="ml-auto flex max-w-full min-w-0 items-center justify-end gap-1.5">
        <div
          role="list"
          aria-label={title ? `${title} metadata` : "Metadata strip"}
          className="flex max-w-full min-w-0 flex-wrap items-center justify-end gap-y-1.5 py-0.5"
        >
          {items.map((item, index) => {
            const tone = item.tone ?? "neutral";
            const collapsedOverlap = index === 0 ? 0 : -18;
            const expandedGap = index === 0 ? 0 : 6;

            return (
              <motion.div
                key={item.id}
                role="listitem"
                initial={false}
                animate={{
                  marginLeft: isExpanded ? expandedGap : collapsedOverlap,
                  scale: isExpanded ? 1 : 0.96 + (index / Math.max(1, items.length)) * 0.04,
                }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : isExpanded
                      ? { type: "spring", stiffness: 430, damping: 33, mass: 0.72 }
                      : { duration: 0.18, ease: [0.4, 0, 1, 1] }
                }
                style={{ zIndex: index + 1 }}
                className="relative shrink-0"
              >
                <button
                  type="button"
                  aria-label={item.ariaLabel ?? item.label}
                  onClick={() => {
                    if (!isExpanded) {
                      setExpandedState(true);
                      return;
                    }
                    onItemSelect?.(item);
                  }}
                  className={[
                    "inline-flex h-7 max-w-full cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-medium whitespace-nowrap ring-2 ring-card transition-colors focus-visible:z-20 focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]",
                    TONE_CLASSES[tone],
                    item.mono ? "font-mono tabular-nums" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  {item.icon ? (
                    <span aria-hidden="true" className="inline-flex shrink-0 items-center opacity-85">
                      {item.icon}
                    </span>
                  ) : (
                    <span
                      aria-hidden="true"
                      className={`size-1.5 shrink-0 rounded-full ${TONE_DOT_CLASSES[tone]}`}
                    />
                  )}
                  <span className="leading-none">{item.label}</span>
                </button>
              </motion.div>
            );
          })}
        </div>

        <button
          type="button"
          aria-expanded={isExpanded}
          aria-label={isExpanded ? toggleLabel.collapse : toggleLabel.expand}
          onClick={handleToggle}
          className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-transparent text-muted-foreground transition-colors hover:border-border/70 hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]"
        >
          {isExpanded ? (
            <ChevronsRightLeft aria-hidden="true" className="size-3.5" />
          ) : (
            <ChevronsLeftRight aria-hidden="true" className="size-3.5" />
          )}
        </button>
      </div>
    </div>
  );
}
