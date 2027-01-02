"use client";

import * as React from "react";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";

export interface InlineMorphOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
}

export type InlineMorphSegment =
  | {
      type: "text";
      text: string;
    }
  | {
      type: "token";
      id: string;
      ariaLabel?: string;
      options: readonly InlineMorphOption[];
    };

export interface InlinePhraseMorphProps {
  /** Ordered sequence of plain editorial text and interactive inline token capsules */
  segments: readonly InlineMorphSegment[];
  /** Controlled map of tokenId -> selected option value */
  values?: Record<string, string>;
  /** Initial values when uncontrolled */
  defaultValues?: Record<string, string>;
  /** Called whenever any token capsule changes selection */
  onValuesChange?: (next: Record<string, string>, changedId: string) => void;
  /** Accessible sentence container label */
  ariaLabel?: string;
  className?: string;
}

interface GlyphToken {
  key: string;
  char: string;
}

function tokenizeCharacters(text: string): GlyphToken[] {
  const counts = new Map<string, number>();
  return Array.from(text).map((char) => {
    const seen = counts.get(char) ?? 0;
    counts.set(char, seen + 1);
    return {
      key: `${char}-${seen}`,
      char,
    };
  });
}

function resolveInitialValues(
  segments: readonly InlineMorphSegment[],
  defaultValues?: Record<string, string>,
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const segment of segments) {
    if (segment.type === "token" && segment.options.length > 0) {
      const candidate = defaultValues?.[segment.id];
      const valid = segment.options.some((opt) => opt.value === candidate);
      result[segment.id] = valid && candidate ? candidate : segment.options[0].value;
    }
  }
  return result;
}

interface TokenCapsuleProps {
  id: string;
  ariaLabel?: string;
  options: readonly InlineMorphOption[];
  selectedValue: string;
  onSelect: (nextValue: string) => void;
  reducedMotion: boolean;
}

function TokenCapsule({
  id,
  ariaLabel,
  options,
  selectedValue,
  onSelect,
  reducedMotion,
}: TokenCapsuleProps) {
  const activeIndex = Math.max(
    0,
    options.findIndex((opt) => opt.value === selectedValue),
  );
  const activeOption = options[activeIndex] ?? options[0];
  const measureRef = React.useRef<HTMLSpanElement>(null);
  const [measuredWidth, setMeasuredWidth] = React.useState<number | null>(null);

  React.useLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) return;

    const update = () => {
      const next = Math.ceil(el.getBoundingClientRect().width);
      if (next > 0) setMeasuredWidth(next);
    };

    update();

    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeOption?.label, activeOption?.icon]);

  if (!activeOption) return null;

  const glyphs = tokenizeCharacters(activeOption.label);
  const hasIcon = Boolean(activeOption.icon);

  const stepTo = (nextIndex: number) => {
    if (options.length <= 1) return;
    const wrapped = (nextIndex + options.length) % options.length;
    onSelect(options[wrapped].value);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      stepTo(activeIndex + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      stepTo(activeIndex - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      stepTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      stepTo(options.length - 1);
    }
  };

  const layoutGroupId = React.useId();

  return (
    <motion.button
      type="button"
      onClick={() => stepTo(activeIndex + 1)}
      onKeyDown={handleKeyDown}
      aria-label={ariaLabel ? `${ariaLabel}: ${activeOption.label}` : activeOption.label}
      animate={
        measuredWidth !== null
          ? { width: measuredWidth }
          : undefined
      }
      transition={
        reducedMotion
          ? { duration: 0 }
          : { type: "spring", stiffness: 430, damping: 33, mass: 0.75 }
      }
      className="relative mx-1 my-0.5 inline-flex h-8 max-w-full cursor-pointer items-center justify-center overflow-hidden rounded-full border border-border bg-muted/75 align-middle text-[15px] font-medium text-foreground shadow-[0_1px_1px_rgba(0,0,0,0.03)] transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.97]"
    >
      {/* Hidden mirror measures exact natural width so width animates without ever scaling text */}
      <span
        ref={measureRef}
        aria-hidden="true"
        className="pointer-events-none invisible absolute inline-flex items-center gap-1.5 whitespace-nowrap px-3"
      >
        {hasIcon && <span className="inline-flex size-3.5 shrink-0 items-center justify-center" />}
        <span>{activeOption.label}</span>
      </span>

      <span className="relative inline-flex items-center gap-1.5 whitespace-nowrap px-3">
        {hasIcon && (
          <span className="relative inline-flex size-3.5 shrink-0 items-center justify-center text-muted-foreground">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={`${id}-icon-${activeOption.value}`}
                initial={reducedMotion ? false : { opacity: 0, scale: 0.72, rotate: -14 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.72, rotate: 14 }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 460, damping: 30 }
                }
                className="inline-flex items-center justify-center"
              >
                {activeOption.icon}
              </motion.span>
            </AnimatePresence>
          </span>
        )}

        <LayoutGroup id={layoutGroupId}>
          <span className="relative inline-flex items-baseline">
            <AnimatePresence mode="popLayout" initial={false}>
              {glyphs.map((glyph) => (
                <motion.span
                  key={glyph.key}
                  layout={reducedMotion ? false : "position"}
                  initial={reducedMotion ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : {
                          layout: { type: "spring", stiffness: 440, damping: 34 },
                          opacity: { duration: 0.16, ease: [0.22, 1, 0.36, 1] },
                          y: { duration: 0.18, ease: [0.22, 1, 0.36, 1] },
                        }
                  }
                  className="inline-block whitespace-pre"
                >
                  {glyph.char}
                </motion.span>
              ))}
            </AnimatePresence>
          </span>
        </LayoutGroup>
      </span>
    </motion.button>
  );
}

