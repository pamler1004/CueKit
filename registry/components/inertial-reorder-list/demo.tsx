import * as React from "react";
import { RotateCcw } from "lucide-react";
import type { CueDemoProps } from "../../schema";
import {
  InertialReorderList,
  type InertialReorderMessages,
  type ReorderItem,
} from "./index";

const STEPS_ZH: readonly ReorderItem[] = [
  { id: "retrieve", title: "语义检索上下文", subtitle: "召回最相关 12 个文档片段", badge: "28ms", tone: "sky" },
  { id: "rerank", title: "交叉编码重排", subtitle: "剔除冗余片段并重算权重", badge: "44ms", tone: "amber" },
  { id: "synthesize", title: "结构化推理生成", subtitle: "附带逐条引用来源锚点", badge: "310ms", tone: "emerald" },
  { id: "verify", title: "事实一致性核验", subtitle: "校验引用与输出无矛盾", badge: "65ms", tone: "neutral" },
];

const STEPS_EN: readonly ReorderItem[] = [
  { id: "retrieve", title: "Semantic Retrieval", subtitle: "Recall top 12 relevant passages", badge: "28ms", tone: "sky" },
  { id: "rerank", title: "Cross-Encoder Rerank", subtitle: "Prune noise & re-score chunks", badge: "44ms", tone: "amber" },
  { id: "synthesize", title: "Grounded Synthesis", subtitle: "Stream answer with inline citations", badge: "310ms", tone: "emerald" },
  { id: "verify", title: "Factuality Guard", subtitle: "Verify claims against source spans", badge: "65ms", tone: "neutral" },
];

const SHORT_LABELS_ZH: Record<string, string> = {
  retrieve: "检索",
  rerank: "重排",
  synthesize: "生成",
  verify: "核验",
};

const SHORT_LABELS_EN: Record<string, string> = {
  retrieve: "Retrieve",
  rerank: "Rerank",
  synthesize: "Synthesize",
  verify: "Verify",
};

const MESSAGES_ZH: InertialReorderMessages = {
  dragHandleLabel: (title, pos, total) =>
    `调整「${title}」顺序，当前第 ${pos} 项（共 ${total} 项）。按空格抓取或直接拖动。`,
  moveUpLabel: (title) => `上移「${title}」`,
  moveDownLabel: (title) => `下移「${title}」`,
  grabbed: (title, pos, total) =>
    `已抓取「${title}」，第 ${pos} / ${total} 项。用上下方向键移动，空格放下，Esc 取消。`,
  moved: (title, pos, total) => `已将「${title}」移动到第 ${pos} / ${total} 位`,
  dropped: (title, pos, total) => `已将「${title}」放置在第 ${pos} / ${total} 位`,
  cancelled: (title, pos, total) =>
    `已取消排序，「${title}」恢复至第 ${pos} / ${total} 位`,
};

const COPY = {
  zh: {
    ariaLabel: "AI 推理流水线步骤排序",
    orderLabel: "执行顺序",
    reset: "恢复默认顺序",
    buttonsOn: "显示上下移按钮",
    buttonsOff: "仅手柄排序",
    hint: "拖动卡片体验随速度微倾（≤3.2°）与邻项弹簧让位；或聚焦手柄按空格+方向键、点击上下移按钮排序（焦点全程不丢失）",
  },
  en: {
    ariaLabel: "AI pipeline step order",
    orderLabel: "Pipeline order",
    reset: "Reset order",
    buttonsOn: "Move buttons: On",
    buttonsOff: "Handle only",
    hint: "Drag cards for velocity-proportional micro-tilt (<=3.2deg) and spring displacement, or reorder with Space + Arrow keys or Move Up/Down buttons while preserving focus",
  },
} as const;

export default function InertialReorderListDemo({
  compact = false,
  locale = "zh",
}: CueDemoProps) {
  const t = COPY[locale];
  const baseSteps = locale === "zh" ? STEPS_ZH : STEPS_EN;

  // Store item ID order so switching locale updates text without resetting user order
  const [order, setOrder] = React.useState<string[]>(() =>
    STEPS_ZH.map((s) => s.id)
  );
  const [showButtons, setShowButtons] = React.useState(true);

  const orderedItems = React.useMemo(() => {
    const byId = new Map(baseSteps.map((s) => [s.id, s]));
    return order
      .map((id) => byId.get(id))
      .filter((item): item is ReorderItem => item !== undefined);
  }, [baseSteps, order]);

  if (compact) {
    const compactItems = orderedItems.slice(0, 3);
    return (
      <div className="flex w-full max-w-[340px] min-w-0 items-center justify-center px-3">
        <InertialReorderList
          items={compactItems}
          onReorder={(next) => {
            const rest = order.filter((id) => !next.some((n) => n.id === id));
            setOrder([...next.map((n) => n.id), ...rest]);
          }}
          showMoveButtons
          ariaLabel={t.ariaLabel}
          messages={locale === "zh" ? MESSAGES_ZH : undefined}
        />
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-md min-w-0 flex-col items-center gap-5 px-4">
      <InertialReorderList
        items={orderedItems}
        onReorder={(next) => setOrder(next.map((item) => item.id))}
        showMoveButtons={showButtons}
        ariaLabel={t.ariaLabel}
        messages={locale === "zh" ? MESSAGES_ZH : undefined}
      />

      {/* Live pipeline order telemetry */}
      <div className="flex w-full flex-wrap items-center justify-center gap-1.5 font-mono text-[11.5px] tabular-nums text-muted-foreground">
        <span>{t.orderLabel}:</span>
        {orderedItems.map((item, idx) => (
          <React.Fragment key={item.id}>
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-foreground">
              {idx + 1}.{" "}
              {(locale === "zh" ? SHORT_LABELS_ZH[item.id] : SHORT_LABELS_EN[item.id]) ??
                item.title}
            </span>
            {idx < orderedItems.length - 1 && <span aria-hidden="true">→</span>}
          </React.Fragment>
        ))}
      </div>

      <p className="text-center text-[12.5px] leading-relaxed text-muted-foreground">
        {t.hint}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setShowButtons((prev) => !prev)}
          className="h-8 cursor-pointer rounded-full bg-card px-3.5 text-[13px] text-foreground ring-1 ring-inset ring-border transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
        >
          {showButtons ? t.buttonsOn : t.buttonsOff}
        </button>

        <button
          type="button"
          onClick={() => setOrder(STEPS_ZH.map((s) => s.id))}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-card px-3.5 text-[13px] text-foreground ring-1 ring-inset ring-border transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
        >
          <RotateCcw className="size-3.5" />
          <span>{t.reset}</span>
        </button>
      </div>
    </div>
  );
}
