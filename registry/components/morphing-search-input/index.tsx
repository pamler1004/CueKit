"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Loader2, Search, X } from "lucide-react";

export interface MorphingSearchInputProps {
  /** Controlled query value */
  value?: string;
  /** Uncontrolled initial query value */
  defaultValue?: string;
  /** Fires whenever input value changes */
  onValueChange?: (value: string) => void;
  /** Fires when user presses Enter */
  onSubmit?: (value: string) => void;
  /** Fires when user clears the input via button or Escape */
  onClear?: () => void;
  /** Input placeholder text */
  placeholder?: string;
  /** Optional shortcut hint badge (e.g. "/" or "⌘K") shown when idle & empty */
  shortcutHint?: string;
  /** Listen globally for "/" or "⌘K" (matching shortcutHint) to focus this input */
  enableGlobalShortcut?: boolean;
  /** Optional live match count rendered as a tabular-nums pill while querying */
  matchCount?: number;
  /** Optional total item count paired with matchCount (e.g. "3 / 12") */
  totalCount?: number;
  /** Resting width in pixels (automatically capped to container width) */
  collapsedWidth?: number;
  /** Expanded width in pixels when focused or non-empty (capped to container width) */
  expandedWidth?: number;
  /** Shows a subtle spinner in place of the search icon */
  loading?: boolean;
  /** Accessible label for the search input */
  ariaLabel?: string;
  /** Accessible label for the clear button */
  clearLabel?: string;
  disabled?: boolean;
  className?: string;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SPRING_WIDTH = { type: "spring" as const, stiffness: 430, damping: 34 };
const SPRING_POP = { type: "spring" as const, stiffness: 460, damping: 32 };

export function MorphingSearchInput({
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  onSubmit,
  onClear,
  placeholder = "Search...",
  shortcutHint = "/",
  enableGlobalShortcut = false,
  matchCount,
  totalCount,
  collapsedWidth = 228,
  expandedWidth = 340,
  loading = false,
  ariaLabel = "Search",
  clearLabel = "Clear search",
  disabled = false,
  className = "",
}: MorphingSearchInputProps) {
  const reduced = Boolean(useReducedMotion());
  const isControlled = controlledValue !== undefined;
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue);
  const query = isControlled ? controlledValue : uncontrolled;

  const [focused, setFocused] = React.useState(false);
  const [maxAvailableWidth, setMaxAvailableWidth] = React.useState<number | null>(null);

  const hostRef = React.useRef<HTMLDivElement | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const hasValue = query.length > 0;
  const isExpanded = focused || hasValue;

