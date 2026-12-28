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
  const [progress, setProgress] = React.useState(compact ? 58 : 0);
  const [runId, setRunId] = React.useState(0);
  const [running, setRunning] = React.useState(true);
  const hostRef = React.useRef<HTMLDivElement>(null);

  // Smooth 60/120fps requestAnimationFrame timeline (never choppy setInterval!)
  React.useEffect(() => {
    if (!running) return;
    const el = hostRef.current;
    let visible = true;
    const observer = el
      ? new IntersectionObserver(
          ([entry]) => {
            visible = entry.isIntersecting;
          },
          { threshold: 0.05 },
        )
      : null;
    if (el && observer) observer.observe(el);

    const durationMs = compact ? 4200 : 3200;
    const holdMs = compact ? 1400 : 0;
    let elapsed = compact ? 1600 : 0;
    let last = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      if (visible && !document.hidden) {
        elapsed += dt;
        const cycle = durationMs + holdMs;
        if (compact) {
          const t = elapsed % cycle;
          const raw = Math.min(1, t / durationMs);
          // Smooth ease-out cubic feel for natural denoising deceleration
          const eased = 1 - Math.pow(1 - raw, 2.2);
          setProgress(eased * 100);
        } else {
          const raw = Math.min(1, elapsed / durationMs);
          const eased = 1 - Math.pow(1 - raw, 2.1);
          setProgress(eased * 100);
          if (raw >= 1) {
            setRunning(false);
            return;
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [running, compact, runId]);

  const current = PRESETS.find((p) => p.id === preset) ?? PRESETS[0];

  if (compact) {
    return (
      <div ref={hostRef} className="w-full max-w-[400px]">
        <AiImageReveal progress={progress} preset="mist" prompt={current.prompt} />
      </div>
    );
  }

  return (
    <div ref={hostRef} className="flex w-full flex-col items-center gap-4 px-4">
      <AiImageReveal progress={progress} preset={preset} prompt={current.prompt} />

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => {
            setProgress(0);
            setRunId((n) => n + 1);
            setRunning(true);
          }}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted active:scale-[0.96]"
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
                setRunId((n) => n + 1);
                setRunning(true);
              }}
              className={[
                "h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors active:scale-[0.96]",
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
        <span className="leading-none">手动拖拽进度</span>
        <input
          type="range"
          min={0}
          max={100}
          step={0.5}
          value={progress}
          onChange={(e) => {
            setRunning(false);
            setProgress(Number(e.target.value));
          }}
          className="w-40 accent-foreground"
        />
        <span className="w-9 font-mono leading-none tabular-nums">{Math.round(progress)}%</span>
      </label>
    </div>
  );
}
