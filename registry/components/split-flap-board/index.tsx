"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

export type SplitFlapSize = "sm" | "md" | "lg";
export type SplitFlapAlign = "left" | "center" | "right";

export interface SplitFlapBoardProps {
  /** Target string rendered across the mechanical tiles */
  value: string;
  /** Fixed board width in tiles; defaults to max(value.length, 8) */
  length?: number;
  size?: SplitFlapSize;
  align?: SplitFlapAlign;
  /** Left-to-right cascade delay between neighboring tiles (ms) */
  staggerMs?: number;
  /** Duration of a single mechanical flap drop (ms) */
  flipDurationMs?: number;
  /** Number of intermediate mechanical glyphs flipped per changed tile */
  stepsPerTile?: number;
  /** Reel glyph sequence used for intermediate Latin/digit flips */
  charset?: string;
  ariaLabel?: string;
  className?: string;
}

const DEFAULT_CHARSET = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.:-+/#%";
const CJK_REGEX = /[\u3000-\u9fff\uf900-\ufaff]/;

const SIZE_STYLES: Record<
  SplitFlapSize,
  { tile: string; glyph: string; cjkGlyph: string; gap: string; chassis: string }
> = {
  sm: {
    tile: "h-9 w-[23px] sm:h-10 sm:w-[27px] rounded-md",
    glyph: "text-[16px] sm:text-[19px]",
    cjkGlyph: "text-[13px] sm:text-[15px]",
    gap: "gap-[3px] sm:gap-1",
    chassis: "p-1.5 sm:p-2 rounded-xl",
  },
  md: {
    tile: "h-14 w-9 sm:w-10 rounded-lg",
    glyph: "text-[25px] sm:text-[28px]",
    cjkGlyph: "text-[19px] sm:text-[21px]",
    gap: "gap-1.5",
    chassis: "p-2.5 rounded-2xl",
  },
  lg: {
    tile: "h-[68px] w-11 sm:h-[72px] sm:w-[50px] rounded-xl",
    glyph: "text-[33px] sm:text-[36px]",
    cjkGlyph: "text-[24px] sm:text-[26px]",
    gap: "gap-1.5 sm:gap-2",
    chassis: "p-3 rounded-2xl",
  },
};

function normalizeTargetChars(value: string, length: number, align: SplitFlapAlign): string[] {
  const raw = Array.from(value).slice(0, length);
  const padCount = Math.max(0, length - raw.length);
  if (padCount === 0) return raw;
  if (align === "right") {
    return [...Array.from({ length: padCount }, () => " "), ...raw];
  }
  if (align === "center") {
    const leftPad = Math.floor(padCount / 2);
    const rightPad = padCount - leftPad;
    return [
      ...Array.from({ length: leftPad }, () => " "),
      ...raw,
      ...Array.from({ length: rightPad }, () => " "),
    ];
  }
  return [...raw, ...Array.from({ length: padCount }, () => " ")];
}

function buildFlipQueue(
  fromChar: string,
  toChar: string,
  steps: number,
  charset: string,
  tileIndex: number
): string[] {
  if (fromChar === toChar) return [];
  const safeSteps = Math.max(1, Math.min(8, steps));
  const pool = Array.from(charset.length > 0 ? charset : DEFAULT_CHARSET);

  // Clean mechanical transition for CJK characters without Latin visual noise
  if (CJK_REGEX.test(toChar) || CJK_REGEX.test(fromChar)) {
    const intermediateCount = Math.min(2, safeSteps - 1);
    const intermediates = Array.from({ length: intermediateCount }, (_, idx) =>
      idx === 0 ? "·" : " "
    );
    return [...intermediates, toChar];
  }

  const upperTo = toChar.toUpperCase();
  const toIdx = pool.indexOf(upperTo);
  const fromIdx = pool.indexOf(fromChar.toUpperCase());
  const queue: string[] = [];

  for (let s = 1; s < safeSteps; s += 1) {
    let pickIdx: number;
    if (toIdx >= 0) {
      const start = fromIdx >= 0 ? fromIdx : (tileIndex * 5 + 3) % pool.length;
      const dist = (toIdx - start + pool.length) % pool.length;
      const stride = Math.max(1, Math.floor((dist || pool.length) / safeSteps));
      pickIdx = (start + stride * s) % pool.length;
    } else {
      pickIdx = (tileIndex * 7 + s * 5) % pool.length;
    }
    const candidate = pool[pickIdx];
    if (candidate !== toChar && candidate !== queue[queue.length - 1]) {
      queue.push(candidate);
    }
  }

  queue.push(toChar);
  return queue;
}

