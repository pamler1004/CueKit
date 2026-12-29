"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimate, useReducedMotion } from "motion/react";
import { Check, Stamp } from "lucide-react";

export interface TicketMetadataField {
  label: string;
  value: string;
}

export interface PerforatedTicketCardProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  /** Deterministic serial string rendered as monospace text & vector barcode. */
  serial: string;
  metadata?: readonly TicketMetadataField[];
  /** Perforation seam layout orientation. */
  orientation?: "horizontal" | "vertical";
  /** Controlled redeemed / validated state. */
  redeemed?: boolean;
  /** Initial redeemed state for uncontrolled mode. */
  defaultRedeemed?: boolean;
  /** Called whenever redeemed state changes. */
  onRedeemedChange?: (redeemed: boolean) => void;
  /** Primary action button label before redemption. */
  redeemLabel?: string;
  /** Button label once validated. */
  redeemedLabel?: string;
  /** Main ink text inside the stamped seal. */
  stampText?: string;
  /** Secondary monospace code inside the stamp seal. */
  stampSubtext?: string;
  className?: string;
}

const STAMP_SPRING = { type: "spring" as const, stiffness: 520, damping: 28, mass: 0.65 };

// Deterministic barcode geometry derived strictly from serial characters
function buildBarcodeBars(serial: string): Array<{ x: number; w: number }> {
  const source = serial.length > 0 ? serial : "CUEKIT-0001";
  const bars: Array<{ x: number; w: number }> = [];
  let cursor = 0;
  for (let i = 0; i < 34; i++) {
    const code = source.charCodeAt(i % source.length) + i * 17;
    const width = code % 5 === 0 ? 3 : code % 2 === 0 ? 2 : 1;
    const gap = code % 3 === 0 ? 2 : 1.5;
    bars.push({ x: cursor, w: width });
    cursor += width + gap;
    if (cursor > 118) break;
  }
  return bars;
}

function TicketBarcode({ serial, className = "" }: { serial: string; className?: string }) {
  const bars = useMemo(() => buildBarcodeBars(serial), [serial]);
  return (
    <svg
      viewBox="0 0 122 28"
      className={`h-7 w-full text-foreground ${className}`}
      aria-hidden
    >
      {bars.map((bar, idx) => (
        <rect
          key={`${bar.x}-${idx}`}
          x={bar.x}
          y={0}
          width={bar.w}
          height={28}
          rx={0.4}
          fill="currentColor"
          fillOpacity={idx % 4 === 0 ? 0.88 : 0.65}
        />
      ))}
    </svg>
  );
}

