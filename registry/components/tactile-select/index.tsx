"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";

export type SelectOptionTone = "neutral" | "emerald" | "sky" | "amber" | "rose";

export interface TactileSelectOption {
  value: string;
  label: string;
  description?: string;
  badge?: string;
  tone?: SelectOptionTone;
  disabled?: boolean;
}

export interface TactileSelectProps {
  options: readonly TactileSelectOption[];
  /** Controlled selected value */
  value?: string;
  /** Uncontrolled initial selected value */
  defaultValue?: string;
  /** Fires when user picks an option */
  onValueChange?: (value: string) => void;
  /** Placeholder when nothing is selected */
  placeholder?: string;
  /** Accessible label for the combobox trigger */
  ariaLabel?: string;
  /** Label shown in the recessed slot when an option is popped into the trigger */
  activeSlotLabel?: string;
  disabled?: boolean;
  className?: string;
}

const EASE_OPEN: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_CLOSE: [number, number, number, number] = [0.4, 0, 1, 1];
const SPRING_DETENT = { type: "spring" as const, stiffness: 450, damping: 32 };

const TONE_DOT: Record<SelectOptionTone, string> = {
  neutral: "bg-foreground/45",
  emerald: "bg-emerald-500",
  sky: "bg-sky-500",
  amber: "bg-amber-500",
  rose: "bg-rose-500",
};

function findNextEnabled(
  options: readonly TactileSelectOption[],
  startIndex: number,
  step: 1 | -1
): number {
  const len = options.length;
  if (len === 0) return -1;
  for (let i = 0; i < len; i++) {
    const idx = (startIndex + step * i + len) % len;
    if (!options[idx]?.disabled) return idx;
  }
  return -1;
}

