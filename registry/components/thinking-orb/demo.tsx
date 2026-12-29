import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { ThinkingOrb, type OrbState } from "./index";

const states: OrbState[] = ["idle", "thinking", "listening", "responding", "done"];
const copy = {
  zh: {
    idle: "待机", thinking: "思考", listening: "聆听", responding: "回答", done: "完成",
    orb: "粒子球", volume: "模拟音量", hint: "移动指针拨开粒子，点击或按空格让粒子散开。",
  },
  en: {
    idle: "Idle", thinking: "Thinking", listening: "Listening", responding: "Responding", done: "Done",
    orb: "Particle orb", volume: "Simulated volume", hint: "Move to push particles aside. Click or press Space for a burst.",
  },
};

export default function ThinkingOrbDemo({ compact = false, locale = "zh" }: CueDemoProps) {
  const [state, setState] = React.useState<OrbState>("thinking");
  const [audioLevel, setAudioLevel] = React.useState(0.55);
  const labels = copy[locale];
  const status = `${labels.orb} · ${labels[state]}`;

  if (compact) return <ThinkingOrb state={state} size={184} interactive={false} ariaLabel={status} />;

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex items-center justify-center rounded-full border border-border/70 bg-card/60 p-3 shadow-xs">
        <ThinkingOrb state={state} size={184} audioLevel={audioLevel} ariaLabel={status} />
      </div>
      <span className="sr-only" role="status">{status}</span>
      <p className="text-center text-[13px] text-muted-foreground motion-reduce:hidden">{labels.hint}</p>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {states.map((item) => (
          <button key={item} type="button" aria-pressed={state === item} onClick={() => setState(item)}
            className={`h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96] ${state === item
              ? "border-foreground bg-foreground font-medium text-background"
              : "border-border bg-card text-muted-foreground hover:text-foreground"}`}>
            {labels[item]}
          </button>
        ))}
      </div>
      {state === "listening" && (
        <label className="flex max-w-full items-center gap-3 text-xs text-muted-foreground">
          <span>{labels.volume}</span>
          <input type="range" min={0} max={1} step={0.05} value={audioLevel}
            onChange={(event) => setAudioLevel(event.target.valueAsNumber)}
            className="h-8 w-36 min-w-0 accent-foreground focus-visible:ring-2 focus-visible:ring-ring" />
          <span aria-hidden className="w-8 font-mono tabular-nums">{Math.round(audioLevel * 100)}%</span>
        </label>
      )}
    </div>
  );
}
