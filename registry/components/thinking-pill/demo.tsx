import * as React from "react";
import { Play, Square } from "lucide-react";
import { ThinkingPill, type ThinkingState } from "./index";

interface SequenceStep {
  state: ThinkingState;
  label: string;
  durationMs: number;
}

interface DemoCopy {
  sequence: SequenceStep[];
  manual: Array<{ state: ThinkingState; label: string }>;
  pause: string;
  play: string;
}

const COPY: Record<"zh" | "en", DemoCopy> = {
  zh: {
    sequence: [
      { state: "thinking", label: "正在理解页面上下文", durationMs: 1800 },
      { state: "searching", label: "检索 4 份设计规范", durationMs: 1700 },
      { state: "tool", label: "调用 pull_component()", durationMs: 1600 },
      { state: "done", label: "已完成 · 共 3 步", durationMs: 2200 },
    ],
    manual: [
      { state: "thinking", label: "深度思考中" },
      { state: "searching", label: "联网检索" },
      { state: "tool", label: "调用工具" },
      { state: "done", label: "已完成" },
      { state: "error", label: "超时中断" },
    ],
    pause: "暂停循环",
    play: "自动演示",
  },
  en: {
    sequence: [
      { state: "thinking", label: "Reading the page context", durationMs: 1800 },
      { state: "searching", label: "Searching 4 design specs", durationMs: 1700 },
      { state: "tool", label: "Calling pull_component()", durationMs: 1600 },
      { state: "done", label: "Done · 3 steps", durationMs: 2200 },
    ],
    manual: [
      { state: "thinking", label: "Thinking" },
      { state: "searching", label: "Searching" },
      { state: "tool", label: "Calling a tool" },
      { state: "done", label: "Done" },
      { state: "error", label: "Timed out" },
    ],
    pause: "Pause loop",
    play: "Auto play",
  },
};

const ACTIVE_STATES: ReadonlySet<ThinkingState> = new Set(["thinking", "searching", "tool"]);

/** Sleeps the demo while it is scrolled out of the viewport (no timers or rAF off-screen). */
function useInView(ref: React.RefObject<HTMLElement | null>) {
  const [inView, setInView] = React.useState(true);

  React.useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);

  return inView;
}

export default function ThinkingPillDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const copy = COPY[locale];
  const hostRef = React.useRef<HTMLDivElement>(null);
  const inView = useInView(hostRef);
  const [autoPlay, setAutoPlay] = React.useState(true);
  const [stepIndex, setStepIndex] = React.useState(0);
  const [manualState, setManualState] = React.useState<ThinkingState>("thinking");
  const [elapsed, setElapsed] = React.useState(0);
  const [runId, setRunId] = React.useState(0);

  const sequence = copy.sequence;
  const current = autoPlay
    ? sequence[stepIndex % sequence.length]
    : copy.manual.find((s) => s.state === manualState) ?? copy.manual[0];
  const isActive = ACTIVE_STATES.has(current.state);

  // Auto-play sequence (paused off-screen or when the user takes over).
  React.useEffect(() => {
    if (!autoPlay || !inView) return;
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => (prev + 1) % sequence.length);
    }, sequence[stepIndex % sequence.length].durationMs);
    return () => window.clearTimeout(timer);
  }, [autoPlay, inView, stepIndex, sequence, runId]);

  // Live stopwatch driven by requestAnimationFrame + a real timestamp (no drift, no setInterval stepping).
  // It keeps counting across thinking → searching → tool, then freezes on done/error.
  React.useEffect(() => {
    if (!isActive || !inView) return;
    const startedAt = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const next = Number((((now - startedAt) / 1000) % 12).toFixed(1));
      setElapsed((prev) => (prev === next ? prev : next));
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [isActive, inView, runId]);

  const pill = (
    <ThinkingPill
      state={current.state}
      label={current.label}
      elapsedSeconds={elapsed}
      onClick={
        compact
          ? undefined
          : () => {
              setAutoPlay(false);
              const idx = copy.manual.findIndex((s) => s.state === current.state);
              setManualState(copy.manual[(idx + 1) % copy.manual.length].state);
            }
      }
    />
  );

  if (compact) {
    return (
      <div ref={hostRef} className="flex items-center justify-center">
        {pill}
      </div>
    );
  }

  return (
    <div ref={hostRef} className="flex flex-col items-center gap-7 px-4 py-2">
      <div className="flex min-h-14 items-center justify-center">{pill}</div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          aria-pressed={autoPlay}
          onClick={() => {
            setAutoPlay((prev) => !prev);
            setStepIndex(0);
            setElapsed(0);
            setRunId((id) => id + 1);
          }}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
        >
          {autoPlay ? <Square className="size-3.5" /> : <Play className="size-3.5" />}
          {autoPlay ? copy.pause : copy.play}
        </button>

        {copy.manual.map((item) => {
          const active = !autoPlay && manualState === item.state;
          return (
            <button
              key={item.state}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setAutoPlay(false);
                setManualState(item.state);
              }}
              className={[
                "inline-flex h-8 cursor-pointer items-center rounded-full border px-3.5 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]",
                active
                  ? "border-foreground bg-foreground font-medium text-background"
                  : "border-border bg-background/90 text-muted-foreground hover:bg-muted/60 hover:text-foreground",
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
