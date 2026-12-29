import * as React from "react";
import { ThinkingParticles, type ThinkingParticlesState } from "./index";

const STATES: Array<{ id: ThinkingParticlesState; zh: string; en: string }> = [
  { id: "idle", zh: "待机光环", en: "Idle" },
  { id: "thinking", zh: "思考旋涡", en: "Thinking" },
  { id: "streaming", zh: "流式波束", en: "Streaming" },
  { id: "done", zh: "结晶完成", en: "Done" },
];

export default function ThinkingParticlesDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const [state, setState] = React.useState<ThinkingParticlesState>("thinking");
  const [showFilaments, setShowFilaments] = React.useState(true);
  const [particleCount, setParticleCount] = React.useState(200);
  const isZh = locale === "zh";

  if (compact) {
    return (
      <div className="flex w-full items-center justify-center px-4">
        <ThinkingParticles
          state="thinking"
          width={320}
          height={188}
          particleCount={190}
          showFilaments
          interactive={false}
          ariaLabel={isZh ? "AI 思考粒子场" : "AI thinking particle field"}
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-5 px-4">
      <ThinkingParticles
        state={state}
        width={380}
        height={216}
        particleCount={particleCount}
        showFilaments={showFilaments}
        interactive
        ariaLabel={isZh ? `AI ${state} 粒子场` : `AI ${state} particle field`}
      />

      <p className="text-center text-xs text-muted-foreground">
        {isZh
          ? "在画布上划动或点击指针以扰动粒子，切换状态观察流体阵型重组"
          : "Sweep or click across the canvas to repel particles and switch states to watch formations morph"}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {STATES.map((item) => {
          const active = state === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setState(item.id)}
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

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setShowFilaments((v) => !v)}
          className={[
            "h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors active:scale-[0.96]",
            showFilaments
              ? "border-border bg-muted font-medium text-foreground ring-1 ring-inset ring-border/70"
              : "border-border bg-card text-muted-foreground hover:text-foreground",
          ].join(" ")}
        >
          {isZh ? `细丝连线：${showFilaments ? "开" : "关"}` : `Filaments: ${showFilaments ? "On" : "Off"}`}
        </button>

        <button
          type="button"
          onClick={() => setParticleCount((c) => (c === 160 ? 200 : c === 200 ? 240 : 160))}
          className="h-8 cursor-pointer rounded-full border border-border bg-card px-3.5 font-mono text-[13px] tabular-nums text-muted-foreground transition-colors hover:text-foreground active:scale-[0.96]"
        >
          {isZh ? `密度 ${particleCount}` : `${particleCount} pts`}
        </button>
      </div>
    </div>
  );
}