export function PerforatedTicketCard({
  title,
  subtitle,
  eyebrow,
  serial,
  metadata = [],
  orientation = "horizontal",
  redeemed: controlledRedeemed,
  defaultRedeemed = false,
  onRedeemedChange,
  redeemLabel = "Validate",
  redeemedLabel = "Validated",
  stampText = "VERIFIED",
  stampSubtext,
  className = "",
}: PerforatedTicketCardProps) {
  const reduced = Boolean(useReducedMotion());
  const isControlled = controlledRedeemed !== undefined;
  const [uncontrolledRedeemed, setUncontrolledRedeemed] = useState(defaultRedeemed);
  const [scope, animate] = useAnimate<HTMLElement>();
  const prevRedeemedRef = useRef<boolean>(isControlled ? controlledRedeemed : defaultRedeemed);

  const isRedeemed = isControlled ? controlledRedeemed : uncontrolledRedeemed;
  const isHorizontal = orientation === "horizontal";

  useEffect(() => {
    const wasRedeemed = prevRedeemedRef.current;
    prevRedeemedRef.current = isRedeemed;
    if (!wasRedeemed && isRedeemed && !reduced && scope.current) {
      void animate(
        scope.current,
        { y: [0, 2.5, 0], scale: [1, 0.992, 1] },
        { duration: 0.18, ease: [0.22, 1, 0.36, 1] },
      );
    }
  }, [animate, isRedeemed, reduced, scope]);

  const handleToggleRedeem = useCallback(() => {
    const next = !isRedeemed;
    if (!isControlled) {
      setUncontrolledRedeemed(next);
    }
    onRedeemedChange?.(next);
  }, [isControlled, isRedeemed, onRedeemedChange]);

  // True transparent semicircular cutouts along the perforation seam via composite radial masks.
  const notchMaskStyle = isHorizontal
    ? {
        maskImage:
          "radial-gradient(circle 10px at 68% 0%, transparent 9.5px, #000 10px), radial-gradient(circle 10px at 68% 100%, transparent 9.5px, #000 10px)",
        WebkitMaskImage:
          "radial-gradient(circle 10px at 68% 0%, transparent 9.5px, #000 10px), radial-gradient(circle 10px at 68% 100%, transparent 9.5px, #000 10px)",
        maskComposite: "intersect" as const,
        WebkitMaskComposite: "source-in" as const,
      }
    : {
        maskImage:
          "radial-gradient(circle 10px at 0% 66%, transparent 9.5px, #000 10px), radial-gradient(circle 10px at 100% 66%, transparent 9.5px, #000 10px)",
        WebkitMaskImage:
          "radial-gradient(circle 10px at 0% 66%, transparent 9.5px, #000 10px), radial-gradient(circle 10px at 100% 66%, transparent 9.5px, #000 10px)",
        maskComposite: "intersect" as const,
        WebkitMaskComposite: "source-in" as const,
      };

  return (
    <motion.article
      ref={scope}
      className={[
        "relative w-full select-none text-foreground drop-shadow-[0_2px_8px_rgba(0,0,0,0.06)] dark:drop-shadow-[0_10px_24px_rgba(0,0,0,0.45)]",
        isHorizontal ? "max-w-[432px]" : "max-w-[292px]",
        className,
      ].join(" ")}
    >
      {/* Die-cut masked ticket body */}
      <div
        style={notchMaskStyle}
        className={[
          "relative flex overflow-hidden rounded-2xl border border-border bg-card",
          isHorizontal ? "flex-row items-stretch" : "flex-col",
        ].join(" ")}
      >
        {/* Main pass section */}
        <div
          className={[
            "relative flex flex-col justify-between p-4 sm:p-5",
            isHorizontal ? "w-[68%] pr-5" : "min-h-[162px] pb-5",
          ].join(" ")}
        >
          <div>
            {eyebrow && (
              <div className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
                {eyebrow}
              </div>
            )}
            <h3 className="mt-1 text-[16px] font-semibold leading-snug tracking-[-0.02em] text-foreground">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">{subtitle}</p>
            )}
          </div>

          {metadata.length > 0 && (
            <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-border/75 pt-3">
              {metadata.map((field) => (
                <div key={field.label} className="min-w-0">
                  <dt className="text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
                    {field.label}
                  </dt>
                  <dd className="mt-0.5 truncate font-mono text-[12px] font-medium tabular-nums text-foreground">
                    {field.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {/* Tactile validated ink seal */}
          <AnimatePresence>
            {isRedeemed && (
              <motion.div
                role="status"
                aria-live="polite"
                initial={
                  reduced
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 1.85, rotate: -18 }
                }
                animate={
                  reduced
                    ? { opacity: 1, rotate: -10 }
                    : { opacity: 1, scale: 1, rotate: -11 }
                }
                exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.14 } }}
                transition={reduced ? { duration: 0.12 } : STAMP_SPRING}
                className={[
                  "pointer-events-none absolute right-3.5 bottom-3.5 z-20 rounded-lg border-2 border-emerald-600/75 bg-card/85 px-2.5 py-1 text-center backdrop-blur-[2px]",
                  "shadow-[inset_0_0_0_2px_rgba(16,185,129,0.16)] dark:border-emerald-400/75 dark:bg-card/80",
                ].join(" ")}
              >
                <div className="font-mono text-[11px] font-bold tracking-[0.16em] text-emerald-700 dark:text-emerald-300">
                  {stampText}
                </div>
                {stampSubtext && (
                  <div className="font-mono text-[9px] tabular-nums tracking-[0.08em] text-emerald-700/80 dark:text-emerald-300/80">
                    {stampSubtext}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Dashed perforation seam */}
        <div
          aria-hidden
          className={
            isHorizontal
              ? "pointer-events-none absolute inset-y-3 left-[68%] -translate-x-px border-l border-dashed border-border"
              : "pointer-events-none absolute inset-x-3 top-[66%] -translate-y-px border-t border-dashed border-border"
          }
        />

        {/* Tear-off stub with barcode & redeem action */}
        <div
          className={[
            "flex flex-col justify-between gap-3 bg-muted/35 p-4",
            isHorizontal ? "w-[32%] pl-4" : "min-h-[84px] pt-4",
          ].join(" ")}
        >
          <div className={isHorizontal ? "space-y-1.5" : "flex items-center justify-between gap-3"}>
            <div className={isHorizontal ? "" : "w-32 shrink-0"}>
              <TicketBarcode serial={serial} />
            </div>
            <div className="font-mono text-[10px] tabular-nums tracking-[0.06em] text-muted-foreground">
              {serial}
            </div>
          </div>

          <button
            type="button"
            aria-pressed={isRedeemed}
            onClick={handleToggleRedeem}
            className={[
              "inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-[12px] font-medium transition-[background-color,color,border-color,transform] duration-150",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] motion-reduce:active:scale-100",
              isRedeemed
                ? "border border-emerald-500/40 bg-emerald-500/12 text-emerald-700 hover:bg-emerald-500/18 dark:border-emerald-400/35 dark:bg-emerald-400/15 dark:text-emerald-300"
                : "bg-foreground text-background hover:opacity-90",
            ].join(" ")}
          >
            {isRedeemed ? (
              <>
                <Check size={13} strokeWidth={2.2} />
                <span>{redeemedLabel}</span>
              </>
            ) : (
              <>
                <Stamp size={13} strokeWidth={1.8} />
                <span>{redeemLabel}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Crisp 1px semicircular border arcs matching the transparent die-cut notches */}
      {isHorizontal ? (
        <>
          <svg
            aria-hidden
            viewBox="0 0 22 12"
            className="pointer-events-none absolute top-0 left-[68%] h-[12px] w-[22px] -translate-x-1/2 text-border"
          >
            <path d="M 1 0 A 10 10 0 0 0 21 0" fill="none" stroke="currentColor" strokeWidth="1" />
          </svg>
          <svg
            aria-hidden
            viewBox="0 0 22 12"
            className="pointer-events-none absolute bottom-0 left-[68%] h-[12px] w-[22px] -translate-x-1/2 text-border"
          >
            <path d="M 1 12 A 10 10 0 0 1 21 12" fill="none" stroke="currentColor" strokeWidth="1" />
          </svg>
        </>
      ) : (
        <>
          <svg
            aria-hidden
            viewBox="0 0 12 22"
            className="pointer-events-none absolute top-[66%] left-0 h-[22px] w-[12px] -translate-y-1/2 text-border"
          >
            <path d="M 0 1 A 10 10 0 0 1 0 21" fill="none" stroke="currentColor" strokeWidth="1" />
          </svg>
          <svg
            aria-hidden
            viewBox="0 0 12 22"
            className="pointer-events-none absolute top-[66%] right-0 h-[22px] w-[12px] -translate-y-1/2 text-border"
          >
            <path d="M 12 1 A 10 10 0 0 0 12 21" fill="none" stroke="currentColor" strokeWidth="1" />
          </svg>
        </>
      )}
    </motion.article>
  );
}
