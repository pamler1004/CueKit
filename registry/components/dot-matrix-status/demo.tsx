import * as React from "react";
import { Play, Square } from "lucide-react";
import { DotMatrixStatus, type DotMatrixStatusValue } from "./index";

const SEQUENCE: Array<{
  status: DotMatrixStatusValue;
  zh: string;
  en: string;
  durationMs: number;
}> = [
  { status: "queued", zh: "等待算力调度", en: "Queued in pipeline", durationMs: 1700 },
  { status: "thinking", zh: "正在推演方案", en: "Reasoning through plan", durationMs: 2100 },
  { status: "searching", zh: "雷达检索知识库", en: "Scanning knowledge base", durationMs: 2100 },
  { status: "done", zh: "已完成校验", en: "Verification complete", durationMs: 2200 },
];

const ALL_STATES: Array<{ status: DotMatrixStatusValue; zh: string; en: string }> = [
  { status: "idle", zh: "待机就绪", en: "Ready" },
  { status: "queued", zh: "排队中", en: "Queued" },
  { status: "thinking", zh: "思考中", en: "Thinking" },
  { status: "searching", zh: "检索中", en: "Searching" },
  { status: "done", zh: "已完成", en: "Done" },
  { status: "error", zh: "执行异常", en: "Error" },
];

export default function DotMatrixStatusDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const [autoPlay, setAutoPlay] = React.useState(true);
  const [seqIndex, setSeqIndex] = React.useState(1);
  const [manualStatus, setManualStatus] = React.useState<DotMatrixStatusValue>("thinking");
  const [matrixSize, setMatrixSize] = React.useState<5 | 7>(5);
  const isZh = locale === "zh";

  React.useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setTimeout(() => {
      setSeqIndex((prev) => (prev + 1) % SEQUENCE.length);
    }, SEQUENCE[seqIndex].durationMs);
    return () => window.clearTimeout(timer);
  }, [autoPlay, seqIndex]);

  const activeItem = autoPlay
    ? SEQUENCE[seqIndex]
    : ALL_STATES.find((item) => item.status === manualStatus) ?? ALL_STATES[2];

  if (compact) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 px-4">
        <DotMatrixStatus
          status={activeItem.status}
          label={isZh ? activeItem.zh : activeItem.en}
          matrixSize={5}
          showElapsed
          size="lg"
        />
        <div className="flex flex-wrap items-center justify-center gap-2">
          <DotMatrixStatus
            status="searching"
            label={isZh ? "扫描索引" : "Indexing"}
            matrixSize={5}
            size="sm"
          />
          <DotMatrixStatus
            status="done"
            label={isZh ? "校验通过" : "Verified"}
            matrixSize={5}
            size="sm"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-6 px-4">
      <div className="flex min-h-14 items-center justify-center">
        <DotMatrixStatus
          status={activeItem.status}
          label={isZh ? activeItem.zh : activeItem.en}
          matrixSize={matrixSize}
          showElapsed
          size="lg"
          onClick={() => {
            setAutoPlay(false);
            const idx = ALL_STATES.findIndex((s) => s.status === activeItem.status);
            setManualStatus(ALL_STATES[(idx + 1) % ALL_STATES.length].status);
          }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            setAutoPlay((prev) => !prev);
            setSeqIndex(0);
          }}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted active:scale-[0.96]"
        >
          {autoPlay ? <Square className="size-3.5" /> : <Play className="size-3.5" />}
          {autoPlay
            ? isZh
              ? "暂停轮播"
              : "Pause cycle"
            : isZh
              ? "自动轮播"
              : "Auto cycle"}
        </button>

        <button
          type="button"
          onClick={() => setMatrixSize((s) => (s === 5 ? 7 : 5))}
          className="h-8 cursor-pointer rounded-full border border-border bg-card px-3.5 font-mono text-[13px] tabular-nums text-muted-foreground transition-colors hover:text-foreground active:scale-[0.96]"
        >
          {matrixSize}×{matrixSize}
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {ALL_STATES.map((item) => {
          const active = !autoPlay && manualStatus === item.status;
          return (
            <button
              key={item.status}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setAutoPlay(false);
                setManualStatus(item.status);
              }}
              className={[
                "h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors active:scale-[0.96]",
                active
                  ? "border-foreground bg-foreground font-medium text-background"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              ].join(" ")}
            >
              {isZh ? item.zh : item.en}
            </button>
          );
        })}
      </div>
    </div>
  );
}
