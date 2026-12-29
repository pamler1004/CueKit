import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw, Undo2 } from "lucide-react";
import { CardDeckSwipe, type CardDeckDecision, type CardDeckItem } from "./index";

const COPY = {
  zh: {
    leftLabel: "略过",
    rightLabel: "保留",
    emptyTitle: "全部提案已审阅",
    resetLabel: "重置牌堆",
    ariaLabel: "可拖拽叠牌审阅栈",
    skipBtn: "略过",
    keepBtn: "保留",
    undoBtn: "撤销",
    resetBtn: "重置",
    remaining: "剩余",
    kept: "已保留",
    skipped: "已略过",
    hint: "拖拽或按 ← / → 键切换",
    cards: [
      {
        id: "aperture",
        tag: "光圈研究",
        title: "昼夜光圈转场",
        subtitle: "从触发点向外扩散的单色细光环，520ms 阻尼收束。",
        metaLeft: "方案 01",
        metaRight: "60fps",
      },
      {
        id: "contour",
        tag: "空间层次",
        title: "等高线灰度表面",
        subtitle: "用 1px 描边与轻投影取代厚重背景色，保持画廊克制感。",
        metaLeft: "方案 02",
        metaRight: "OKLCH",
      },
      {
        id: "prism",
        tag: "物理手感",
        title: "快阻尼机械回弹",
        subtitle: "跟手拖拽与速度阈值判定，松手瞬间沿惯性利落飞出。",
        metaLeft: "方案 03",
        metaRight: "stiff 430",
      },
      {
        id: "signal",
        tag: "检索反馈",
        title: "脉冲信号轨迹卡",
        subtitle: "用等宽数字与节律波形表达实时流式状态，无眩光干扰。",
        metaLeft: "方案 04",
        metaRight: "12 ms",
      },
    ],
  },
  en: {
    leftLabel: "Skip",
    rightLabel: "Keep",
    emptyTitle: "All proposals reviewed",
    resetLabel: "Reset deck",
    ariaLabel: "Swipeable proposal card deck",
    skipBtn: "Skip",
    keepBtn: "Keep",
    undoBtn: "Undo",
    resetBtn: "Reset",
    remaining: "Left",
    kept: "Kept",
    skipped: "Skipped",
    hint: "Drag or press ← / → keys",
    cards: [
      {
        id: "aperture",
        tag: "Optics",
        title: "Iris Theme Transition",
        subtitle: "Monochrome aperture ring expanding from the trigger in 520ms.",
        metaLeft: "Study 01",
        metaRight: "60fps",
      },
      {
        id: "contour",
        tag: "Surface",
        title: "Tonal Contour Planes",
        subtitle: "Hairline 1px borders and whispered shadows over flat neutral cards.",
        metaLeft: "Study 02",
        metaRight: "OKLCH",
      },
      {
        id: "prism",
        tag: "Physics",
        title: "Fast-Damped Fling",
        subtitle: "Velocity-aware swipe threshold with spring re-entry on undo.",
        metaLeft: "Study 03",
        metaRight: "stiff 430",
      },
      {
        id: "signal",
        tag: "Telemetry",
        title: "Signal Cadence Card",
        subtitle: "Tabular figures and quiet wave geometry for live streaming states.",
        metaLeft: "Study 04",
        metaRight: "12 ms",
      },
    ],
  },
} as const;

