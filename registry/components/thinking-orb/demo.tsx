import * as React from "react";
import { ThinkingOrb, type OrbState } from "./index";

const STATES: Array<{ id: OrbState; label: string }> = [
  { id: "idle", label: "待机" },
  { id: "thinking", label: "思考" },
  { id: "listening", label: "聆听" },
  { id: "responding", label: "回答" },
  { id: "done", label: "完成" },
];

export default function ThinkingOrbDemo({ compact = false }: { compact?: boolean }) {
  const [state, setState] = React.useState<OrbState>("thinking");
  const [audioLevel, setAudioLevel] = React.useState(0.55);

  if (compact) {
    return (
      <div className="flex flex-col items-center justify-center gap-2">
        <ThinkingOrb state="thinking" size={164} interactive={false} />
        <span className="font-mono text-xs text-muted-foreground">180 particles · thinking</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-5 px-4">
      <div className="relative flex items-center justify-center rounded-full border border-border/70 bg-card/60 p-4 shadow-xs">
        <ThinkingOrb state={state} size={184} audioLevel={audioLevel} interactive />
      </div>

      <p className="text-xs text-muted-foreground">
        在粒子球上划动或点击指针，体验物理排斥力场与状态形变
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
                "h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors active:scale-95",
                active
                  ? "border-foreground bg-foreground font-medium text-background"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              ].join(" ")}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {state === "listening" && (
        <label className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>模拟音量</span>
          <input
            type="range"
            min={0.05}
            max={1}
            step={0.05}
            value={audioLevel}
            onChange={(e) => setAudioLevel(Number(e.target.value))}
            className="w-36 accent-foreground"
          />
          <span className="w-8 font-mono tabular-nums">{Math.round(audioLevel * 100)}%</span>
        </label>
      )}
    </div>
  );
}
