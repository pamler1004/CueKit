"use client";

import * as React from "react";

export type TextScrambleTrigger = "change" | "hover" | "click";
export type TextScrambleTag = "span" | "p" | "h1" | "h2" | "h3" | "div";

export interface TextScrambleMorphProps {
  /** Target string to display and morph toward */
  text: string;
  /** Semantic wrapper element */
  as?: TextScrambleTag;
  /** Interaction trigger in addition to text prop changes */
  trigger?: TextScrambleTrigger;
  /** Scramble transition duration in ms */
  duration?: number;
  /** Glyph pool for Latin letters, digits, and ASCII symbols */
  charset?: string;
  /** Full-width glyph pool for CJK characters */
  cjkCharset?: string;
  /** Run an initial scramble on mount */
  scrambleOnMount?: boolean;
  /** Change this key to imperatively replay the scramble */
  playKey?: number | string;
  /** Called once all glyphs settle */
  onComplete?: () => void;
  className?: string;
}

interface GlyphSlot {
  char: string;
  resolved: boolean;
}

const DEFAULT_CHARSET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-_";
const DEFAULT_CJK_CHARSET = "甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥一二三四五六七八九十";
const CJK_REGEX = /[\u3000-\u303f\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\uff00-\uffef]/;
const DIGIT_REGEX = /[0-9]/;
const LOWER_REGEX = /[a-z]/;
const STEP_MS = 34;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(query.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

function pickGlyph(reference: string, charset: string, cjkCharset: string): string {
  if (!reference || /\s/.test(reference)) return reference || " ";
  if (CJK_REGEX.test(reference)) {
    const pool = cjkCharset.length > 0 ? cjkCharset : DEFAULT_CJK_CHARSET;
    return pool[Math.floor(Math.random() * pool.length)];
  }
  if (DIGIT_REGEX.test(reference)) {
    return String(Math.floor(Math.random() * 10));
  }
  const pool = charset.length > 0 ? charset : DEFAULT_CHARSET;
  const raw = pool[Math.floor(Math.random() * pool.length)];
  if (LOWER_REGEX.test(reference)) {
    return raw.toLowerCase();
  }
  return raw;
}

function toResolvedSlots(value: string): GlyphSlot[] {
  return Array.from(value).map((char) => ({ char, resolved: true }));
}

export function TextScrambleMorph({
  text,
  as = "span",
  trigger = "change",
  duration = 520,
  charset = DEFAULT_CHARSET,
  cjkCharset = DEFAULT_CJK_CHARSET,
  scrambleOnMount = false,
  playKey,
  onComplete,
  className = "",
}: TextScrambleMorphProps) {
  const reduced = usePrefersReducedMotion();
  const rootRef = React.useRef<HTMLElement | null>(null);
  const frameRef = React.useRef<number>(0);
  const currentTextRef = React.useRef<string>(text);
  const mountedRef = React.useRef<boolean>(false);
  const onCompleteRef = React.useRef(onComplete);

  onCompleteRef.current = onComplete;

  const [slots, setSlots] = React.useState<GlyphSlot[]>(() => toResolvedSlots(text));
  const [lockedMinWidth, setLockedMinWidth] = React.useState<number | undefined>(undefined);

  const runScramble = React.useCallback(
    (fromText: string, toText: string) => {
      cancelAnimationFrame(frameRef.current);

      if (reduced || duration <= 0) {
        currentTextRef.current = toText;
        setSlots(toResolvedSlots(toText));
        setLockedMinWidth(undefined);
        onCompleteRef.current?.();
        return;
      }

      const el = rootRef.current;
      if (el) {
        const measured = Math.ceil(el.getBoundingClientRect().width);
        if (measured > 0) {
          setLockedMinWidth((prev) => (prev ? Math.max(prev, measured) : measured));
        }
      }

      const fromChars = Array.from(fromText);
      const toChars = Array.from(toText);
      const startTime = performance.now();
      let lastFlip = 0;
      let cachedScramble: string[] = [];

      const step = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);

        if (progress >= 1) {
          currentTextRef.current = toText;
          setSlots(toResolvedSlots(toText));
          setLockedMinWidth(undefined);
          onCompleteRef.current?.();
          return;
        }

        // Cubic ease-out frontier for crisp left-to-right lock-in
        const eased = 1 - Math.pow(1 - progress, 3);
        const currentLength = Math.max(
          1,
          Math.round(fromChars.length + (toChars.length - fromChars.length) * eased)
        );
        const resolvedCount = Math.floor(eased * toChars.length);
        const shouldFlip = now - lastFlip >= STEP_MS || cachedScramble.length !== currentLength;

        if (shouldFlip) {
          lastFlip = now;
          cachedScramble = Array.from({ length: currentLength }, (_, index) => {
            const targetChar = toChars[index] ?? fromChars[index] ?? "";
            if (index < resolvedCount && index < toChars.length) {
              return toChars[index];
            }
            return pickGlyph(targetChar, charset, cjkCharset);
          });
        }

        const nextSlots: GlyphSlot[] = Array.from({ length: currentLength }, (_, index) => {
          if (index < resolvedCount && index < toChars.length) {
            return { char: toChars[index], resolved: true };
          }
          const targetChar = toChars[index] ?? fromChars[index] ?? "";
          if (/\s/.test(targetChar)) {
            return { char: targetChar, resolved: false };
          }
          return {
            char: cachedScramble[index] ?? pickGlyph(targetChar, charset, cjkCharset),
            resolved: false,
          };
        });

        setSlots(nextSlots);
        frameRef.current = requestAnimationFrame(step);
      };

      frameRef.current = requestAnimationFrame(step);
    },
    [charset, cjkCharset, duration, reduced]
  );

  // Trigger on text change or optional mount
  React.useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      currentTextRef.current = text;
      if (scrambleOnMount) {
        runScramble(text, text);
      }
      return;
    }

    if (currentTextRef.current !== text) {
      runScramble(currentTextRef.current, text);
    }
  }, [runScramble, scrambleOnMount, text]);

  // Imperative replay via playKey
  const prevPlayKeyRef = React.useRef(playKey);
  React.useEffect(() => {
    if (playKey === undefined || playKey === prevPlayKeyRef.current) return;
    prevPlayKeyRef.current = playKey;
    runScramble(text, text);
  }, [playKey, runScramble, text]);

  // Cleanup animation frame on unmount
  React.useEffect(() => {
    return () => {
      cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const handleReplay = React.useCallback(() => {
    runScramble(text, text);
  }, [runScramble, text]);

  const interactiveProps: React.HTMLAttributes<HTMLElement> = {};

  if (trigger === "hover") {
    interactiveProps.onPointerEnter = handleReplay;
    interactiveProps.onFocus = handleReplay;
  } else if (trigger === "click") {
    interactiveProps.role = "button";
    interactiveProps.tabIndex = 0;
    interactiveProps.onClick = handleReplay;
    interactiveProps.onKeyDown = (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        handleReplay();
      }
    };
  }

  const Tag = as;

  return (
    <Tag
      ref={(node: HTMLElement | null) => {
        rootRef.current = node;
      }}
      style={lockedMinWidth ? { minWidth: `${lockedMinWidth}px` } : undefined}
      className={[
        "inline-block tabular-nums",
        trigger === "click"
          ? "cursor-pointer rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          : "",
        trigger === "hover" ? "cursor-default" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...interactiveProps}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline">
        {slots.map((slot, index) => (
          <span
            key={index}
            className={slot.resolved ? "text-current" : "opacity-55"}
          >
            {slot.char}
          </span>
        ))}
      </span>
    </Tag>
  );
}
