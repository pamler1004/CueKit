import * as React from "react";
import { RotateCcw } from "lucide-react";
import { AiImageReveal, type RevealPreset } from "./index";

const PRESETS: Array<{ id: RevealPreset; label: string; prompt: string }> = [
  { id: "mist", label: "晨雾山谷", prompt: "极简晨雾群山，柔和漫射天光，银盐胶片质感" },
  { id: "courtyard", label: "建筑光影", prompt: "包豪斯暖砂拱门庭院，午后斜阳与几何阴影" },
  { id: "observatory", label: "午夜星轨", prompt: "极简高山天文台穹顶，深靛夜空星轨长曝光" },
];

export default function AiImageRevealDemo({ compact = false }: { compact?: boolean }) {
  const [preset, setPreset] = React.useState<RevealPreset>("mist");
  const [progress, setProgress] = React.useState(compact ? 64 : 18);
  const [running, setRunning] = React.useState(true);

  React.useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          if (compact) return 12;
          setRunning(false);
          return 100;
        }
        return Math.min(100, prev + (compact ? 2 : 3));
      });
    }, compact ? 110 : 75);
    return () => window.clearInterval(timer);
  }, [running, compact]);

  const current = PRESETS.find((p) => p.id === preset) ?? PRESETS[0];

  if (compact) {
    return (
      <AiImageReveal
        progress={progress}
        preset="mist"
        prompt={current.prompt}
      />
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-4 px-4">
      <AiImageReveal
        progress={progress}
        preset={preset}
        prompt={current.prompt}
      />

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            setProgress(0);
            setRunning(true);
          }}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted active:scale-95"
        >
          <RotateCcw className="size-3.5" />
          重新生成
        </button>

        {PRESETS.map((item) => {
          const active = preset === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setPreset(item.id);
                setProgress(0);
                setRunning(true);
              }}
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

      <label className="flex items-center gap-3 text-xs text-muted-foreground">
        <span>手动拖拽进度</span>
        <input
          type="range"
          min={0}
          max={100}
          value={progress}
          onChange={(e) => {
            setRunning(false);
            setProgress(Number(e.target.value));
          }}
          className="w-40 accent-foreground"
        />
        <span className="w-9 font-mono tabular-nums">{Math.round(progress)}%</span>
      </label>
    </div>
  );
}
