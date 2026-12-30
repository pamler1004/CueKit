import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw, Undo2 } from "lucide-react";
import { CardDeckSwipe, type CardDeckDecision, type CardDeckItem } from "./index";

const COPY = {
  zh: {
    leftLabel: "略过",
    rightLabel: "保留",
    emptyTitle: "全部展品已审阅",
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
        id: "monolith",
        tag: "建筑光影",
        title: "圆形天井静水馆",
        subtitle: "清水混凝土与午后斜阳交汇，呈现画廊级克制光感。",
        metaLeft: "展品 01",
        metaRight: "16:10",
        src: "/demo-art/reveal-monolith.webp",
      },
      {
        id: "courtyard",
        tag: "空间几何",
        title: "洞石日光拱廊",
        subtitle: "浅米洞石台阶在斜射日光下形成利落明暗切角。",
        metaLeft: "展品 02",
        metaRight: "OKLCH",
        src: "/demo-art/dust-courtyard.webp",
      },
      {
        id: "sculpture",
        tag: "材质研究",
        title: "拉丝钛与雪花石",
        subtitle: "金属光泽与半透玉石曲面相互咬合，深色底衬出立体轮廓。",
        metaLeft: "展品 03",
        metaRight: "3D",
        src: "/demo-art/dust-sculpture.webp",
      },
      {
        id: "alpine",
        tag: "自然静谧",
        title: "冰川镜湖拂晓",
        subtitle: "蓝调薄雾漫过群峰，湖面如镜般映射冷暖天际。",
        metaLeft: "展品 04",
        metaRight: "RAW",
        src: "/demo-art/reveal-alpine.webp",
      },
    ],
  },
  en: {
    leftLabel: "Skip",
    rightLabel: "Keep",
    emptyTitle: "All plates reviewed",
    resetLabel: "Reset deck",
    ariaLabel: "Swipeable curation card deck",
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
        id: "monolith",
        tag: "Architecture",
        title: "Oculus Reflection Hall",
        subtitle: "Board-formed concrete pierced by a golden afternoon shaft.",
        metaLeft: "Plate 01",
        metaRight: "16:10",
        src: "/demo-art/reveal-monolith.webp",
      },
      {
        id: "courtyard",
        tag: "Geometry",
        title: "Travertine Arches",
        subtitle: "Warm limestone steps carved by crisp late-day shadows.",
        metaLeft: "Plate 02",
        metaRight: "OKLCH",
        src: "/demo-art/dust-courtyard.webp",
      },
      {
        id: "sculpture",
        tag: "Material",
        title: "Titanium & Alabaster",
        subtitle: "Brushed metal ribbons embracing translucent carved stone.",
        metaLeft: "Plate 03",
        metaRight: "3D",
        src: "/demo-art/dust-sculpture.webp",
      },
      {
        id: "alpine",
        tag: "Atmosphere",
        title: "Alpine Dawn Mirror",
        subtitle: "Blue-hour peaks suspended above a glass-still glacial lake.",
        metaLeft: "Plate 04",
        metaRight: "RAW",
        src: "/demo-art/reveal-alpine.webp",
      },
    ],
  },
} as const;

export default function Demo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [dismissed, setDismissed] = useState<CardDeckDecision[]>([]);

  const items: CardDeckItem[] = useMemo(
    () =>
      t.cards.map((card) => ({
        id: card.id,
        tag: card.tag,
        title: card.title,
        subtitle: card.subtitle,
        meta: (
          <div className="flex w-full items-center justify-between">
            <span>{card.metaLeft}</span>
            <span className="font-mono tabular-nums">{card.metaRight}</span>
          </div>
        ),
        artwork: (
          <img
            src={card.src}
            alt={card.title}
            draggable={false}
            className="size-full select-none object-cover"
          />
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
      className={compact ? "h-[234px] w-full max-w-[268px]" : "h-[264px] w-full max-w-[296px]"}
    />
  );

  if (compact) {
    return <div className="flex w-full min-w-0 justify-center pb-5">{deck}</div>;
  }

  return (
    <div className="flex w-full max-w-[420px] flex-col items-center gap-7">
      <div className="flex w-full min-w-0 justify-center pb-5">{deck}</div>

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