export function InlinePhraseMorph({
  segments,
  values,
  defaultValues,
  onValuesChange,
  ariaLabel,
  className = "",
}: InlinePhraseMorphProps) {
  const reducedMotion = Boolean(useReducedMotion());
  const [localValues, setLocalValues] = React.useState<Record<string, string>>(() =>
    resolveInitialValues(segments, defaultValues),
  );
  const [announcement, setAnnouncement] = React.useState("");

  const resolvedValues = React.useMemo(() => {
    const merged = resolveInitialValues(segments, defaultValues);
    for (const key of Object.keys(merged)) {
      if (values && values[key] !== undefined) {
        merged[key] = values[key];
      } else if (localValues[key] !== undefined) {
        merged[key] = localValues[key];
      }
    }
    return merged;
  }, [segments, defaultValues, values, localValues]);

  const handleSelect = (tokenId: string, nextValue: string) => {
    const nextMap = { ...resolvedValues, [tokenId]: nextValue };
    if (values === undefined) {
      setLocalValues(nextMap);
    }
    onValuesChange?.(nextMap, tokenId);

    const renderedSentence = segments
      .map((seg) => {
        if (seg.type === "text") return seg.text;
        const val = nextMap[seg.id];
        const opt = seg.options.find((o) => o.value === val) ?? seg.options[0];
        return opt?.label ?? "";
      })
      .join("");
    setAnnouncement(renderedSentence);
  };

  return (
    <div
      role="group"
      aria-label={ariaLabel ?? "Interactive inline phrase"}
      className={[
        "w-full max-w-full min-w-0 text-center text-[18px] font-normal leading-[2.25] tracking-tight text-foreground sm:text-[20px]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <p className="m-0 inline">
        {segments.map((segment, index) => {
          if (segment.type === "text") {
            return (
              <span key={`txt-${index}`} className="align-middle text-muted-foreground">
                {segment.text}
              </span>
            );
          }

          return (
            <TokenCapsule
              key={segment.id}
              id={segment.id}
              ariaLabel={segment.ariaLabel}
              options={segment.options}
              selectedValue={resolvedValues[segment.id] ?? segment.options[0]?.value ?? ""}
              onSelect={(nextVal) => handleSelect(segment.id, nextVal)}
              reducedMotion={reducedMotion}
            />
          );
        })}
      </p>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>
    </div>
  );
}
