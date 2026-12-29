import * as React from "react";
import { RotateCcw, Wind } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { ImageDustDissolve, paintAtrium, type DustPainter } from "./index";

type Locale = "zh" | "en";
type SceneId = "atrium" | "poster";

const copy = {
  zh: {
    label: "点击让画作随风消散",
    restore: "画作已随风散去 · 点击重聚",
    dissolve: "随风消散",
    reassemble: "粒子重聚",
    fine: "细砂",
    coarse: "粗砾",
    scenes: { atrium: "日落中庭", poster: "构成海报" },
    hint: "点击画作或按 Enter 切换，动画中途可随时反向",
    status: { idle: "完整", gone: "已消散" },
  },
  en: {
    label: "Click to blow the artwork away",
    restore: "Blown away · click to reassemble",
    dissolve: "Dissolve",
    reassemble: "Reassemble",
    fine: "Fine",
    coarse: "Coarse",
    scenes: { atrium: "Sunset Atrium", poster: "Studio Poster" },
    hint: "Click the artwork or press Enter. Reverse it at any point mid-flight.",
    status: { idle: "Intact", gone: "Dissolved" },
  },
} satisfies Record<Locale, unknown>;

/** A second procedural scene: a restrained constructivist poster with grain. */
const paintPoster: DustPainter = (ctx, w, h) => {
  ctx.fillStyle = "#ece6dc";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(43,40,37,0.08)";
  ctx.lineWidth = 0.6;
  for (let x = w / 12; x < w; x += w / 12) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = h / 8; y < h; y += h / 8) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  const cx = w * 0.36;
  const cy = h * 0.54;
  const r = h * 0.34;
  const disc = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.1, cx, cy, r);
  disc.addColorStop(0, "#3a3632");
  disc.addColorStop(1, "#1f1c1a");
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#f7f2e9";
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.62, -Math.PI / 2, Math.PI / 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#c06a43";
  ctx.beginPath();
  ctx.arc(w * 0.7, h * 0.3, h * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2b2825";
  [0.62, 0.48, 0.74, 0.36, 0.56].forEach((len, i) => {
    ctx.fillRect(w * 0.6, h * (0.55 + i * 0.07), w * 0.34 * len, h * 0.032);
  });
  ctx.fillStyle = "#b8ae9f";
  ctx.beginPath();
  ctx.moveTo(w, h);
  ctx.arc(w, h, h * 0.3, Math.PI, Math.PI * 1.5);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(43,40,37,0.65)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(w * 0.06, h * 0.92);
  ctx.lineTo(w * 0.94, h * 0.1);
  ctx.stroke();
  ctx.strokeRect(w * 0.08, h * 0.1, h * 0.12, h * 0.12);
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < w * h * 0.04; i += 1) {
    ctx.fillStyle = rand() < 0.5 ? "rgba(0,0,0,0.06)" : "rgba(255,255,255,0.08)";
    ctx.fillRect(rand() * w, rand() * h, 1, 1);
  }
};

const painters: Record<SceneId, DustPainter> = { atrium: paintAtrium, poster: paintPoster };
const button =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";
const pressed = "aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground";

export default function ImageDustDissolveDemo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: Locale }) {
  const t = copy[locale];
  const reduced = useReducedMotion();
  const [dissolved, setDissolved] = React.useState(false);
  const [scene, setScene] = React.useState<SceneId>("atrium");
  const [grain, setGrain] = React.useState(2);
  const [auto, setAuto] = React.useState(compact);

  React.useEffect(() => {
    if (!compact || !auto || reduced) return;
    const timer = window.setTimeout(() => setDissolved((value) => !value), dissolved ? 2200 : 3200);
    return () => window.clearTimeout(timer);
  }, [compact, auto, reduced, dissolved]);

  const artwork = (
    <ImageDustDissolve
      dissolved={dissolved}
      onDissolvedChange={(value) => {
        setAuto(false);
        setDissolved(value);
      }}
      paint={painters[scene]}
      grain={grain}
      label={t.label}
      placeholder={t.restore}
      className={compact ? "w-[352px]" : "w-[420px]"}
    />
  );

  if (compact) return <div className="flex w-full items-center justify-center">{artwork}</div>;

  return (
    <div className="flex w-full flex-col items-center gap-5">
      {artwork}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button type="button" className={button} onClick={() => setDissolved((value) => !value)}>
          {dissolved ? <RotateCcw className="size-3.5" /> : <Wind className="size-3.5" />}
          {dissolved ? t.reassemble : t.dissolve}
        </button>
        <span className="mx-1 h-4 w-px bg-border" aria-hidden />
        {(Object.keys(painters) as SceneId[]).map((id) => (
          <button key={id} type="button" aria-pressed={scene === id} className={`${button} ${pressed}`}
            onClick={() => { setScene(id); setDissolved(false); }}>
            {t.scenes[id]}
          </button>
        ))}
        <span className="mx-1 h-4 w-px bg-border" aria-hidden />
        {[{ value: 2, label: t.fine }, { value: 3.5, label: t.coarse }].map((option) => (
          <button key={option.value} type="button" aria-pressed={grain === option.value} className={`${button} ${pressed}`}
            onClick={() => setGrain(option.value)}>
            {option.label}
          </button>
        ))}
      </div>
      <p className="text-center text-[12px] text-muted-foreground">
        <span className="font-medium text-foreground">{dissolved ? t.status.gone : t.status.idle}</span>
        <span aria-hidden> · </span>
        {t.hint}
      </p>
    </div>
  );
}
