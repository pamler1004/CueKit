import * as React from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { TokenStreamText, type TokenStreamProgress } from "./index";

const SAMPLE_ZH =
  "已完成上下文核对与依赖校验。所有组件均采用零色偏语义令牌构建，确保亮色与暗色画布下具备同等清晰度。\n\n每个 Token 均通过 GPU 合成透明度与 3px 微距位移柔顺浮现，并预先锁定排版空间以杜绝换行抖动。";

const SAMPLE_EN =
  "Context verification and dependency checks are complete. Every surface relies on neutral semantic tokens so light and dark themes stay crisp and consistent.\n\nEach token fades in smoothly via GPU opacity and a 3px upward glide while reserving exact geometry for zero layout shift.";

const SPEEDS = [
  { id: 16, zh: "慢速 16/s", en: "16 tok/s" },
  { id: 30, zh: "自然 30/s", en: "30 tok/s" },
  { id: 56, zh: "高速 56/s", en: "56 tok/s" },
];

export default function TokenStreamTextDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const isZh = locale === "zh";
  const sampleText = isZh ? SAMPLE_ZH : SAMPLE_EN;

  const [streaming, setStreaming] = React.useState(true);
  const [speed, setSpeed] = React.useState(30);
  const [replayKey, setReplayKey] = React.useState(0);
  const [done, setDone] = React.useState(false);
  const [progress, setProgress] = React.useState<TokenStreamProgress>({ revealed: 0, total: 0 });

  // Gentle auto-loop in compact card preview so visitors always see the live reveal
  React.useEffect(() => {
    if (!compact || !done) return;
    const timer = window.setTimeout(() => {
      setDone(false);
      setReplayKey((k) => k + 1);
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [compact, done]);

  // Reset replay cleanly if locale switches
  React.useEffect(() => {
    setDone(false);
    setReplayKey((k) => k + 1);
  }, [locale]);

  const handleReplay = () => {
    setDone(false);
    setStreaming(true);
    setReplayKey((k) => k + 1);
  };

  if (compact) {
    return (
      <div className="w-full max-w-[380px] rounded-2xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="mb-2.5 flex items-center justify-between text-[11px] text-muted-foreground">
          <span className="font-medium tracking-wide uppercase">
            {isZh ? "流式输出" : "Assistant Stream"}
          </span>
          <span className="font-mono tabular-nums">
            {done ? (isZh ? "已完成" : "Done") : `${speed} tok/s`}
          </span>
        </div>
        <TokenStreamText
          text={sampleText}
          speed={speed}
          replayKey={replayKey}
          reserveSpace
          showCaret
          onComplete={() => setDone(true)}
          className="text-[13.5px] leading-[1.65]"
        />
      </div>
    );
  }

  const pct = progress.total > 0 ? Math.round((progress.revealed / progress.total) * 100) : 0;

  return (
    <div className="flex w-full max-w-[460px] flex-col items-center gap-5 px-4">
      <div className="w-full rounded-2xl border border-border bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="mb-3 flex items-center justify-between border-b border-border/70 pb-2.5 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">
            {isZh ? "AI 回答流" : "Model Response"}
          </span>
          <span className="font-mono tabular-nums">
            {progress.revealed}/{progress.total} ({pct}%)
          </span>
        </div>

        <TokenStreamText
          text={sampleText}
          streaming={streaming}
          speed={speed}
          replayKey={replayKey}
          reserveSpace
          showCaret
          onProgress={setProgress}
          onComplete={() => setDone(true)}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            if (done) {
              handleReplay();
            } else {
              setStreaming((prev) => !prev);
            }
          }}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-foreground bg-foreground px-3.5 text-[13px] font-medium text-background transition-colors active:scale-[0.96]"
        >
          {done || !streaming ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
          {done
            ? isZh
              ? "重新流式"
              : "Stream again"
            : streaming
              ? isZh
                ? "暂停"
                : "Pause"
              : isZh
                ? "继续"
                : "Resume"}
        </button>

        <button
          type="button"
          onClick={handleReplay}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-muted-foreground transition-colors hover:text-foreground active:scale-[0.96]"
        >
          <RotateCcw className="size-3.5" />
          {isZh ? "重播" : "Replay"}
        </button>

        {SPEEDS.map((opt) => {
          const active = speed === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSpeed(opt.id)}
              className={[
                "h-8 cursor-pointer rounded-full border px-3.5 font-mono text-[13px] tabular-nums transition-colors active:scale-[0.96]",
                active
                  ? "border-border bg-muted font-medium text-foreground ring-1 ring-inset ring-border/70"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              ].join(" ")}
            >
              {isZh ? opt.zh : opt.en}
            </button>
          );
        })}
      </div>
    </div>
  );
}
