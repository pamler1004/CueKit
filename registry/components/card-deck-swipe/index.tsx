"use client";

import {
  useCallback,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from "motion/react";
import { RotateCcw } from "lucide-react";

export type CardDeckDirection = "left" | "right";

export interface CardDeckItem {
  id: string;
  title: ReactNode;
  subtitle?: ReactNode;
  tag?: ReactNode;
  meta?: ReactNode;
  artwork?: ReactNode;
  content?: ReactNode;
}

export interface CardDeckDecision {
  id: string;
  direction: CardDeckDirection;
}

export interface CardDeckSwipeProps {
  items: readonly CardDeckItem[];
  /** Controlled history of dismissed cards in swipe order. */
  dismissed?: readonly CardDeckDecision[];
  /** Initial dismissed history for uncontrolled mode. */
  defaultDismissed?: readonly CardDeckDecision[];
  /** Called whenever the dismissed stack changes (swipe, undo, or reset). */
  onDismissedChange?: (next: CardDeckDecision[]) => void;
  /** Called when the top card is swiped left or right. */
  onSwipe?: (item: CardDeckItem, direction: CardDeckDirection) => void;
  /** Called when the most recently swiped card is restored. */
  onUndo?: (item: CardDeckItem) => void;
  /** Called when the entire deck is reset. */
  onReset?: () => void;
  /** Horizontal drag distance (px) required to commit a swipe. */
  swipeThreshold?: number;
  /** Horizontal fling velocity (px/s) required to commit a swipe. */
  velocityThreshold?: number;
  /** Maximum number of visible cards stacked in depth. */
  visibleCount?: number;
  /** Label shown on the left-swipe hint badge. */
  leftLabel?: string;
  /** Label shown on the right-swipe hint badge. */
  rightLabel?: string;
  /** Empty-state title shown once all cards have been reviewed. */
  emptyTitle?: ReactNode;
  /** Empty-state reset button label. */
  resetLabel?: string;
  /** Accessible label for the deck region. */
  ariaLabel?: string;
  className?: string;
}

const DECK_SPRING = { type: "spring" as const, stiffness: 430, damping: 33, mass: 0.72 };
const EXIT_EASE = [0.22, 1, 0.36, 1] as const;

interface ActiveDeckCardProps {
  item: CardDeckItem;
  index: number;
  total: number;
  reentryDirection: CardDeckDirection | null;
  swipeThreshold: number;
  velocityThreshold: number;
  leftLabel: string;
  rightLabel: string;
  reduced: boolean;
  onCommit: (direction: CardDeckDirection) => void;
}

function ActiveDeckCard({
  item,
  index,
  total,
  reentryDirection,
  swipeThreshold,
  velocityThreshold,
  leftLabel,
  rightLabel,
  reduced,
  onCommit,
}: ActiveDeckCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 0, 220], reduced ? [0, 0, 0] : [-10, 0, 10]);
  const rightBadgeOpacity = useTransform(x, [22, 92], [0, 1]);
  const leftBadgeOpacity = useTransform(x, [-92, -22], [1, 0]);
  const rightBadgeScale = useTransform(x, [22, 92], [0.92, 1]);
  const leftBadgeScale = useTransform(x, [-92, -22], [1, 0.92]);

  function handleDragEnd(_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    const absOffset = Math.abs(info.offset.x);
    const absVelocity = Math.abs(info.velocity.x);
    if (absOffset >= swipeThreshold || (absOffset >= 32 && absVelocity >= velocityThreshold)) {
      const dir: CardDeckDirection =
        info.offset.x !== 0
          ? info.offset.x > 0
            ? "right"
            : "left"
          : info.velocity.x > 0
            ? "right"
            : "left";
      onCommit(dir);
    }
  }

  const cardVariants = {
    enter:
      reentryDirection && !reduced
        ? {
            x: reentryDirection === "right" ? 210 : -210,
            y: -8,
            rotate: reentryDirection === "right" ? 9 : -9,
            scale: 0.96,
            opacity: 0,
          }
        : {
            x: 0,
            y: 10,
            rotate: 0,
            scale: 0.955,
            opacity: 0.85,
          },
    center: { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 },
    exit: (exitDir: CardDeckDirection | undefined) => {
      const dir = exitDir ?? "right";
      if (reduced) {
        return { opacity: 0, transition: { duration: 0.14 } };
      }
      return {
        x: dir === "right" ? 310 : -310,
        y: 18,
        rotate: dir === "right" ? 15 : -15,
        opacity: 0,
        transition: { duration: 0.24, ease: EXIT_EASE },
      };
    },
  };

  return (
    <motion.div
      style={{ x, rotate, zIndex: 30 }}
      variants={cardVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={reduced ? { duration: 0.14 } : DECK_SPRING}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.78}
      dragMomentum={false}
      onDragEnd={handleDragEnd}
      whileDrag={reduced ? undefined : { scale: 1.01 }}
      className={[
        "absolute inset-0 flex cursor-grab select-none flex-col overflow-hidden rounded-2xl border border-border/90 bg-card p-4 text-foreground",
        "shadow-[0_6px_22px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04),inset_0_1px_0_rgba(255,255,255,0.75)]",
        "dark:shadow-[0_12px_28px_rgba(0,0,0,0.45),0_1px_2px_rgba(0,0,0,0.3),inset_0_1px_0_rgba(255,255,255,0.06)]",
        "active:cursor-grabbing touch-pan-y",
      ].join(" ")}
    >
      {/* Left / right directional hint badges */}
      <motion.div
        aria-hidden
        style={{ opacity: rightBadgeOpacity, scale: rightBadgeScale }}
        className="pointer-events-none absolute top-3.5 left-3.5 z-20 rounded-full border border-emerald-500/40 bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-emerald-700 backdrop-blur-sm dark:border-emerald-400/35 dark:bg-emerald-400/15 dark:text-emerald-300"
      >
        {rightLabel}
      </motion.div>
      <motion.div
        aria-hidden
        style={{ opacity: leftBadgeOpacity, scale: leftBadgeScale }}
        className="pointer-events-none absolute top-3.5 right-3.5 z-20 rounded-full border border-rose-500/40 bg-rose-500/12 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-rose-700 backdrop-blur-sm dark:border-rose-400/35 dark:bg-rose-400/15 dark:text-rose-300"
      >
        {leftLabel}
      </motion.div>

      {/* Card header */}
      <div className="flex items-center justify-between gap-2">
        {item.tag ? (
          <span className="inline-flex h-6 items-center rounded-full border border-border/80 bg-muted/70 px-2.5 text-[11px] font-medium text-muted-foreground">
            {item.tag}
          </span>
        ) : (
          <span />
        )}
        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
      </div>

      {/* Artwork / preview slot */}
      {item.artwork && (
        <div className="mt-3 flex-1 overflow-hidden rounded-xl border border-border/70 bg-muted/40">
          {item.artwork}
        </div>
      )}

      {/* Body copy */}
      <div className="mt-3">
        <h3 className="text-[15px] font-semibold leading-snug tracking-[-0.02em] text-foreground">
          {item.title}
        </h3>
        {item.subtitle && (
          <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">
            {item.subtitle}
          </p>
        )}
        {item.content}
      </div>

      {item.meta && (
        <div className="mt-2.5 flex items-center justify-between border-t border-border/70 pt-2 text-[11px] text-muted-foreground">
          {item.meta}
        </div>
      )}
    </motion.div>
  );
}