interface TileState {
  current: string;
  previous: string;
  flipId: number;
  flipping: boolean;
  durationMs: number;
}

interface FlapTileProps {
  tile: TileState;
  size: SplitFlapSize;
  reduced: boolean;
}

const FlapTile = React.memo(function FlapTile({ tile, size, reduced }: FlapTileProps) {
  const styles = SIZE_STYLES[size];
  const halfSec = tile.durationMs / 2000;

  const glyphClass = (char: string) =>
    [
      "font-mono font-semibold leading-none tabular-nums select-none text-foreground",
      CJK_REGEX.test(char) ? styles.cjkGlyph : styles.glyph,
    ].join(" ");

  const renderGlyph = (char: string) => (
    <span className={glyphClass(char)}>{char === " " ? "\u00A0" : char}</span>
  );

  return (
    <div
      aria-hidden="true"
      style={{ perspective: "600px" }}
      className={[
        "relative shrink-0 overflow-hidden bg-card ring-1 ring-inset ring-foreground/[0.09] shadow-[0_1px_2px_rgba(0,0,0,0.06)]",
        styles.tile,
      ].join(" ")}
    >
      {/* Static upper half — reveals incoming target glyph behind falling flap */}
      <div className="absolute inset-x-0 top-0 h-1/2 overflow-hidden bg-card">
        <div className="flex h-[200%] w-full items-center justify-center">
          {renderGlyph(tile.current)}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-foreground/[0.015] to-foreground/[0.04]" />
      </div>

      {/* Static lower half — holds previous glyph until landing flap covers it */}
      <div className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden bg-card">
        <div className="flex h-[200%] w-full -translate-y-1/2 items-center justify-center">
          {renderGlyph(tile.flipping && !reduced ? tile.previous : tile.current)}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-foreground/[0.055] to-foreground/[0.015]" />

        {/* Subtle cast shadow projected onto lower plate during fold */}
        {tile.flipping && !reduced && (
          <motion.div
            key={`cast-${tile.flipId}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.16, 0] }}
            transition={{ duration: tile.durationMs / 1000, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-0 bg-foreground"
          />
        )}
      </div>

      {/* Animated falling top flap (0deg -> -90deg) */}
      {tile.flipping && !reduced && (
        <motion.div
          key={`top-${tile.flipId}`}
          initial={{ rotateX: 0 }}
          animate={{ rotateX: -90 }}
          transition={{ duration: halfSec, ease: [0.55, 0.05, 0.9, 0.45] }}
          style={{
            transformOrigin: "50% 100%",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
          }}
          className="absolute inset-x-0 top-0 z-10 h-1/2 overflow-hidden bg-card will-change-transform"
        >
          <div className="flex h-[200%] w-full items-center justify-center">
            {renderGlyph(tile.previous)}
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-foreground/[0.015] to-foreground/[0.04]" />
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.22 }}
            transition={{ duration: halfSec, ease: "easeIn" }}
            className="pointer-events-none absolute inset-0 bg-foreground"
          />
        </motion.div>
      )}

      {/* Animated landing bottom flap (90deg -> 0deg) */}
      {tile.flipping && !reduced && (
        <motion.div
          key={`bot-${tile.flipId}`}
          initial={{ rotateX: 90 }}
          animate={{ rotateX: 0 }}
          transition={{
            duration: halfSec,
            delay: halfSec,
            ease: [0.16, 0.78, 0.3, 1],
          }}
          style={{
            transformOrigin: "50% 0%",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
          }}
          className="absolute inset-x-0 bottom-0 z-20 h-1/2 overflow-hidden bg-card will-change-transform"
        >
          <div className="flex h-[200%] w-full -translate-y-1/2 items-center justify-center">
            {renderGlyph(tile.current)}
          </div>
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-foreground/[0.055] to-foreground/[0.015]" />
          <motion.div
            initial={{ opacity: 0.24 }}
            animate={{ opacity: 0 }}
            transition={{ duration: halfSec, delay: halfSec, ease: "easeOut" }}
            className="pointer-events-none absolute inset-0 bg-foreground"
          />
        </motion.div>
      )}

      {/* Crisp 1px mechanical hinge seam + micro side notches */}
      <div className="pointer-events-none absolute inset-x-0 top-1/2 z-30 h-px -translate-y-1/2 bg-foreground/[0.15]" />
      <span className="pointer-events-none absolute left-0 top-1/2 z-30 h-[5px] w-[2px] -translate-y-1/2 rounded-r-full bg-foreground/[0.22]" />
      <span className="pointer-events-none absolute right-0 top-1/2 z-30 h-[5px] w-[2px] -translate-y-1/2 rounded-l-full bg-foreground/[0.22]" />
    </div>
  );
});

export function SplitFlapBoard({
  value,
  length,
  size = "md",
  align = "left",
  staggerMs = 28,
  flipDurationMs = 120,
  stepsPerTile = 4,
  charset = DEFAULT_CHARSET,
  ariaLabel,
  className = "",
}: SplitFlapBoardProps) {
  const reduced = Boolean(useReducedMotion());
  const boardLength = Math.max(1, length ?? Math.max(Array.from(value).length, 8));
  const targetChars = React.useMemo(
    () => normalizeTargetChars(value, boardLength, align),
    [value, boardLength, align]
  );

  const [tiles, setTiles] = React.useState<TileState[]>(() =>
    targetChars.map((ch) => ({
      current: ch,
      previous: ch,
      flipId: 0,
      flipping: false,
      durationMs: flipDurationMs,
    }))
  );

  const timersRef = React.useRef<Set<number>>(new Set());
  const currentCharsRef = React.useRef<string[]>(targetChars);

  const clearAllTimers = React.useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current.clear();
  }, []);

  React.useEffect(() => {
    return clearAllTimers;
  }, [clearAllTimers]);

  React.useEffect(() => {
    clearAllTimers();

    if (reduced) {
      currentCharsRef.current = targetChars;
      setTiles(
        targetChars.map((ch) => ({
          current: ch,
          previous: ch,
          flipId: 0,
          flipping: false,
          durationMs: flipDurationMs,
        }))
      );
      return;
    }

    // Ensure tile count matches boardLength immediately if resized
    if (currentCharsRef.current.length !== boardLength) {
      const resized = Array.from({ length: boardLength }, (_, i) => currentCharsRef.current[i] ?? " ");
      currentCharsRef.current = resized;
      setTiles((prev) =>
        Array.from({ length: boardLength }, (_, i) =>
          prev[i] ?? {
            current: " ",
            previous: " ",
            flipId: 0,
            flipping: false,
            durationMs: flipDurationMs,
          }
        )
      );
    }

    const baseDuration = Math.max(70, flipDurationMs);
    const landingDuration = Math.round(baseDuration * 1.25);

    targetChars.forEach((targetChar, tileIndex) => {
      const fromChar = currentCharsRef.current[tileIndex] ?? " ";
      if (fromChar === targetChar) return;

      const queue = buildFlipQueue(fromChar, targetChar, stepsPerTile, charset, tileIndex);
      if (queue.length === 0) return;

      const scheduleStep = (stepIdx: number, delayMs: number) => {
        const timerId = window.setTimeout(() => {
          timersRef.current.delete(timerId);
          const nextChar = queue[stepIdx];
          const isLast = stepIdx === queue.length - 1;
          const stepDur = isLast ? landingDuration : baseDuration;

          const prevChar = currentCharsRef.current[tileIndex] ?? " ";
          currentCharsRef.current[tileIndex] = nextChar;

          setTiles((prev) => {
            if (tileIndex >= prev.length) return prev;
            const copy = prev.slice();
            copy[tileIndex] = {
              current: nextChar,
              previous: prevChar,
              flipId: prev[tileIndex].flipId + 1,
              flipping: true,
              durationMs: stepDur,
            };
            return copy;
          });

          if (!isLast) {
            scheduleStep(stepIdx + 1, stepDur);
          } else {
            const settleId = window.setTimeout(() => {
              timersRef.current.delete(settleId);
              setTiles((prev) => {
                if (tileIndex >= prev.length) return prev;
                const copy = prev.slice();
                copy[tileIndex] = {
                  ...copy[tileIndex],
                  previous: nextChar,
                  flipping: false,
                };
                return copy;
              });
            }, stepDur + 16);
            timersRef.current.add(settleId);
          }
        }, delayMs);

        timersRef.current.add(timerId);
      };

      scheduleStep(0, tileIndex * Math.max(0, staggerMs));
    });
  }, [boardLength, charset, clearAllTimers, flipDurationMs, reduced, staggerMs, stepsPerTile, targetChars]);

  const styles = SIZE_STYLES[size];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={ariaLabel ?? value.trim()}
      className={[
        "inline-flex max-w-full items-center bg-muted/55 ring-1 ring-inset ring-foreground/[0.07] shadow-[inset_0_1px_2px_rgba(0,0,0,0.04)]",
        styles.chassis,
        styles.gap,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {tiles.map((tile, index) => (
        <FlapTile key={index} tile={tile} size={size} reduced={reduced} />
      ))}
      <span className="sr-only">{value}</span>
    </div>
  );
}

export default SplitFlapBoard;