function CardArtwork({ variant }: { variant: string }) {
  if (variant === "aperture") {
    return (
      <svg viewBox="0 0 240 96" className="h-full w-full text-foreground" aria-hidden>
        <defs>
          <radialGradient id="cue-deck-ap" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.16" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="240" height="96" fill="url(#cue-deck-ap)" />
        <circle cx="120" cy="48" r="34" fill="none" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
        <circle cx="120" cy="48" r="22" fill="none" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" />
        <circle cx="120" cy="48" r="10" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
        <line x1="28" y1="48" x2="212" y2="48" stroke="currentColor" strokeOpacity="0.12" strokeDasharray="2 4" />
      </svg>
    );
  }
  if (variant === "contour") {
    return (
      <svg viewBox="0 0 240 96" className="h-full w-full text-foreground" aria-hidden>
        <path d="M0 78 Q 62 34, 124 54 T 240 36" fill="none" stroke="currentColor" strokeOpacity="0.24" strokeWidth="1.2" />
        <path d="M0 64 Q 70 20, 134 42 T 240 24" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="1" />
        <path d="M0 90 Q 56 50, 120 68 T 240 50" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />
        <rect x="18" y="14" width="38" height="14" rx="4" fill="currentColor" fillOpacity="0.08" />
        <circle cx="196" cy="24" r="4" fill="currentColor" fillOpacity="0.3" />
      </svg>
    );
  }
  if (variant === "prism") {
    return (
      <svg viewBox="0 0 240 96" className="h-full w-full text-foreground" aria-hidden>
        <polygon points="120,12 162,80 78,80" fill="currentColor" fillOpacity="0.06" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.2" />
        <polygon points="120,12 162,80 120,66" fill="currentColor" fillOpacity="0.12" />
        <line x1="20" y1="54" x2="100" y2="46" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />
        <line x1="142" y1="48" x2="220" y2="34" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
        <line x1="145" y1="52" x2="220" y2="62" stroke="currentColor" strokeOpacity="0.15" strokeWidth="1" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 240 96" className="h-full w-full text-foreground" aria-hidden>
      {Array.from({ length: 19 }).map((_, idx) => {
        const h = 14 + Math.round(Math.abs(Math.sin((idx + 1) * 0.62)) * 46);
        const x = 24 + idx * 10.5;
        return (
          <rect
            key={idx}
            x={x}
            y={48 - h / 2}
            width="4"
            height={h}
            rx="2"
            fill="currentColor"
            fillOpacity={idx % 3 === 0 ? 0.34 : 0.14}
          />
        );
      })}
    </svg>
  );
}

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const t = COPY[locale];
  const [dismissed, setDismissed] = useState<CardDeckDecision[]>([]);

  const items: CardDeckItem[] = useMemo(
    () =>
      t.cards.map((card) => ({
        id: card.id,
        tag: card.tag,
        title: card.title,
        subtitle: card.subtitle,
        artwork: <CardArtwork variant={card.id} />,
        meta: (
          <>
            <span>{card.metaLeft}</span>
            <span className="font-mono tabular-nums text-foreground/80">{card.metaRight}</span>
          </>
        ),
      })),
    [t],
  );

  const dismissedIds = new Set(dismissed.map((d) => d.id));
  const topCard = items.find((item) => !dismissedIds.has(item.id));
  const keptCount = dismissed.filter((d) => d.direction === "right").length;
  const skippedCount = dismissed.filter((d) => d.direction === "left").length;
  const remainingCount = items.length - dismissed.length;

  function triggerSwipe(direction: "left" | "right") {
    if (!topCard) return;
    setDismissed((prev) => [...prev, { id: topCard.id, direction }]);
  }

  function triggerUndo() {
    setDismissed((prev) => prev.slice(0, -1));
  }

  function triggerReset() {
    setDismissed([]);
  }

  const deck = (
    <CardDeckSwipe
      items={items}
      dismissed={dismissed}
      onDismissedChange={setDismissed}
      leftLabel={t.leftLabel}
      rightLabel={t.rightLabel}
      emptyTitle={t.emptyTitle}
      resetLabel={t.resetLabel}
      ariaLabel={t.ariaLabel}
      className={compact ? "h-[234px] w-[268px]" : "h-[264px] w-[296px]"}
    />
  );

  if (compact) {
    return <div className="pb-5">{deck}</div>;
  }

  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-7">
      <div className="pb-5">{deck}</div>

      <div className="flex flex-col items-center gap-3">
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <span>
            {t.remaining}{" "}
            <strong className="font-mono tabular-nums text-foreground">{remainingCount}</strong>
          </span>
          <span aria-hidden className="text-border">
            ·
          </span>
          <span>
            {t.kept}{" "}
            <strong className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
              {keptCount}
            </strong>
          </span>
          <span aria-hidden className="text-border">
            ·
          </span>
          <span>
            {t.skipped}{" "}
            <strong className="font-mono tabular-nums text-rose-600 dark:text-rose-400">
              {skippedCount}
            </strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            disabled={!topCard}
            onClick={() => triggerSwipe("left")}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border/80 bg-card px-3.5 text-[13px] font-medium text-foreground transition-[background-color,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:active:scale-100"
          >
            <ArrowLeft size={14} strokeWidth={1.7} />
            <span>{t.skipBtn}</span>
          </button>

          <button
            type="button"
            disabled={dismissed.length === 0}
            onClick={triggerUndo}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border/80 bg-card px-3.5 text-[13px] font-medium text-foreground transition-[background-color,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:active:scale-100"
          >
            <Undo2 size={14} strokeWidth={1.7} />
            <span>{t.undoBtn}</span>
          </button>

          <button
            type="button"
            disabled={!topCard}
            onClick={() => triggerSwipe("right")}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-foreground px-3.5 text-[13px] font-medium text-background transition-[opacity,transform] duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:active:scale-100"
          >
            <span>{t.keepBtn}</span>
            <ArrowRight size={14} strokeWidth={1.7} />
          </button>

          <button
            type="button"
            disabled={dismissed.length === 0}
            onClick={triggerReset}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border/80 bg-card px-3.5 text-[13px] font-medium text-muted-foreground transition-[background-color,color,transform] duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:active:scale-100"
          >
            <RotateCcw size={13} strokeWidth={1.7} />
            <span>{t.resetBtn}</span>
          </button>
        </div>

        <p className="text-[11px] text-muted-foreground">{t.hint}</p>
      </div>
    </div>
  );
}
