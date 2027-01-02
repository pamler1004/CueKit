import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { InkSpreadGallery, type InkSpreadGalleryItem } from "./index";

const copy = {
  zh: {
    ariaLabel: "墨晕扩散摄影画廊",
    prevLabel: "上一张作品",
    nextLabel: "下一张作品",
    items: [
      {
        id: "monolith",
        src: "/demo-art/reveal-monolith.webp",
        alt: "晨雾中的静谧建筑独石",
        title: "静默独石",
        subtitle: "晨雾中的粗粝石材体块",
      },
      {
        id: "colonnade",
        src: "/demo-art/gallery-colonnade.webp",
        alt: "光线穿过的极简建筑柱廊",
        title: "光影柱廊",
        subtitle: "等距阴影与透视节律",
      },
      {
        id: "alpine",
        src: "/demo-art/reveal-alpine.webp",
        alt: "冷调山脊与薄云景观",
        title: "雪岭微光",
        subtitle: "高海拔中性灰阶层峦",
      },
      {
        id: "ceramics",
        src: "/demo-art/gallery-ceramics.webp",
        alt: "展厅素釉陶瓷器皿静物",
        title: "素釉器物",
        subtitle: "柔和漫反射与哑光陶面",
      },
    ] satisfies InkSpreadGalleryItem[],
    hint: "点击画面任意处即可从落点晕开下一幅影像，亦支持按钮或 ← / → 方向键切换",
  },
  en: {
    ariaLabel: "Editorial ink spread photo gallery",
    prevLabel: "Previous photograph",
    nextLabel: "Next photograph",
    items: [
      {
        id: "monolith",
        src: "/demo-art/reveal-monolith.webp",
        alt: "Minimalist architectural monolith in soft mist",
        title: "Silent Monolith",
        subtitle: "Weathered stone volume in morning fog",
      },
      {
        id: "colonnade",
        src: "/demo-art/gallery-colonnade.webp",
        alt: "Minimalist concrete colonnade with diagonal sunlight",
        title: "Light Colonnade",
        subtitle: "Calibrated shadow rhythm and perspective",
      },
      {
        id: "alpine",
        src: "/demo-art/reveal-alpine.webp",
        alt: "Monochrome alpine ridge beneath thin cloud",
        title: "Alpine Ridge",
        subtitle: "High-altitude neutral tonal study",
      },
      {
        id: "ceramics",
        src: "/demo-art/gallery-ceramics.webp",
        alt: "Matte gallery ceramics still life",
        title: "Matte Ceramics",
        subtitle: "Diffused studio light over stoneware",
      },
    ] satisfies InkSpreadGalleryItem[],
    hint: "Click anywhere on the frame to bloom the next photograph from that point, or use Left / Right keys.",
  },
} as const;

const controlBtn =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";
const activeBtn =
  "aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground";

export default function InkSpreadGalleryDemo({ compact = false, locale = "zh" }: CueDemoProps) {
  const t = copy[locale];
  const [index, setIndex] = React.useState(0);

  const gallery = (
    <InkSpreadGallery
      items={t.items}
      index={index}
      onIndexChange={setIndex}
      ariaLabel={t.ariaLabel}
      prevLabel={t.prevLabel}
      nextLabel={t.nextLabel}
      showControls={!compact}
      className={compact ? "h-[252px] w-full max-w-[440px]" : "h-[312px] w-full max-w-[540px]"}
    />
  );

  if (compact) {
    return <div className="flex w-full min-w-0 items-center justify-center px-2">{gallery}</div>;
  }

  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-4">
      {gallery}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {t.items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={index === idx}
            className={`${controlBtn} ${activeBtn}`}
            onClick={() => setIndex(idx)}
          >
            <span className="font-mono text-[11px] tabular-nums opacity-75">
              {String(idx + 1).padStart(2, "0")}
            </span>
            <span>{item.title}</span>
          </button>
        ))}
      </div>
      <p className="text-center text-[12px] text-muted-foreground">{t.hint}</p>
    </div>
  );
}
