import * as React from "react";
import { Mic, MicOff, Waves } from "lucide-react";
import type { CueDemoProps } from "../../schema";
import { AmbientVoiceGlow, type VoiceGlowState } from "./index";

const STATES: VoiceGlowState[] = ["idle", "listening", "thinking", "speaking"];

const COPY = {
  zh: {
    states: {
      idle: "待机",
      listening: "聆听中",
      thinking: "推理中",
      speaking: "语音回复",
    },
    titles: {
      idle: "语音通道已静默",
      listening: "“把刚才的会议纪要整理成三项行动清单。”",
      thinking: "正在交叉核对日程与负责人上下文…",
      speaking: "“已提炼 3 项跟进事项，按优先级排好时间线。”",
    },
    subtitles: {
      idle: "点击下方状态或轻点麦克风以唤醒光学声场。",
      listening: "实时捕捉人声包络，边缘光晕随音量自然起伏。",
      thinking: "双焦点沿底部孔径平稳扫掠，等待推理首帧。",
      speaking: "谐波声幕随语流节奏律动，完成后自动回落。",
    },
    compactTitle: "“把今天的设计评审浓缩成三条结论。”",
    compactSubtitle: "边缘光学声场随语音能量实时呼吸。",
    footerLabel: "光学声场",
    levelLabel: "模拟音量",
    mute: "静音",
    unmute: "取消静音",
    pulse: "模拟说话脉冲",
    ariaSurface: "语音边缘光晕演示面板",
  },
  en: {
    states: {
      idle: "Idle",
      listening: "Listening",
      thinking: "Thinking",
      speaking: "Speaking",
    },
    titles: {
      idle: "Voice channel standing by",
      listening: "“Summarize the design review into three clear next steps.”",
      thinking: "Cross-checking schedule owners and release context…",
      speaking: "“Drafted three action items ordered by release priority.”",
    },
    subtitles: {
      idle: "Switch states below or unmute to wake the optical glow.",
      listening: "Perimeter luminescence swells organically with live voice energy.",
      thinking: "Dual optical foci glide along the lower aperture during synthesis.",
      speaking: "Harmonic voice curtain tracks spoken cadence and settles cleanly.",
    },
    compactTitle: "“Turn today’s review notes into three action items.”",
    compactSubtitle: "Optical edge glow reacts smoothly to live voice energy.",
    footerLabel: "Optical field",
    levelLabel: "Simulated level",
    mute: "Mute",
    unmute: "Unmute",
    pulse: "Voice pulse",
    ariaSurface: "Ambient voice glow demo surface",
  },
} as const;

export default function AmbientVoiceGlowDemo({ compact = false, locale = "zh" }: CueDemoProps) {
  const t = COPY[locale];
  const [state, setState] = React.useState<VoiceGlowState>("listening");
  const [manualLevel, setManualLevel] = React.useState(0.56);
  const [muted, setMuted] = React.useState(false);
  const [pulseBoost, setPulseBoost] = React.useState(0);
  const [liveWave, setLiveWave] = React.useState(0.52);

  // Subtle organic modulation in compact mode or while speaking/listening
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      if (mq.matches) return;
      const sec = (now - start) / 1000;
      const wave =
        0.5 +
        0.24 * Math.sin(sec * 2.1) +
        0.16 * Math.sin(sec * 3.7 + 0.9) +
        0.1 * Math.cos(sec * 5.3);
      setLiveWave(Math.max(0.12, Math.min(0.95, wave)));
      rafId = requestAnimationFrame(tick);
    };

    const handleChange = () => {
      cancelAnimationFrame(rafId);
      if (!mq.matches && (compact || state === "speaking")) {
        rafId = requestAnimationFrame(tick);
      }
    };

    if (!mq.matches && (compact || state === "speaking")) {
      rafId = requestAnimationFrame(tick);
    }
    mq.addEventListener("change", handleChange);
    return () => {
      cancelAnimationFrame(rafId);
      mq.removeEventListener("change", handleChange);
    };
  }, [compact, state]);

  React.useEffect(() => {
    if (pulseBoost <= 0) return;
    const timer = window.setTimeout(() => setPulseBoost(0), 650);
    return () => window.clearTimeout(timer);
  }, [pulseBoost]);

  if (compact) {
    return (
      <div className="w-full max-w-[336px] min-w-0">
        <AmbientVoiceGlow
          state="listening"
          level={liveWave}
          statusLabel={t.states.listening}
          footerLabel={t.footerLabel}
          title={t.compactTitle}
          subtitle={t.compactSubtitle}
          height={196}
          ariaLabel={t.ariaSurface}
        />
      </div>
    );
  }

  const effectiveLevel =
    muted || state === "idle"
      ? 0
      : state === "speaking"
        ? Math.min(1, manualLevel * 0.65 + liveWave * 0.4 + pulseBoost)
        : Math.min(1, manualLevel + pulseBoost);

  return (
    <div className="flex w-full max-w-md min-w-0 flex-col items-center gap-4">
      <AmbientVoiceGlow
        state={muted ? "idle" : state}
        onStateChange={(next) => {
          setMuted(next === "idle");
          setState(next);
        }}
        level={effectiveLevel}
        statusLabel={t.states[muted ? "idle" : state]}
        footerLabel={t.footerLabel}
        title={t.titles[muted ? "idle" : state]}
        subtitle={t.subtitles[muted ? "idle" : state]}
        height={208}
        interactive
        ariaLabel={t.ariaSurface}
      />

      <div className="flex w-full flex-wrap items-center justify-center gap-2">
        {STATES.map((item) => {
          const active = !muted && state === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setMuted(false);
                setState(item);
              }}
              className={`h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96] ${
                active
                  ? "border-foreground bg-foreground font-medium text-background"
                  : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {t.states[item]}
            </button>
          );
        })}
      </div>

      <div className="flex w-full flex-wrap items-center justify-center gap-2.5">
        <label className="flex min-w-0 items-center gap-2.5 text-xs text-muted-foreground">
          <span className="shrink-0">{t.levelLabel}</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={manualLevel}
            disabled={muted}
            onChange={(event) => {
              setManualLevel(event.currentTarget.valueAsNumber);
              if (state === "idle") setState("listening");
            }}
            className="h-8 w-32 min-w-0 cursor-pointer accent-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40"
          />
          <span className="w-8 font-mono tabular-nums">
            {Math.round(effectiveLevel * 100)}%
          </span>
        </label>

        <button
          type="button"
          aria-pressed={muted}
          onClick={() => setMuted((prev) => !prev)}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]"
        >
          {muted ? <MicOff aria-hidden="true" className="size-3.5" /> : <Mic aria-hidden="true" className="size-3.5" />}
          <span>{muted ? t.unmute : t.mute}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMuted(false);
            if (state === "idle") setState("listening");
            setPulseBoost(0.35);
          }}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]"
        >
          <Waves aria-hidden="true" className="size-3.5" />
          <span>{t.pulse}</span>
        </button>
      </div>
    </div>
  );
}