  // Measure host container so the animated width never overflows narrow 320px viewports
  React.useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const measure = () => {
      const w = Math.floor(host.getBoundingClientRect().width);
      if (w > 0) setMaxAvailableWidth(w);
    };
    measure();

    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, []);

  // Optional global keyboard shortcut ("/" or "⌘K" / "Ctrl+K")
  React.useEffect(() => {
    if (!enableGlobalShortcut || disabled) return;

    const handleGlobalKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      const wantsMetaK = shortcutHint.toLowerCase().includes("k");
      if (wantsMetaK && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        return;
      }

      if (!wantsMetaK && !isEditable && event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleGlobalKey);
    return () => window.removeEventListener("keydown", handleGlobalKey);
  }, [disabled, enableGlobalShortcut, shortcutHint]);

  const updateValue = React.useCallback(
    (next: string) => {
      if (!isControlled) {
        setUncontrolled(next);
      }
      onValueChange?.(next);
    },
    [isControlled, onValueChange]
  );

  const handleClear = React.useCallback(() => {
    if (disabled) return;
    updateValue("");
    onClear?.();
    // Preserve focus in the input immediately after clearing
    inputRef.current?.focus();
  }, [disabled, onClear, updateValue]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      if (hasValue) {
        handleClear();
      } else {
        inputRef.current?.blur();
      }
    } else if (event.key === "Enter") {
      onSubmit?.(query);
    }
  };

  const targetWidth = React.useMemo(() => {
    const desired = isExpanded ? expandedWidth : collapsedWidth;
    if (maxAvailableWidth === null) return desired;
    return Math.min(desired, maxAvailableWidth);
  }, [collapsedWidth, expandedWidth, isExpanded, maxAvailableWidth]);

  const showMatchPill = hasValue && matchCount !== undefined;
  const zeroMatches = showMatchPill && matchCount === 0;

  return (
    <div
      ref={hostRef}
      className={[
        "flex w-full max-w-full min-w-0 items-center justify-center",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <motion.div
        animate={{ width: targetWidth }}
        transition={reduced ? { duration: 0 } : SPRING_WIDTH}
        style={{ maxWidth: "100%" }}
        className={[
          "relative flex h-10 max-w-full min-w-0 items-center gap-2 rounded-full bg-card px-3 ring-1 ring-inset transition-all duration-200",
          focused
            ? "ring-foreground/28 shadow-[0_2px_10px_-4px_color-mix(in_oklch,var(--foreground)_16%,transparent)]"
            : "ring-border shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:ring-foreground/20",
          disabled ? "pointer-events-none opacity-50" : "",
        ].join(" ")}
      >
        {/* Leading search / spinner glyph */}
        <span
          aria-hidden="true"
          className={[
            "inline-flex size-4 shrink-0 items-center justify-center transition-colors duration-150",
            focused ? "text-foreground" : "text-muted-foreground",
          ].join(" ")}
        >
          {loading ? (
            <Loader2 className={["size-4", reduced ? "" : "animate-spin"].join(" ")} />
          ) : (
            <Search className="size-4 stroke-[1.9]" />
          )}
        </span>

        {/* Native single-line input */}
        <input
          ref={inputRef}
          type="search"
          role="searchbox"
          value={query}
          disabled={disabled}
          aria-label={ariaLabel}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(e) => updateValue(e.target.value)}
          onKeyDown={handleKeyDown}
          className="h-full min-w-0 flex-1 bg-transparent text-[13.5px] text-foreground outline-none placeholder:text-muted-foreground/75 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
        />

        {/* Right accessory cluster: live match pill + clear button OR shortcut keycap */}
        <div className="flex shrink-0 items-center gap-1.5">
          <AnimatePresence mode="popLayout" initial={false}>
            {showMatchPill && (
              <motion.span
                key="match-pill"
                aria-live="polite"
                initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.88 }}
                transition={reduced ? { duration: 0 } : { duration: 0.16, ease: EASE_OUT }}
                className={[
                  "inline-flex h-5 shrink-0 items-center rounded-md px-1.5 font-mono text-[11px] font-medium tabular-nums ring-1 ring-inset",
                  zeroMatches
                    ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-amber-500/25"
                    : "bg-muted text-muted-foreground ring-border/70",
                ].join(" ")}
              >
                {totalCount !== undefined ? `${matchCount}/${totalCount}` : matchCount}
              </motion.span>
            )}

            {hasValue ? (
              <motion.button
                key="clear-btn"
                type="button"
                aria-label={clearLabel}
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleClear}
                initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
                transition={reduced ? { duration: 0 } : SPRING_POP}
                className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-muted/90 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.92]"
              >
                <X className="size-3.5 stroke-[2.2]" />
              </motion.button>
            ) : shortcutHint && !focused ? (
              <motion.kbd
                key="shortcut-hint"
                initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
                transition={reduced ? { duration: 0 } : { duration: 0.14, ease: EASE_OUT }}
                className="pointer-events-none inline-flex h-5 min-w-[22px] shrink-0 items-center justify-center rounded-md bg-muted/85 px-1.5 font-mono text-[11px] font-medium tabular-nums text-muted-foreground ring-1 ring-inset ring-border/75"
              >
                {shortcutHint}
              </motion.kbd>
            ) : null}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

export default MorphingSearchInput;
