import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { PushedCanvasDrawer, type PushedDrawerItem } from "./index";

interface ExhibitData {
  id: string;
  image: string;
  code: string;
  zh: { label: string; description: string; subtitle: string; note: string };
  en: { label: string; description: string; subtitle: string; note: string };
}

const EXHIBITS: ExhibitData[] = [
  {
    id: "colonnade",
    image: "/demo-art/gallery-colonnade.webp",
    code: "01",
    zh: {
      label: "柱廊光影",
      description: "建筑几何展厅",
      subtitle: "静谧柱廊与自然采光研究",
      note: "A 馆 · 东翼",
    },
    en: {
      label: "Colonnade",
      description: "Architectural light",
      subtitle: "Quiet arcade & daylight study",
      note: "Hall A · East",
    },
  },
  {
    id: "ceramics",
    image: "/demo-art/gallery-ceramics.webp",
    code: "02",
    zh: {
      label: "素瓷器形",
      description: "触感器物档案",
      subtitle: "哑光釉面与比例序列",
      note: "B 馆 · 中庭",
    },
    en: {
      label: "Ceramics",
      description: "Tactile vessels",
      subtitle: "Matte glaze & proportion index",
      note: "Hall B · Atrium",
    },
  },
  {
    id: "cedar",
    image: "/demo-art/gallery-cedar.webp",
    code: "03",
    zh: {
      label: "杉木构筑",
      description: "木纹材质样本",
      subtitle: "原木结构与温润声学面",
      note: "C 馆 · 北窗",
    },
    en: {
      label: "Cedar Study",
      description: "Timber materiality",
      subtitle: "Joinery grain & warm acoustics",
      note: "Hall C · North",
    },
  },
  {
    id: "monolith",
    image: "/demo-art/reveal-monolith.webp",
    code: "04",
    zh: {
      label: "石碑体块",
      description: "极简空间装置",
      subtitle: "单色体量与阴影边界",
      note: "D 馆 · 暗房",
    },
    en: {
      label: "Monolith",
      description: "Minimalist mass",
      subtitle: "Monochrome form & shadow edge",
      note: "Hall D · Vault",
    },
  },
];

export default function Demo({ compact = false, locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  const [direction, setDirection] = React.useState<"side" | "top">("side");
  const [activeId, setActiveId] = React.useState(EXHIBITS[0].id);
  const [open, setOpen] = React.useState(false);
  const [brokenImages, setBrokenImages] = React.useState<Record<string, boolean>>({});

  const items: PushedDrawerItem[] = React.useMemo(
    () =>
      EXHIBITS.map((ex) => ({
        id: ex.id,
        label: zh ? ex.zh.label : ex.en.label,
        description: zh ? ex.zh.description : ex.en.description,
        meta: ex.code,
      })),
    [zh],
  );

  const current = EXHIBITS.find((e) => e.id === activeId) ?? EXHIBITS[0];
  const copy = zh ? current.zh : current.en;

  const labels = zh
    ? {
        nav: "画廊展厅导航",
        openMenu: "推开画布查看目录",
        closeMenu: "收起目录并返回画布",
        returnToCanvas: "点击画布返回全幅视图",
        menuHeading: "展厅目录",
      }
    : {
        nav: "Gallery exhibition navigation",
        openMenu: "Push canvas to open index",
        closeMenu: "Close index and return to canvas",
        returnToCanvas: "Click canvas to restore full view",
        menuHeading: "Index",
      };

  const stage = (
    <PushedCanvasDrawer
      items={items}
      direction={direction}
      value={activeId}
      onValueChange={setActiveId}
      open={open}
      onOpenChange={setOpen}
      brand={zh ? "光学档案" : "Optical"}
      headerEnd={
        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
          {current.code} / 04
        </span>
      }
      drawerFooter={zh ? "Esc 或点击画布返回" : "Esc or click canvas"}
      labels={labels}
      className={compact ? "h-[280px]" : "h-[330px]"}
    >
      <div className="relative flex h-full w-full flex-col justify-end overflow-hidden bg-muted/40 p-4">
        {!brokenImages[current.id] ? (
          <img
            src={current.image}
            alt={copy.label}
            onError={() => setBrokenImages((prev) => ({ ...prev, [current.id]: true }))}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-85 transition-opacity duration-300 dark:opacity-70"
          />
        ) : (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-muted via-background to-muted"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/90 via-background/35 to-transparent"
        />

        <div className="relative z-10 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
              {copy.note}
            </p>
            <h3 className="mt-0.5 truncate text-[16px] font-semibold tracking-tight text-foreground">
              {copy.label}
            </h3>
            <p className="truncate text-[12px] text-muted-foreground">{copy.subtitle}</p>
          </div>
          <span className="shrink-0 rounded-full border border-border/80 bg-card/85 px-2.5 py-1 font-mono text-[11px] tabular-nums text-foreground backdrop-blur-sm">
            #{current.code}
          </span>
        </div>
      </div>
    </PushedCanvasDrawer>
  );

  if (compact) {
    return <div className="flex w-full max-w-full min-w-0 items-center justify-center">{stage}</div>;
  }

  return (
    <div className="flex w-full max-w-full min-w-0 flex-col gap-3.5">
      {stage}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex h-8 cursor-pointer items-center rounded-full bg-foreground px-3.5 text-[13px] font-medium text-background transition-colors hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
          >
            {open ? (zh ? "合回画布" : "Restore canvas") : zh ? "推开抽屉" : "Open drawer"}
          </button>
          <button
            type="button"
            onClick={() => setDirection("side")}
            className={[
              "inline-flex h-8 cursor-pointer items-center rounded-full px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]",
              direction === "side"
                ? "bg-muted text-foreground ring-1 ring-inset ring-border"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            ].join(" ")}
          >
            {zh ? "侧推模式" : "Side push"}
          </button>
          <button
            type="button"
            onClick={() => setDirection("top")}
            className={[
              "inline-flex h-8 cursor-pointer items-center rounded-full px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]",
              direction === "top"
                ? "bg-muted text-foreground ring-1 ring-inset ring-border"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            ].join(" ")}
          >
            {zh ? "下沉顶栏" : "Top drop"}
          </button>
        </div>
        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
          {zh ? `当前：${copy.label}` : `Active: ${copy.label}`}
        </span>
      </div>
    </div>
  );
}