export function TactileSelect({
  options,
  value: controlledValue,
  defaultValue,
  onValueChange,
  placeholder = "Select an option",
  ariaLabel = "Select option",
  activeSlotLabel = "Active",
  disabled = false,
  className = "",
}: TactileSelectProps) {
  const reduced = Boolean(useReducedMotion());
  const uid = React.useId();
  const listboxId = `${uid}-listbox`;

  const isControlled = controlledValue !== undefined;
  const [uncontrolled, setUncontrolled] = React.useState<string>(() => {
    if (defaultValue !== undefined) return defaultValue;
    const first = options.find((o) => !o.disabled);
    return first?.value ?? "";
  });
  const selectedValue = isControlled ? controlledValue : uncontrolled;
  const selectedIndex = options.findIndex((o) => o.value === selectedValue);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  const [open, setOpen] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState<number>(() =>
    selectedIndex >= 0 ? selectedIndex : findNextEnabled(options, 0, 1)
  );
  const [placement, setPlacement] = React.useState<"bottom" | "top">("bottom");
  const [poppedValue, setPoppedValue] = React.useState<string | null>(null);

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const optionRefs = React.useRef<Array<HTMLDivElement | null>>([]);
  const popTimerRef = React.useRef<number | null>(null);
  const typeaheadRef = React.useRef<{ buffer: string; timer: number | null }>({
    buffer: "",
    timer: null,
  });

  React.useEffect(() => {
    return () => {
      if (popTimerRef.current !== null) window.clearTimeout(popTimerRef.current);
      if (typeaheadRef.current.timer !== null) {
        window.clearTimeout(typeaheadRef.current.timer);
      }
    };
  }, []);

  // Decide upward vs downward placement to avoid viewport clipping
  const computePlacement = React.useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    if (spaceBelow < 220 && spaceAbove > spaceBelow) {
      setPlacement("top");
    } else {
      setPlacement("bottom");
    }
  }, []);

  const openMenu = React.useCallback(
    (initialIdx?: number) => {
      if (disabled || options.length === 0) return;
      computePlacement();
      const target =
        initialIdx !== undefined
          ? initialIdx
          : selectedIndex >= 0 && !options[selectedIndex]?.disabled
            ? selectedIndex
            : findNextEnabled(options, 0, 1);
      setActiveIndex(target);
      setOpen(true);
    },
    [computePlacement, disabled, options, selectedIndex]
  );

  const closeMenu = React.useCallback((restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) {
      window.requestAnimationFrame(() => {
        triggerRef.current?.focus();
      });
    }
  }, []);

  // Outside click / resize dismissal
  React.useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        closeMenu(false);
      }
    };
    const handleViewport = () => computePlacement();

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("resize", handleViewport);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("resize", handleViewport);
    };
  }, [closeMenu, computePlacement, open]);

  // Keep active option scrolled into view when navigating via keyboard
  React.useEffect(() => {
    if (!open || activeIndex < 0) return;
    const node = optionRefs.current[activeIndex];
    node?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  const commitOption = React.useCallback(
    (opt: TactileSelectOption) => {
      if (opt.disabled) return;
      if (popTimerRef.current !== null) {
        window.clearTimeout(popTimerRef.current);
      }

      if (!reduced) {
        setPoppedValue(opt.value);
      }

      const finalize = () => {
        if (!isControlled) {
          setUncontrolled(opt.value);
        }
        onValueChange?.(opt.value);
        setPoppedValue(null);
        closeMenu(true);
      };

      if (reduced) {
        finalize();
      } else {
        // Brief tactile pop-out moment before snapping into the trigger slot
        popTimerRef.current = window.setTimeout(finalize, 115);
      }
    },
    [closeMenu, isControlled, onValueChange, reduced]
  );

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (!open) {
      if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openMenu();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        openMenu(
          selectedIndex >= 0 ? selectedIndex : findNextEnabled(options, options.length - 1, -1)
        );
      }
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu(true);
    } else if (event.key === "Tab") {
      closeMenu(false);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => findNextEnabled(options, (prev + 1) % options.length, 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) =>
        findNextEnabled(options, (prev - 1 + options.length) % options.length, -1)
      );
    } else if (event.key === "Home") {
      event.preventDefault();
      setActiveIndex(findNextEnabled(options, 0, 1));
    } else if (event.key === "End") {
      event.preventDefault();
      setActiveIndex(findNextEnabled(options, options.length - 1, -1));
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      const target = options[activeIndex];
      if (target && !target.disabled) {
        commitOption(target);
      }
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      // Quick typeahead jump
      if (typeaheadRef.current.timer !== null) {
        window.clearTimeout(typeaheadRef.current.timer);
      }
      typeaheadRef.current.buffer = (typeaheadRef.current.buffer + event.key).toLowerCase();
      const q = typeaheadRef.current.buffer;
      const hit = options.findIndex(
        (opt) => !opt.disabled && opt.label.toLowerCase().startsWith(q)
      );
      if (hit >= 0) setActiveIndex(hit);
      typeaheadRef.current.timer = window.setTimeout(() => {
        typeaheadRef.current.buffer = "";
      }, 450);
    }
  };

  const activeOptionId =
    open && activeIndex >= 0 ? `${uid}-opt-${activeIndex}` : undefined;

  return (
    <div
      ref={rootRef}
      className={[
        "relative w-full max-w-[300px] min-w-0",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {/* Combobox trigger */}
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={activeOptionId}
        onClick={() => (open ? closeMenu(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        className={[
          "flex h-11 w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-xl bg-card px-3.5 text-left ring-1 ring-inset transition-all duration-150",
          "shadow-[0_1px_2px_rgba(0,0,0,0.04)] active:scale-[0.985]",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          "disabled:cursor-not-allowed disabled:opacity-45",
          open ? "ring-foreground/25" : "ring-border hover:ring-foreground/20",
        ].join(" ")}
      >
        <div className="relative flex min-w-0 flex-1 items-center overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={selectedOption ? selectedOption.value : "placeholder"}
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.96 }}
              transition={reduced ? { duration: 0 } : SPRING_DETENT}
              className="flex min-w-0 flex-1 items-center gap-2"
            >
              {selectedOption ? (
                <>
                  {selectedOption.tone && (
                    <span
                      aria-hidden="true"
                      className={[
                        "size-2 shrink-0 rounded-full",
                        TONE_DOT[selectedOption.tone],
                      ].join(" ")}
                    />
                  )}
                  <span className="truncate text-[13.5px] font-medium text-foreground">
                    {selectedOption.label}
                  </span>
                </>
              ) : (
                <span className="truncate text-[13.5px] text-muted-foreground">
                  {placeholder}
                </span>
              )}
            </motion.span>
          </AnimatePresence>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {selectedOption?.badge && (
            <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-muted-foreground ring-1 ring-inset ring-border/70">
              {selectedOption.badge}
            </span>
          )}
          <ChevronDown
            aria-hidden="true"
            className={[
              "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
              open ? "rotate-180 text-foreground" : "",
            ].join(" ")}
          />
        </div>
      </button>

      {/* Recessed blister-slot popover */}
      <AnimatePresence>
        {open && (
          <motion.div
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            initial={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, y: placement === "bottom" ? -6 : 6, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduced
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: placement === "bottom" ? -4 : 4,
                    scale: 0.985,
                    transition: { duration: 0.14, ease: EASE_CLOSE },
                  }
            }
            transition={reduced ? { duration: 0 } : { duration: 0.2, ease: EASE_OPEN }}
            className={[
              "absolute inset-x-0 z-30 max-h-[248px] w-full min-w-0 overflow-y-auto rounded-2xl bg-card p-1.5 ring-1 ring-inset ring-border",
              "shadow-[0_10px_28px_-10px_color-mix(in_oklch,var(--foreground)_22%,transparent)]",
              placement === "bottom" ? "top-full mt-2 origin-top" : "bottom-full mb-2 origin-bottom",
            ].join(" ")}
          >
            <div className="flex flex-col gap-1">
              {options.map((opt, idx) => {
                const isSelected = opt.value === selectedValue;
                const isActive = idx === activeIndex;
                const isPopping = poppedValue === opt.value;

                return (
                  <div
                    key={opt.value}
                    id={`${uid}-opt-${idx}`}
                    ref={(node) => {
                      optionRefs.current[idx] = node;
                    }}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={opt.disabled || undefined}
                    onMouseEnter={() => {
                      if (!opt.disabled) setActiveIndex(idx);
                    }}
                    onMouseDown={(e) => {
                      // Prevent trigger blur flicker before selection commits
                      e.preventDefault();
                    }}
                    onClick={() => commitOption(opt)}
                    className={[
                      "relative rounded-xl p-0.5 transition-colors duration-100",
                      opt.disabled ? "cursor-not-allowed opacity-40" : "cursor-pointer",
                      // Recessed pocket housing
                      isSelected
                        ? "bg-muted/85 ring-1 ring-inset ring-border/80"
                        : isActive
                          ? "bg-muted/60"
                          : "bg-muted/25 hover:bg-muted/55",
                    ].join(" ")}
                  >
                    <motion.div
                      animate={
                        reduced
                          ? undefined
                          : isPopping
                            ? { y: -3, scale: 1.02 }
                            : { y: 0, scale: 1 }
                      }
                      transition={SPRING_DETENT}
                      className={[
                        "flex min-h-[38px] w-full min-w-0 items-center justify-between gap-2.5 rounded-[10px] px-2.5 py-2 transition-colors duration-100",
                        isSelected
                          ? "border border-dashed border-border/90 bg-background/55"
                          : "bg-card/85 ring-1 ring-inset ring-foreground/[0.05]",
                      ].join(" ")}
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-2">
                        {opt.tone && (
                          <span
                            aria-hidden="true"
                            className={[
                              "mt-1.5 size-2 shrink-0 rounded-full",
                              TONE_DOT[opt.tone],
                              isSelected ? "opacity-55" : "",
                            ].join(" ")}
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex min-w-0 items-center gap-1.5">
                            <span
                              className={[
                                "truncate text-[13px] font-medium",
                                isSelected ? "text-muted-foreground" : "text-foreground",
                              ].join(" ")}
                            >
                              {opt.label}
                            </span>
                            {isSelected && (
                              <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.2 font-mono text-[10px] uppercase tracking-[0.04em] text-muted-foreground">
                                {activeSlotLabel}
                              </span>
                            )}
                          </div>
                          {opt.description && (
                            <p className="mt-0.5 truncate text-[11.5px] text-muted-foreground">
                              {opt.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        {opt.badge && (
                          <span className="rounded-md bg-muted/90 px-1.5 py-0.5 font-mono text-[10.5px] tabular-nums text-muted-foreground">
                            {opt.badge}
                          </span>
                        )}
                        {isSelected && (
                          <Check
                            aria-hidden="true"
                            className="size-3.5 shrink-0 text-foreground"
                          />
                        )}
                      </div>
                    </motion.div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default TactileSelect;
