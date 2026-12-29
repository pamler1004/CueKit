import { useMemo, useState } from "react";
import { ImageAccordionStrip, type ImageAccordionItem } from "./index";

const COPY = {
  zh: {
    ariaLabel: "四联画廊摄影风琴条",
    triggerLabel: "展开触发方式",
    hoverMode: "悬停展开",
    clickMode: "点击展开",
    jumpLabel: "快速定位展板",
    plates: [
      {
        id: "colonnade",
        index: "01",
        tag: "建筑",
        title: "柱廊午后斜影",
        subtitle: "米白凹槽石柱在画廊地面拉出整齐几何长影。",
        src: "/demo-art/gallery-colonnade.webp",
      },
      {
        id: "cedar",
        index: "02",
        tag: "自然",
        title: "晨雾日本杉林",
        subtitle: "柔雾渗过静谧树干，留下克制的灰绿纵深层次。",
        src: "/demo-art/gallery-cedar.webp",
      },
      {
        id: "ceramics",
        index: "03",
        tag: "器物",
        title: "侘寂手作陶艺",
        subtitle: "三件哑光粗陶器皿静置灰泥台面，迎着柔光呼吸。",
        src: "/demo-art/gallery-ceramics.webp",
      },
      {
        id: "prism",
        index: "04",
        tag: "光学",
        title: "光学棱镜焦散",
        subtitle: "切割水晶单体在深色玄武岩上投出清透银白光带。",
        src: "/demo-art/reveal-prism.webp",
      },
    ],
  },
  en: {
    ariaLabel: "Four-panel editorial photography accordion gallery",
    triggerLabel: "Expansion trigger",
    hoverMode: "Hover",
    clickMode: "Click",
    jumpLabel: "Jump to plate",
    plates: [
      {
        id: "colonnade",
        index: "01",
        tag: "FORM",
        title: "Fluted Colonnade",
        subtitle: "Pale concrete pillars casting crisp afternoon gallery shadows.",
        src: "/demo-art/gallery-colonnade.webp",
      },
      {
        id: "cedar",
        index: "02",
        tag: "MIST",
        title: "Misty Cedar Grove",
        subtitle: "Quiet morning fog weaving through muted charcoal trunks.",
        src: "/demo-art/gallery-cedar.webp",
      },
      {
        id: "ceramics",
        index: "03",
        tag: "CRAFT",
        title: "Stoneware Vessels",
        subtitle: "Three handmade matte ceramic pieces bathed in soft window light.",
        src: "/demo-art/gallery-ceramics.webp",
      },
      {
        id: "prism",
        index: "04",
        tag: "OPTICS",
        title: "Crystal Caustics",
        subtitle: "Precision-cut glass monolith refracting pearl light onto dark slate.",
        src: "/demo-art/reveal-prism.webp",
      },
    ],
  },
} as const;

export default function Demo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [activeId, setActiveId] = useState<string | null>("colonnade");
  const [trigger, setTrigger] = useState<"hover" | "click">("hover");

  const items: ImageAccordionItem[] = useMemo(
    () =>
      t.plates.map((plate) => ({
        id: plate.id,
        index: plate.index,
        tag: plate.tag,
        title: plate.title,
        subtitle: plate.subtitle,
        artwork: (
          <img
            src={plate.src}
            alt={plate.title}
            draggable={false}
            className="size-full select-none object-cover"
          />
        ),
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
