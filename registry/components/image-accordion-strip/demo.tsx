import { useMemo, useState } from "react";
import { ImageAccordionStrip, type ImageAccordionItem } from "./index";

const COPY = {
  zh: {
    ariaLabel: "四联单色建筑光影风琴画廊",
    triggerLabel: "展开触发方式",
    hoverMode: "悬停展开",
    clickMode: "点击展开",
    jumpLabel: "快速定位展板",
    plates: [
      {
        id: "atrium",
        index: "01",
        tag: "光影",
        title: "画廊中庭采光",
        subtitle: "斜射日光在单色混凝土墙面投下锐利切角。",
      },
      {
        id: "mist",
        index: "02",
        tag: "地平",
        title: "层叠雾岚山脊",
        subtitle: "四层递进灰度轮廓勾勒静谧晨雾边界。",
      },
      {
        id: "colonnade",
        index: "03",
        tag: "构筑",
        title: "柱廊单点透视",
        subtitle: "韵律柱列与地面投射几何长影形成纵深。",
      },
      {
        id: "prism",
        index: "04",
        tag: "光学",
        title: "棱镜折射习作",
        subtitle: "等轴测玻璃单体切分入射光束与细密刻度。",
      },
    ],
  },
  en: {
    ariaLabel: "Four-panel architectural monochrome accordion gallery",
    triggerLabel: "Expansion trigger",
    hoverMode: "Hover",
    clickMode: "Click",
    jumpLabel: "Jump to plate",
    plates: [
      {
        id: "atrium",
        index: "01",
        tag: "LIGHT",
        title: "Gallery Light Study",
        subtitle: "Angled skylight cutting across monochrome gallery planes.",
      },
      {
        id: "mist",
        index: "02",
        tag: "HORIZON",
        title: "Layered Mist Horizon",
        subtitle: "Receding tonal ridge lines dissolved into quiet haze.",
      },
      {
        id: "colonnade",
        index: "03",
        tag: "FORM",
        title: "Architectural Colonnade",
        subtitle: "Rhythmic concrete pillars with crisp geometric floor shadows.",
      },
      {
        id: "prism",
        index: "04",
        tag: "OPTICS",
        title: "Glass Prism Refraction",
        subtitle: "Faceted monolith splitting incident light across grid ticks.",
      },
    ],
  },
} as const;

