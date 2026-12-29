"use client";

import { useCallback, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface FolderPeekItem {
  id: string;
  title: string;
  meta?: string;
  kind?: "doc" | "note" | "spec" | "sheet";
}

export interface FolderPeekCardProps {
  title: string;
  subtitle?: string;
  /** Up to 3 preview sheets fanned upward from inside the folder. */
  items: readonly FolderPeekItem[];
  /** Override displayed count (defaults to items.length). */
  count?: number;
  /** Optional small icon placed in the front flap corner. */
  icon?: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state for uncontrolled mode. */
  defaultOpen?: boolean;
  /** Fired when open state toggles via click or keyboard. */
  onOpenChange?: (open: boolean) => void;
  /** Fired when a fanned sheet is clicked while open. */
  onItemSelect?: (item: FolderPeekItem) => void;
  className?: string;
}

const SHEET_SPRING = { type: "spring" as const, stiffness: 420, damping: 32, mass: 0.7 };
const FLAP_SPRING = { type: "spring" as const, stiffness: 380, damping: 30, mass: 0.72 };

function SheetGlyph({ kind = "doc" }: { kind?: FolderPeekItem["kind"] }) {
  if (kind === "spec") {
    return (
      <div className="mt-2 grid grid-cols-3 gap-1" aria-hidden>
        <div className="h-5 rounded bg-foreground/[0.08]" />
        <div className="col-span-2 h-5 rounded bg-foreground/[0.05]" />
        <div className="col-span-3 h-1.5 rounded-full bg-foreground/[0.09]" />
      </div>
    );
  }
  if (kind === "sheet") {
    return (
      <div className="mt-2 space-y-1.5" aria-hidden>
        <div className="flex items-end gap-1">
          <div className="h-3 w-2 rounded-xs bg-foreground/20" />
          <div className="h-5 w-2 rounded-xs bg-foreground/30" />
          <div className="h-4 w-2 rounded-xs bg-foreground/15" />
          <div className="h-6 w-2 rounded-xs bg-foreground/35" />
          <div className="h-3.5 w-2 rounded-xs bg-foreground/20" />
        </div>
      </div>
    );
  }
  return (
    <div className="mt-2 space-y-1.5" aria-hidden>
      <div className="h-1.5 w-4/5 rounded-full bg-foreground/[0.12]" />
      <div className="h-1.5 w-3/5 rounded-full bg-foreground/[0.08]" />
      <div className="h-1.5 w-2/3 rounded-full bg-foreground/[0.06]" />
    </div>
  );
}

// Arc offsets for 1, 2, or 3 visible sheets
function getSheetTransform(
  index: number,
  total: number,
  state: "rest" | "peek" | "open",
  reduced: boolean,
) {
  const centered = total === 1 ? 0 : index - (total - 1) / 2;

  if (state === "rest") {
    return {
      x: centered * 4,
      y: 12 + index * 5,
      rotate: 0,
      scale: 0.94 - (total - 1 - index) * 0.02,
      opacity: 0.9,
    };
  }

  if (state === "peek") {
    return {
      x: reduced ? centered * 8 : centered * 16,
      y: -22 - (1 - Math.abs(centered)) * 10,
      rotate: reduced ? 0 : centered * 6,
      scale: 0.98,
      opacity: 1,
    };
  }

  return {
    x: reduced ? centered * 14 : centered * 32,
    y: -52 - (1 - Math.abs(centered)) * 14,
    rotate: reduced ? 0 : centered * 10,
    scale: 1,
    opacity: 1,
  };
}

export function FolderPeekCard({
  title,
  subtitle,
  items,
  count,
  icon,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  onItemSelect,
  className = "",
}: FolderPeekCardProps) {
  const reduced = Boolean(useReducedMotion());
  const isControlled = controlledOpen !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;
  const displayCount = count ?? items.length;
  const visibleSheets = items.slice(0, 3);
  const visualState: "rest" | "peek" | "open" = isOpen
    ? "open"
    : hovered || focused
      ? "peek"
      : "rest";

  const toggleOpen = useCallback(
    (next?: boolean) => {
      const value = next ?? !isOpen;
      if (!isControlled) {
        setUncontrolledOpen(value);
      }
      onOpenChange?.(value);
    },
    [isControlled, isOpen, onOpenChange],
  );

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      toggleOpen(false);
    }
  }

  const flapRotateX = reduced
    ? 0
    : visualState === "open"
      ? -24
      : visualState === "peek"
        ? -13
        : 0;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onKeyDown={handleKeyDown}
      className={`relative flex w-[252px] select-none flex-col items-center pt-14 ${className}`}
    >
      <div
        className="relative h-[164px] w-full"
        style={{ perspective: "900px" }}
      >
        {/* Back folder plate with sculpted left tab */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 text-muted dark:text-muted/85"
        >
          <svg
            viewBox="0 0 252 164"
            className="h-full w-full overflow-visible drop-shadow-[0_2px_6px_rgba(0,0,0,0.05)] dark:drop-shadow-[0_6px_18px_rgba(0,0,0,0.42)]"
          >
            <path
              d="M 0 18 A 14 14 0 0 1 14 4 L 84 4 C 98 4 102 18 116 18 L 238 18 A 14 14 0 0 1 252 32 L 252 150 A 14 14 0 0 1 238 164 L 14 164 A 14 14 0 0 1 0 150 Z"
              fill="currentColor"
              className="stroke-border"
              strokeWidth="1"
            />
          </svg>
        </div>

        {/* Fanned mini document sheets */}
        <div className="pointer-events-none absolute inset-x-5 top-5 z-10 h-[112px]">
          {visibleSheets.map((sheet, idx) => {
            const pose = getSheetTransform(idx, visibleSheets.length, visualState, reduced);
            const transition = reduced
              ? { duration: 0.14 }
              : { ...SHEET_SPRING, delay: visualState === "rest" ? 0 : idx * 0.032 };
            const sheetInner = (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] font-semibold tracking-[-0.01em] text-foreground">
                    {sheet.title}
                  </span>
                  {sheet.meta && (
                    <span className="shrink-0 font-mono text-[9.5px] tabular-nums text-muted-foreground">
                      {sheet.meta}
                    </span>
                  )}
                </div>
                <SheetGlyph kind={sheet.kind} />
              </>
            );
            const baseSheetClass = [
              "absolute inset-x-1 top-0 h-[106px] rounded-xl border border-border/90 bg-card p-3 text-left text-foreground",
              "shadow-[0_4px_14px_rgba(0,0,0,0.06)] dark:shadow-[0_8px_20px_rgba(0,0,0,0.45)]",
            ].join(" ");

            if (isOpen && onItemSelect) {
              return (
                <motion.button
                  key={sheet.id}
                  type="button"
                  onClick={(event: MouseEvent<HTMLButtonElement>) => {
                    event.stopPropagation();
                    onItemSelect(sheet);
                  }}
                  initial={false}
                  animate={pose}
                  transition={transition}
                  style={{ zIndex: idx + 1, transformOrigin: "50% 95%" }}
                  className={`${baseSheetClass} pointer-events-auto cursor-pointer transition-colors hover:border-foreground/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
                >
                  {sheetInner}
                </motion.button>
              );
            }

            return (
              <motion.div
                key={sheet.id}
                initial={false}
                animate={pose}
                transition={transition}
                style={{ zIndex: idx + 1, transformOrigin: "50% 95%" }}
                className={`${baseSheetClass} pointer-events-none`}
              >
                {sheetInner}
              </motion.div>
            );
          })}
        </div>

        {/* Hinged translucent front folder flap */}
        <motion.button
          type="button"
          aria-expanded={isOpen}
          onClick={() => toggleOpen()}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          animate={{ rotateX: flapRotateX }}
          transition={reduced ? { duration: 0.12 } : FLAP_SPRING}
          style={{ transformOrigin: "50% 100%" }}
          className={[
            "absolute inset-x-0 bottom-0 z-20 flex h-[126px] w-full cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border border-border/90 bg-card/92 p-4 text-left text-foreground backdrop-blur-md",
            "shadow-[0_-1px_0_rgba(255,255,255,0.65),0_8px_22px_rgba(0,0,0,0.07)]",
            "dark:shadow-[0_-1px_0_rgba(255,255,255,0.08),0_12px_26px_rgba(0,0,0,0.5)]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          ].join(" ")}
        >
          {/* Machined top crease line */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-foreground/15 to-transparent dark:via-foreground/30"
          />

          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex h-5 items-center rounded-md border border-border/80 bg-muted/75 px-1.5 font-mono text-[10.5px] font-medium tabular-nums text-foreground">
              {String(displayCount).padStart(2, "0")}
            </span>
            {icon && <span className="text-muted-foreground">{icon}</span>}
          </div>

          <div className="min-w-0">
            <div className="truncate text-[14px] font-semibold tracking-[-0.02em] text-foreground">
              {title}
            </div>
            {subtitle && (
              <div className="mt-0.5 truncate text-[11.5px] text-muted-foreground">
                {subtitle}
              </div>
            )}
          </div>
        </motion.button>
      </div>
    </div>
  );
}
