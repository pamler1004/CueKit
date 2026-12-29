import * as React from "react";
import { RotateCcw } from "lucide-react";
import { TextScrambleMorph, type TextScrambleTrigger } from "./index";

const COPY = {
  zh: {
    badge: "实时解码",
    compactPhrases: [
      "推理上下文已就绪 · 128K",
      "正在校准响应节奏 · 0.42s",
      "全链路校验通过 · 99.98%",
    ],
    phrases: [
      { id: "cjk", label: "中文状态", text: "推理引擎已就绪 · 128K 上下文" },
      { id: "telemetry", label: "数值指标", text: "LATENCY 014.2ms · 99.98% OK" },
      { id: "latin", label: "英文标题", text: "Tactile cues for AI interfaces" },
      { id: "release", label: "发布版本", text: "CUEKIT v2.4.0 · 编译完成" },
    ],
    triggers: [
      { id: "change", label: "切换触发" },
      { id: "hover", label: "悬停重播" },
      { id: "click", label: "点击重播" },
    ] as const,
    durations: [320, 520, 880] as const,
    replay: "重播",
    hintByTrigger: {
      change: "点击下方词条，观察拉丁、数字与中文字符的无抖动解码切换",
      hover: "将鼠标移入上方文案即可实时重播字形解码",
      click: "点击或按回车激活上方文案，触发精密字形重排",
    },
  },
  en: {
    badge: "LIVE DECODE",
    compactPhrases: [
      "Context window ready · 128K",
      "Calibrating latency · 014.2ms",
      "Checks passed · 99.98% OK",
    ],
    phrases: [
      { id: "headline", label: "Headline", text: "Tactile cues for AI interfaces" },
      { id: "telemetry", label: "Telemetry", text: "LATENCY 014.2ms · 99.98% OK" },
      { id: "model", label: "Model ID", text: "CUE-4.2-TURBO · 128K TOKENS" },
      { id: "deploy", label: "Release", text: "BUILD #2048 · READY TO SHIP" },
    ],
    triggers: [
      { id: "change", label: "On change" },
      { id: "hover", label: "On hover" },
      { id: "click", label: "On click" },
    ] as const,
    durations: [320, 520, 880] as const,
    replay: "Replay",
    hintByTrigger: {
      change: "Pick any preset below to watch smooth, zero-jitter glyph decoding",
      hover: "Hover over the headline above to re-run the glyph scramble",
      click: "Click or press Enter on the headline above to re-trigger decoding",
    },
  },
} as const;

export default function TextScrambleMorphDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [compactIdx, setCompactIdx] = React.useState(0);
  const [phraseIdx, setPhraseIdx] = React.useState(0);
  const [trigger, setTrigger] = React.useState<TextScrambleTrigger>("change");
  const [duration, setDuration] = React.useState<number>(520);
  const [playKey, setPlayKey] = React.useState(0);

  React.useEffect(() => {
    if (!compact) return;
    const timer = window.setInterval(() => {
      setCompactIdx((prev) => (prev + 1) % t.compactPhrases.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [compact, t.compactPhrases.length]);

  if (compact) {
    return (
      <div className="flex w-full max-w-[380px] flex-col items-start gap-2.5 rounded-2xl border border-border bg-card px-5 py-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <div className="flex items-center gap-2 text-[11px] font-mono tracking-wider text-muted-foreground">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          <span>{t.badge}</span>
        </div>
        <TextScrambleMorph
          text={t.compactPhrases[compactIdx]}
          trigger="hover"
          duration={520}
          className="font-mono text-[15px] font-medium tracking-[-0.01em] text-foreground"
        />
      </div>
    );
  }

  const activePhrase = t.phrases[phraseIdx] ?? t.phrases[0];

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-5 px-4">
      <div className="flex min-h-[112px] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card px-6 py-5 text-center shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <span className="font-mono text-[11px] tracking-widest text-muted-foreground">
          {t.badge} · {duration}ms
        </span>
        <TextScrambleMorph
          as="h3"
          text={activePhrase.text}
          trigger={trigger}
          duration={duration}
          playKey={playKey}
          className="font-mono text-[18px] font-medium tracking-[-0.02em] text-foreground sm:text-[20px]"
        />
      </div>

      <p className="text-center text-[12.5px] text-muted-foreground">
        {t.hintByTrigger[trigger]}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {t.phrases.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setPhraseIdx(idx)}
            className={[
              "h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors",
              phraseIdx === idx
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-foreground hover:bg-muted",
            ].join(" ")}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {t.triggers.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTrigger(item.id)}
            className={[
              "h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors",
              trigger === item.id
                ? "border-border bg-muted text-foreground ring-1 ring-inset ring-border/70"
                : "border-border/70 bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            ].join(" ")}
          >
            {item.label}
          </button>
        ))}

        {t.durations.map((ms) => (
          <button
            key={ms}
            type="button"
            onClick={() => setDuration(ms)}
            className={[
              "h-8 cursor-pointer rounded-full border px-3.5 font-mono text-[13px] tabular-nums transition-colors",
              duration === ms
                ? "border-border bg-muted text-foreground ring-1 ring-inset ring-border/70"
                : "border-border/70 bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            ].join(" ")}
          >
            {ms}ms
          </button>
        ))}

        <button
          type="button"
          onClick={() => setPlayKey((k) => k + 1)}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3.5" />
          <span>{t.replay}</span>
        </button>
      </div>
    </div>
  );
}
