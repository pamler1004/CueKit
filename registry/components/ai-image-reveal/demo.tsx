import * as React from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { useReducedMotion } from "motion/react";
import type { CueDemoProps } from "../../schema";
import { AiImageReveal, type RevealScene } from "./index";

const scenes = {
  monolith: {
    src: "/demo-art/reveal-monolith.webp",
    zh: ["光之庭", "清水混凝土美术馆，斜阳穿过圆形天井落入静水池"],
    en: ["Oculus Atrium", "Golden afternoon beam pouring through a concrete oculus onto still water"],
  },
  alpine: {
    src: "/demo-art/reveal-alpine.webp",
    zh: ["雾中湖", "蓝调拂晓，薄雾漫过雪峰与镜面冰川湖"],
    en: ["Alpine Mirror", "Blue-hour mist drifting across jagged peaks over a still glacial lake"],
  },
  prism: {
    src: "/demo-art/reveal-prism.webp",
    zh: ["棱镜", "光学水晶棱柱静置玄武岩板，折射细密珍珠焦散光"],
    en: ["Crystal Prism", "Precision optical crystal refracting silver caustics onto dark slate"],
  },
};
const copy = {
  zh: { replay: "重播", pause: "暂停", resume: "继续", progress: "显影进度" },
  en: { replay: "Replay", pause: "Pause", resume: "Resume", progress: "Reveal progress" },
};
const button = "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";

export default function AiImageRevealDemo({ compact = false, locale = "zh" }: CueDemoProps) {
  const reduced = useReducedMotion();
  const [scene, setScene] = React.useState<RevealScene>("monolith");
  const [progress, setProgress] = React.useState(reduced ? 100 : 0);
  const [running, setRunning] = React.useState(!reduced);
  const position = React.useRef(0);
  const host = React.useRef<HTMLDivElement>(null);
  const labels = copy[locale];

  const seek = (value: number, play: boolean) => {
    position.current = value;
    setProgress(value);
    setRunning(play);
  };
  React.useEffect(() => {
    if (reduced) seek(100, false);
    else if (compact) seek(0, true);
  }, [reduced, compact]);

  React.useEffect(() => {
    if (!running || reduced) return;
    let frame = 0;
    let last = 0;
    let visible = false;
    const tick = (now: number) => {
      const dt = last ? Math.min(60, now - last) : 0;
      last = now;
      position.current += dt / (compact ? 42 : 36);
      if (compact && position.current >= 152) position.current = 0;
      setProgress(Math.min(position.current, 100));
      if (!compact && position.current >= 100) setRunning(false);
      else frame = requestAnimationFrame(tick);
    };
    const sync = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(host.current!);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [compact, reduced, running]);

  return (
    <div ref={host} className={`flex w-full flex-col items-center gap-3.5 ${compact ? "max-w-[360px]" : "max-w-[400px]"}`}>
      <AiImageReveal
        progress={progress}
        scene={scene}
        src={scenes[scene].src}
        locale={locale}
        prompt={scenes[scene][locale][1]}
      />
      {!compact && <>
        <div className="flex flex-wrap justify-center gap-2">
          {(Object.keys(scenes) as RevealScene[]).map((id) => (
            <button key={id} type="button" aria-pressed={scene === id}
              className={`${button} aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground`}
              onClick={() => { setScene(id); seek(reduced ? 100 : 0, !reduced); }}>
              {scenes[id][locale][0]}
            </button>
          ))}
        </div>
        <div className="flex w-full flex-wrap items-center justify-center gap-2">
          {!reduced && <>
            <button type="button" className={button} onClick={() => seek(0, true)}>
              <RotateCcw className="size-3.5" />{labels.replay}
            </button>
            <button type="button" className={`${button} justify-center disabled:cursor-default disabled:opacity-50 ${locale === "en" ? "min-w-[106px]" : "min-w-20"}`}
              disabled={progress >= 100} onClick={() => setRunning(!running)}>
              {running ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
              {running ? labels.pause : labels.resume}
            </button>
          </>}
          <label className="flex min-w-32 flex-1 items-center gap-2">
            <span className="sr-only">{labels.progress}</span>
            <input type="range" min={0} max={100} step={0.1} value={progress}
              onChange={(event) => seek(event.target.valueAsNumber, false)}
              className="h-8 w-full min-w-0 cursor-pointer accent-foreground focus-visible:ring-2 focus-visible:ring-ring" />
            <span aria-hidden className="w-10 shrink-0 text-right font-mono text-xs tabular-nums text-muted-foreground">{Math.floor(progress)}%</span>
          </label>
        </div>
      </>}
    </div>
  );
}
