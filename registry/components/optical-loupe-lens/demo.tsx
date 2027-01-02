import * as React from "react";
import { Crosshair, Image as ImageIcon, Type } from "lucide-react";
import type { CueDemoProps } from "../../schema";
import { OpticalLoupeLens } from "./index";

type SubjectMode = "photo" | "specimen";

const copy = {
  zh: {
    ariaLabel: "光学放大检视镜",
    alt: "雪松木建筑纹理摄影",
    photoMode: "建筑摄影",
    specimenMode: "排版样张",
    crosshair: "十字准星",
    specimenEyebrow: "光学印张 · 04",
    specimenTitle: "微距放大下的静谧细节",
    specimenBody:
      "精密字距、0.25pt 细线与中性灰阶在 2.2× 放大下依然锐利通透，仅保留克制的消色差边缘高光。",
    specimenMetaLeft: "50MM 消色差镜片",
    specimenMetaRight: "比例 1 : 2.20",
    hint: "移动指针或聚焦后按方向键，细查摄影材质与排版细节",
  },
  en: {
    ariaLabel: "Precision optical magnifier loupe",
    alt: "Architectural cedar grain photograph",
    photoMode: "Photography",
    specimenMode: "Type Specimen",
    crosshair: "Crosshair",
    specimenEyebrow: "OPTICAL SPECIMEN · 04",
    specimenTitle: "Silent craft under glass.",
    specimenBody:
      "Calibrated kerning, hairline rules, and architectural grain stay razor sharp under 2.2× optical magnification with restrained edge sheen.",
    specimenMetaLeft: "50MM APOCHROMATIC",
    specimenMetaRight: "SCALE 1 : 2.20",
    hint: "Glide your pointer or press arrow keys when focused to magnify fine texture and typography.",
  },
} as const;

const controlBtn =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";
const activeBtn =
  "aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground";

export default function OpticalLoupeLensDemo({ compact = false, locale = "zh" }: CueDemoProps) {
  const t = copy[locale];
  const [zoom, setZoom] = React.useState(2.2);
  const [subject, setSubject] = React.useState<SubjectMode>("photo");
  const [showCrosshair, setShowCrosshair] = React.useState(true);

  const specimen = (
    <div className="flex size-full flex-col justify-between bg-muted/45 p-5 text-foreground">
      <div className="flex items-center justify-between border-b border-border/80 pb-2.5 font-mono text-[10px] tracking-[0.16em] text-muted-foreground">
        <span>{t.specimenEyebrow}</span>
        <span className="tabular-nums">{zoom.toFixed(1)}×</span>
      </div>
      <div className="my-auto py-2">
        <h3 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          {t.specimenTitle}
        </h3>
        <p className="mt-2 max-w-[40ch] text-xs leading-relaxed text-muted-foreground">
          {t.specimenBody}
        </p>
      </div>
      <div className="flex items-center justify-between border-t border-border/80 pt-2.5 font-mono text-[10px] tabular-nums text-muted-foreground">
        <span>{t.specimenMetaLeft}</span>
        <span>{t.specimenMetaRight}</span>
      </div>
    </div>
  );

  const loupe = (
    <OpticalLoupeLens
      src={subject === "photo" ? "/demo-art/gallery-cedar.webp" : undefined}
      alt={t.alt}
      ariaLabel={t.ariaLabel}
      zoom={zoom}
      lensSize={compact ? 116 : 142}
      showCrosshair={showCrosshair}
      className={compact ? "h-[248px] w-full max-w-[440px]" : "h-[304px] w-full max-w-[540px]"}
    >
      {subject === "specimen" ? specimen : undefined}
    </OpticalLoupeLens>
  );

  if (compact) {
    return <div className="flex w-full min-w-0 items-center justify-center px-2">{loupe}</div>;
  }

  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-4">
      {loupe}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {[1.6, 2.2, 3.0].map((level) => (
          <button
            key={level}
            type="button"
            aria-pressed={zoom === level}
            className={`${controlBtn} ${activeBtn} font-mono tabular-nums`}
            onClick={() => setZoom(level)}
          >
            {level.toFixed(1)}×
          </button>
        ))}
        <span className="mx-0.5 h-4 w-px bg-border" aria-hidden="true" />
        <button
          type="button"
          aria-pressed={subject === "photo"}
          className={`${controlBtn} ${activeBtn}`}
          onClick={() => setSubject("photo")}
        >
          <ImageIcon className="size-3.5" aria-hidden="true" />
          {t.photoMode}
        </button>
        <button
          type="button"
          aria-pressed={subject === "specimen"}
          className={`${controlBtn} ${activeBtn}`}
          onClick={() => setSubject("specimen")}
        >
          <Type className="size-3.5" aria-hidden="true" />
          {t.specimenMode}
        </button>
        <button
          type="button"
          aria-pressed={showCrosshair}
          className={`${controlBtn} ${activeBtn}`}
          onClick={() => setShowCrosshair((prev) => !prev)}
        >
          <Crosshair className="size-3.5" aria-hidden="true" />
          {t.crosshair}
        </button>
      </div>
      <p className="text-center text-[12px] text-muted-foreground">{t.hint}</p>
    </div>
  );
}