function GalleryPlateArt({ variant }: { variant: string }) {
  if (variant === "atrium") {
    return (
      <svg viewBox="0 0 320 260" preserveAspectRatio="xMidYMid slice" className="h-full w-full text-foreground" aria-hidden>
        <defs>
          <linearGradient id="cue-plate-atrium-beam" x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
            <stop offset="55%" stopColor="currentColor" stopOpacity="0.06" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="320" height="260" fill="currentColor" fillOpacity="0.03" />
        {/* Architectural wall planes */}
        <polygon points="0,0 130,0 92,260 0,260" fill="currentColor" fillOpacity="0.07" />
        <polygon points="130,0 320,0 320,178 92,178" fill="currentColor" fillOpacity="0.03" />
        {/* Diagonal skylight beam */}
        <polygon points="108,0 224,0 300,260 154,260" fill="url(#cue-plate-atrium-beam)" />
        {/* Gallery plinth + shadow */}
        <rect x="132" y="122" width="56" height="84" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" />
        <polygon points="188,122 204,132 204,206 188,206" fill="currentColor" fillOpacity="0.24" />
        <polygon points="132,206 188,206 238,228 168,228" fill="currentColor" fillOpacity="0.1" />
        {/* Horizon wall crease */}
        <line x1="0" y1="178" x2="320" y2="178" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" />
        <circle cx="160" cy="84" r="18" fill="none" stroke="currentColor" strokeOpacity="0.34" strokeWidth="1.2" />
      </svg>
    );
  }

  if (variant === "mist") {
    return (
      <svg viewBox="0 0 320 260" preserveAspectRatio="xMidYMid slice" className="h-full w-full text-foreground" aria-hidden>
        <defs>
          <linearGradient id="cue-plate-mist-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.02" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.14" />
          </linearGradient>
        </defs>
        <rect width="320" height="260" fill="url(#cue-plate-mist-sky)" />
        {/* Quiet orbital sun disc */}
        <circle cx="212" cy="64" r="24" fill="currentColor" fillOpacity="0.14" />
        <circle cx="212" cy="64" r="38" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeDasharray="2 4" />
        {/* Distant mist ridges */}
        <path d="M0 132 Q 66 96, 134 118 T 258 104 T 320 120 L320 260 L0 260 Z" fill="currentColor" fillOpacity="0.08" />
        <path d="M0 156 Q 82 126, 168 148 T 320 134 L320 260 L0 260 Z" fill="currentColor" fillOpacity="0.13" />
        <path d="M0 184 Q 94 156, 196 178 T 320 166 L320 260 L0 260 Z" fill="currentColor" fillOpacity="0.19" />
        <path d="M0 214 Q 112 194, 218 208 T 320 198 L320 260 L0 260 Z" fill="currentColor" fillOpacity="0.26" />
        {/* Atmospheric mist bands */}
        <line x1="24" y1="146" x2="296" y2="146" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" />
        <line x1="56" y1="174" x2="264" y2="174" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1" />
      </svg>
    );
  }

  if (variant === "colonnade") {
    return (
      <svg viewBox="0 0 320 260" preserveAspectRatio="xMidYMid slice" className="h-full w-full text-foreground" aria-hidden>
        <rect width="320" height="260" fill="currentColor" fillOpacity="0.03" />
        {/* Perspective cornice and floor lines */}
        <line x1="0" y1="26" x2="320" y2="86" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
        <line x1="0" y1="244" x2="320" y2="176" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
        {/* Rhythmic colonnade pillars */}
        {[
          { x: 26, w: 30, y: 31, h: 207, o: 0.24 },
          { x: 86, w: 24, y: 42, h: 184, o: 0.2 },
          { x: 138, w: 19, y: 52, h: 162, o: 0.16 },
          { x: 182, w: 15, y: 60, h: 145, o: 0.13 },
          { x: 218, w: 12, y: 67, h: 130, o: 0.1 },
          { x: 248, w: 9, y: 73, h: 118, o: 0.08 },
        ].map((p) => (
          <g key={p.x}>
            <rect
              x={p.x}
              y={p.y}
              width={p.w}
              height={p.h}
              fill="currentColor"
              fillOpacity={p.o}
              stroke="currentColor"
              strokeOpacity={p.o + 0.12}
              strokeWidth="0.9"
            />
            <polygon
              points={`${p.x},${p.y + p.h} ${p.x + p.w},${p.y + p.h} ${p.x + p.w + 46},260 ${p.x + 28},260`}
              fill="currentColor"
              fillOpacity={p.o * 0.45}
            />
          </g>
        ))}
        {/* Vanishing aperture */}
        <rect x="278" y="88" width="24" height="84" fill="currentColor" fillOpacity="0.06" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 320 260" preserveAspectRatio="xMidYMid slice" className="h-full w-full text-foreground" aria-hidden>
      <rect width="320" height="260" fill="currentColor" fillOpacity="0.03" />
      {/* Precision optical calibration grid */}
      {[40, 80, 120, 160, 200, 240, 280].map((x) => (
        <line key={x} x1={x} y1="16" x2={x} y2="244" stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" />
      ))}
      {[52, 104, 156, 208].map((y) => (
        <line key={y} x1="16" y1={y} x2="304" y2={y} stroke="currentColor" strokeOpacity="0.06" strokeWidth="1" />
      ))}
      {/* Incident light beam */}
      <line x1="12" y1="148" x2="128" y2="118" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.6" />
      {/* Faceted isometric glass prism */}
      <polygon points="160,42 218,166 102,166" fill="currentColor" fillOpacity="0.08" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.2" />
      <polygon points="160,42 218,166 164,142" fill="currentColor" fillOpacity="0.16" />
      <polygon points="160,42 164,142 102,166" fill="currentColor" fillOpacity="0.05" />
      <line x1="160" y1="42" x2="164" y2="142" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1" />
      {/* Refracted emerging rays */}
      <line x1="186" y1="112" x2="308" y2="80" stroke="currentColor" strokeOpacity="0.38" strokeWidth="1.2" />
      <line x1="192" y1="122" x2="308" y2="112" stroke="currentColor" strokeOpacity="0.26" strokeWidth="1.2" />
      <line x1="198" y1="132" x2="308" y2="146" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1.2" />
      <circle cx="164" cy="142" r="3" fill="currentColor" fillOpacity="0.55" />
    </svg>
  );
}

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const t = COPY[locale];
  const [activeId, setActiveId] = useState<string | null>("atrium");
  const [trigger, setTrigger] = useState<"hover" | "click">("hover");

  const items: ImageAccordionItem[] = useMemo(
    () =>
      t.plates.map((plate) => ({
        id: plate.id,
        index: plate.index,
        tag: plate.tag,
        title: plate.title,
        subtitle: plate.subtitle,
        artwork: <GalleryPlateArt variant={plate.id} />,
      })),
    [t],
  );

  const strip = (
    <ImageAccordionStrip
      items={items}
      activeId={activeId}
      onActiveIdChange={setActiveId}
      trigger={trigger}
      height={240}
      ariaLabel={t.ariaLabel}
      className={compact ? "max-w-[448px]" : "max-w-[660px]"}
    />
  );

  if (compact) return strip;

  return (
    <div className="flex w-full max-w-[660px] flex-col items-center gap-6">
      {strip}

      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="flex items-center gap-1.5" role="group" aria-label={t.triggerLabel}>
          <button
            type="button"
            aria-pressed={trigger === "hover"}
            onClick={() => setTrigger("hover")}
            className="h-8 cursor-pointer rounded-full border border-border/80 bg-card px-3.5 text-[13px] font-medium text-foreground transition-[background-color,color,border-color,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background motion-reduce:active:scale-100"
          >
            {t.hoverMode}
          </button>
          <button
            type="button"
            aria-pressed={trigger === "click"}
            onClick={() => setTrigger("click")}
            className="h-8 cursor-pointer rounded-full border border-border/80 bg-card px-3.5 text-[13px] font-medium text-foreground transition-[background-color,color,border-color,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background motion-reduce:active:scale-100"
          >
            {t.clickMode}
          </button>
        </div>

        <div className="flex items-center gap-1.5" role="group" aria-label={t.jumpLabel}>
          {t.plates.map((plate) => (
            <button
              key={plate.id}
              type="button"
              aria-pressed={activeId === plate.id}
              onClick={() => setActiveId(plate.id)}
              className="h-8 cursor-pointer rounded-full border border-border/80 bg-card px-3.5 font-mono text-[13px] tabular-nums text-foreground transition-[background-color,color,border-color,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background motion-reduce:active:scale-100"
            >
              {plate.index}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
