import * as React from "react";
import { Play, Square } from "lucide-react";
import { ThinkingPill, type ThinkingState } from "./index";

const SEQUENCE: Array<{ state: ThinkingState; label: string; durationMs: number }> = [
  { state: "thinking", label: "正在理解页面上下文", durationMs: 1800 },
  { state: "searching", label: "检索 4 份设计规范", durationMs: 1700 },
  { state: "tool", label: "调用 pull_component()", durationMs: 1600 },
  { state: "done", label: "已完成 · 共 3 步", durationMs: 2200 },
];

const MANUAL_STATES: Array<{ state: ThinkingState; label: string }> = [
  { state: "thinking", label: "深度思考中" },
  { state: "searching", label: "联网检索" },
  { state: "tool", label: "调用工具" },
  { state: "done", label: "已完成" },
  { state: "error", label: "超时中断" },
];

export default function ThinkingPillDemo({ compact = false }: { compact?: boolean }) {
  const [autoPlay, setAutoPlay] = React.useState(true);
  const [stepIndex, setStepIndex] = React.useState(0);
  const [manualState, setManualState] = React.useState<ThinkingState>("thinking");
  const [elapsed, setElapsed] = React.useState(0.4);

  const current = autoPlay
    ? SEQUENCE[stepIndex]
    : MANUAL_STATES.find((s) => s.state === manualState) ?? MANUAL_STATES[0];

  React.useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => (prev + 1) % SEQUENCE.length);
    }, SEQUENCE[stepIndex].durationMs);
    return () => window.clearTimeout(timer);
  }, [autoPlay, stepIndex]);

  React.useEffect(() => {
    if (current.state === "done" || current.state === "error" || current.state === "idle") return;
    const interval = window.setInterval(() => {
      setElapsed((prev) => Number(((prev + 0.1) % 12).toFixed(1)));
    }, 100);
    return () => window.clearInterval(interval);
  }, [current.state]);

  if (compact) {
    return (
      <div className="flex items-center justify-center">
        <ThinkingPill
          state={current.state}
          label={current.label}
          elapsedSeconds={elapsed}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-7 px-4 py-2">
      <div className="flex min-h-14 items-center justify-center">
        <ThinkingPill
          state={current.state}
          label={current.label}
          elapsedSeconds={elapsed}
          onClick={() => {
            setAutoPlay(false);
            const idx = MANUAL_STATES.findIndex((s) => s.state === current.state);
            setManualState(MANUAL_STATES[(idx + 1) % MANUAL_STATES.length].state);
          }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            setAutoPlay((prev) => !prev);
            setStepIndex(0);
            setElapsed(0.2);
          }}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-accent active:scale-95"
        >
          {autoPlay ? <Square className="size-3.5" /> : <Play className="size-3.5" />}
          {autoPlay ? "暂停循环" : "自动演示"}
        </button>

        {MANUAL_STATES.map((item) => {
          const active = !autoPlay && manualState === item.state;
          return (
            <button
              key={item.state}
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setManualState(item.state);
              }}
              className={[
                "h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors active:scale-95",
                active
                  ? "border-foreground bg-foreground text-background font-medium"
                  : "border-border bg-background/90 text-muted-foreground hover:text-foreground",
              ].join(" ")}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