export function CardDeckSwipe({
  items,
  dismissed: controlledDismissed,
  defaultDismissed = [],
  onDismissedChange,
  onSwipe,
  onUndo,
  onReset,
  swipeThreshold = 96,
  velocityThreshold = 460,
  visibleCount = 4,
  leftLabel = "Skip",
  rightLabel = "Keep",
  emptyTitle = "Deck reviewed",
  resetLabel = "Reset deck",
  ariaLabel = "Swipeable card deck",
  className = "",
}: CardDeckSwipeProps) {
  const reduced = Boolean(useReducedMotion());
  const isControlled = controlledDismissed !== undefined;
  const [uncontrolledDismissed, setUncontrolledDismissed] = useState<CardDeckDecision[]>(() => [
    ...defaultDismissed,
  ]);
  const dismissed = isControlled ? controlledDismissed : uncontrolledDismissed;

  const [prevDismissed, setPrevDismissed] = useState<readonly CardDeckDecision[]>(dismissed);
  const [reentry, setReentry] = useState<{ id: string; direction: CardDeckDirection } | null>(null);

  // Synchronously derive undo re-entry direction when dismissed shrinks by one.
  if (dismissed !== prevDismissed) {
    setPrevDismissed(dismissed);
    if (dismissed.length === prevDismissed.length - 1 && prevDismissed.length > 0) {
      const popped = prevDismissed[prevDismissed.length - 1];
      if (popped && !dismissed.some((d) => d.id === popped.id)) {
        setReentry({ id: popped.id, direction: popped.direction });
      }
    } else {
      setReentry(null);
    }
  }

  const exitDirection: CardDeckDirection =
    dismissed[dismissed.length - 1]?.direction ?? "right";

  const dismissedIds = new Set(dismissed.map((entry) => entry.id));
  const remaining = items.filter((item) => !dismissedIds.has(item.id));
  const topCard = remaining[0];
  const topOriginalIndex = topCard ? items.findIndex((i) => i.id === topCard.id) : -1;

  const commitDismissed = useCallback(
    (next: CardDeckDecision[]) => {
      if (!isControlled) {
        setUncontrolledDismissed(next);
      }
      onDismissedChange?.(next);
    },
    [isControlled, onDismissedChange],
  );

  const handleSwipe = useCallback(
    (direction: CardDeckDirection) => {
      if (!topCard) return;
      const next = [...dismissed, { id: topCard.id, direction }];
      commitDismissed(next);
      onSwipe?.(topCard, direction);
    },
    [commitDismissed, dismissed, onSwipe, topCard],
  );

  const handleUndo = useCallback(() => {
    if (dismissed.length === 0) return;
    const last = dismissed[dismissed.length - 1];
    const restoredItem = items.find((item) => item.id === last.id);
    commitDismissed(dismissed.slice(0, -1));
    if (restoredItem) {
      onUndo?.(restoredItem);
    }
  }, [commitDismissed, dismissed, items, onUndo]);

  const handleReset = useCallback(() => {
    commitDismissed([]);
    onReset?.();
  }, [commitDismissed, onReset]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      handleSwipe("left");
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      handleSwipe("right");
    } else if (event.key === "Backspace" || event.key === "z" || event.key === "Z") {
      event.preventDefault();
      handleUndo();
    } else if ((event.key === "Enter" || event.key === " ") && remaining.length === 0) {
      event.preventDefault();
      handleReset();
    }
  }

  const stackCards = remaining.slice(1, Math.max(1, visibleCount));

  return (
    <div
      role="region"
      aria-roledescription="card deck"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={[
        "relative h-[248px] w-[276px] select-none rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background",
        className,
      ].join(" ")}
    >
      {/* Background depth stack */}
      {stackCards.map((card, i) => {
        const depth = i + 1;
        const scale = Math.max(0.84, 1 - depth * 0.045);
        const yOffset = depth * 11;
        const opacity = Math.max(0.45, 1 - depth * 0.16);
        return (
          <motion.div
            key={card.id}
            aria-hidden
            initial={false}
            animate={{ scale, y: yOffset, opacity }}
            transition={reduced ? { duration: 0.12 } : DECK_SPRING}
            style={{ zIndex: 20 - depth, transformOrigin: "50% 100%" }}
            className={[
              "pointer-events-none absolute inset-0 flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-card p-4 text-foreground",
              "shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:shadow-[0_6px_18px_rgba(0,0,0,0.34)]",
            ].join(" ")}
          >
            <div className="flex items-center justify-between gap-2 opacity-60">
              {card.tag ? (
                <span className="inline-flex h-6 items-center rounded-full border border-border/70 bg-muted/60 px-2.5 text-[11px] font-medium text-muted-foreground">
                  {card.tag}
                </span>
              ) : (
                <span />
              )}
            </div>
            {card.artwork && (
              <div className="mt-3 flex-1 overflow-hidden rounded-xl border border-border/60 bg-muted/35 opacity-70">
                {card.artwork}
              </div>
            )}
            <div className="mt-3 opacity-60">
              <div className="truncate text-[15px] font-semibold tracking-[-0.02em] text-foreground">
                {card.title}
              </div>
            </div>
          </motion.div>
        );
      })}

      {/* Active draggable top card */}
      <AnimatePresence mode="popLayout" custom={exitDirection}>
        {topCard ? (
          <ActiveDeckCard
            key={topCard.id}
            item={topCard}
            index={topOriginalIndex}
            total={items.length}
            reentryDirection={reentry?.id === topCard.id ? reentry.direction : null}
            swipeThreshold={swipeThreshold}
            velocityThreshold={velocityThreshold}
            leftLabel={leftLabel}
            rightLabel={rightLabel}
            reduced={reduced}
            onCommit={handleSwipe}
          />
        ) : (
          <motion.div
            key="deck-empty"
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EXIT_EASE }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/35 p-5 text-center"
          >
            <p className="text-sm font-medium text-foreground">{emptyTitle}</p>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-foreground px-3.5 text-[13px] font-medium text-background transition-transform duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] motion-reduce:active:scale-100"
            >
              <RotateCcw size={13} strokeWidth={1.8} />
              <span>{resetLabel}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Screen reader live status */}
      <span className="sr-only" aria-live="polite">
        {topCard
          ? `${topOriginalIndex + 1} / ${items.length}`
          : typeof emptyTitle === "string"
            ? emptyTitle
            : "0"}
      </span>
    </div>
  );
}
