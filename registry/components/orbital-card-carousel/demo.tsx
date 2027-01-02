import * as React from "react";
import { Compass } from "lucide-react";
import type { CueDemoProps } from "../../schema";
import { OrbitalCardCarousel, type OrbitalCardItem } from "./index";

const GALLERY_EXHIBITS = [
  {
    id: "colonnade",
    image: "/demo-art/gallery-colonnade.webp",
    tag: "01",
    zh: "柱廊光影",
    en: "Colonnade",
  },
  {
    id: "ceramics",
    image: "/demo-art/gallery-ceramics.webp",
    tag: "02",
    zh: "素瓷器形",
    en: "Ceramics",
  },
  {
    id: "cedar",
    image: "/demo-art/gallery-cedar.webp",
    tag: "03",
    zh: "杉木构筑",
    en: "Cedar Grain",
  },
  {
    id: "monolith",
    image: "/demo-art/reveal-monolith.webp",
    tag: "04",
    zh: "石碑体块",
    en: "Monolith",
  },
  {
    id: "alpine",
    image: "/demo-art/reveal-alpine.webp",
    tag: "05",
    zh: "高地轮廓",
    en: "Alpine Ridge",
  },
  {
    id: "archive",
    tag: "06",
    zh: "全部藏品",
    en: "Full Archive",
  },
];

export default function Demo({ compact = false, locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  const [selected, setSelected] = React.useState<string | null>(null);
  const [speed, setSpeed] = React.useState(11);

  const items: OrbitalCardItem[] = React.useMemo(
    () =>
      GALLERY_EXHIBITS.map((ex) => ({
        id: ex.id,
        title: zh ? ex.zh : ex.en,
        tag: ex.tag,
        image: ex.image,
        icon: !ex.image ? <Compass /> : undefined,
      })),
    [zh],
  );

  const labels = zh
    ? {
        region: "展品环形轨道",
        previous: "上一件展品",
        next: "下一件展品",
        pause: "暂停环绕",
        play: "继续环绕",
        openItem: (title: string) => `打开展品 ${title}`,
      }
    : {
        region: "Orbital exhibit ring",
        previous: "Previous exhibit",
        next: "Next exhibit",
        pause: "Pause orbit",
        play: "Resume orbit",
        openItem: (title: string) => `Open exhibit ${title}`,
      };

  const carousel = (
    <OrbitalCardCarousel
      items={items}
      eyebrow={zh ? "404 · 展品档案" : "404 · ARCHIVE"}
      title={zh ? "这一页走丢了" : "Page not found"}
      description={zh ? "拖动或点选环绕展品前往" : "Drag or pick an orbiting exhibit"}
      speedDegPerSec={speed}
      onSelect={(item) => setSelected(item.title)}
      labels={labels}
      className={compact ? "h-[288px]" : "h-[360px]"}
    />
  );

  if (compact) {
    return <div className="flex w-full max-w-full min-w-0 items-center justify-center">{carousel}</div>;
  }

  return (
    <div className="flex w-full max-w-full min-w-0 flex-col gap-3.5">
      {carousel}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { val: 6, zhLabel: "慢速巡航", enLabel: "Slow" },
            { val: 11, zhLabel: "标准轨道", enLabel: "Standard" },
            { val: 20, zhLabel: "轻快环绕", enLabel: "Brisk" },
          ].map((preset) => (
            <button
              key={preset.val}
              type="button"
              onClick={() => setSpeed(preset.val)}
              className={[
                "inline-flex h-8 cursor-pointer items-center rounded-full px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]",
                speed === preset.val
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              ].join(" ")}
            >
              {zh ? preset.zhLabel : preset.enLabel}
            </button>
          ))}
        </div>
        <span className="font-mono text-[12px] text-muted-foreground">
          {selected
            ? zh
              ? `已选择：${selected}`
              : `Selected: ${selected}`
            : zh
              ? "悬停或拖拽卡片可交互"
              : "Hover or drag to spin"}
        </span>
      </div>
    </div>
  );
}
