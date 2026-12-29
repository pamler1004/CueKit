"use client";

import * as React from "react";
import { useInView, useReducedMotion } from "motion/react";

export interface NumberTickerProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimalPlaces?: number;
  grouping?: boolean;
  className?: string;
}

const strip = Array.from({ length: 30 }, (_, i) => i % 10).join("\n");
const offset = (row: number) => `translate3d(0, ${-row * 1.2}em, 0)`;

function Wheel({ digit, value, enabled }: { digit: number; value: number; enabled: boolean }) {
  const reel = React.useRef<HTMLSpanElement>(null);
  const previous = React.useRef({ digit, value });
  const inFlight = React.useRef<number | null>(null);
  React.useLayoutEffect(() => {
    const node = reel.current;
    const direction = value < previous.current.value ? -1 : 1;
    const from = inFlight.current ?? previous.current.digit;
    previous.current = { digit, value };
    inFlight.current = null;
    if (!node || !enabled || from === digit) return;

    // An adjacent copy handles carries and borrows without reversing the reel.
    const start = direction * (digit - from) < 0 ? from - direction * 10 : from;
    const animation = node.animate(
      [{ transform: offset(10 + start) }, { transform: offset(10 + digit) }],
      { duration: 280, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    return () => {
      // Retarget rapid updates from the visible fractional row, without a layout read.
      const progress = animation.effect?.getComputedTiming().progress;
      if (progress != null && progress < 1) {
        inFlight.current = (start + (digit - start) * progress + 10) % 10;
      }
      animation.cancel();
    };
  }, [digit, value, enabled]);

  return (
    <span className="inline-block h-[1.2em] w-[1ch] overflow-hidden">
      <span ref={reel} className="block whitespace-pre" style={{ transform: offset(10 + digit) }}>
        {strip}
      </span>
    </span>
  );
}

export function NumberTicker({
  value, prefix = "", suffix = "", decimalPlaces = 0, grouping = true, className = "",
}: NumberTickerProps) {
  const host = React.useRef<HTMLSpanElement>(null);
  const visible = useInView(host);
  const reduced = useReducedMotion();
  const places = Number.isFinite(decimalPlaces) ? Math.max(0, Math.min(20, Math.trunc(decimalPlaces))) : 0;
  const formatted = Math.abs(value).toLocaleString("en-US", {
    useGrouping: grouping, minimumFractionDigits: places, maximumFractionDigits: places,
  });
  const before = (value < 0 ? "−" : "") + prefix;
  const point = formatted.indexOf(".") < 0 ? formatted.length : formatted.indexOf(".");

  return (
    <span
      ref={host}
      dir="ltr"
      role="status"
      aria-atomic="true"
      className={`inline-flex whitespace-nowrap font-mono tabular-nums leading-[1.2] text-foreground ${className}`}
    >
      <span className="sr-only">{before}{formatted}{suffix}</span>
      <span aria-hidden className="inline-flex items-center">
        {before && <span className="text-muted-foreground">{before}</span>}
        {Array.from(formatted, (char, index) => {
          // Anchor keys at the decimal point, so adding a thousands group preserves the units reel.
          const key = index - point;
          return /[0-9]/.test(char)
            ? <Wheel key={key} digit={Number(char)} value={value} enabled={visible && !reduced} />
            : <span key={key}>{char}</span>;
        })}
        {suffix && <span className="text-muted-foreground">{suffix}</span>}
      </span>
    </span>
  );
}
