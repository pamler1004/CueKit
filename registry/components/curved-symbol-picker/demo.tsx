import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { CurvedSymbolPicker, DEFAULT_CURVED_SYMBOLS } from "./index";

const CATEGORY_LABELS_ZH: Record<string, string> = {
  commands: "键位",
  geometry: "几何",
  arrows: "方向",
  icons: "图标",
};

const CATEGORY_LABELS_EN: Record<string, string> = {
  commands: "Keys",
  geometry: "Geometry",
  arrows: "Arrows",
  icons: "Icons",
};

export default function Demo({ compact = false, locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  const [selectedId, setSelectedId] = React.useState("star4");

  const localizedItems = React.useMemo(
    () =>
      DEFAULT_CURVED_SYMBOLS.map((item) => {
        if (!zh) return item;
        const zhKeyword = item.keywords?.[item.keywords.length - 1];
        return zhKeyword ? { ...item, label: zhKeyword } : item;
      }),
    [zh],
  );

  const activeItem =
    localizedItems.find((item) => item.id === selectedId) ?? localizedItems[0];

  const labels = zh
    ? {
        searchPlaceholder: "搜索符号、快捷键或图标…",
        clearSearch: "清空搜索",
        allCategory: "全部",
        gridLabel: "曲面折边符号选择器",
        emptyTitle: "未找到匹配符号",
        emptyReset: "重置筛选",
      }
    : {
        searchPlaceholder: "Search symbols, keys, or icons…",
        clearSearch: "Clear search",
        allCategory: "All",
        gridLabel: "Curved symbol grid picker",
        emptyTitle: "No matching symbols",
        emptyReset: "Reset filters",
      };

  const formatCategory = (cat: string) =>
    (zh ? CATEGORY_LABELS_ZH[cat] : CATEGORY_LABELS_EN[cat]) ?? cat;

  if (compact) {
    return (
      <div className="flex w-full max-w-full min-w-0 items-center justify-center">
        <CurvedSymbolPicker
          items={localizedItems}
          value={selectedId}
          onValueChange={(id) => setSelectedId(id)}
          viewportHeight={142}
          formatCategory={formatCategory}
          labels={labels}
          className="max-w-[332px]"
        />
      </div>
    );
  }

  const pickRandom = () => {
    const idx = Math.floor(Math.random() * localizedItems.length);
    setSelectedId(localizedItems[idx].id);
  };

  return (
    <div className="flex w-full max-w-full min-w-0 flex-col items-center gap-4">
      <CurvedSymbolPicker
        items={localizedItems}
        value={selectedId}
        onValueChange={(id) => setSelectedId(id)}
        viewportHeight={216}
        formatCategory={formatCategory}
        labels={labels}
        className="max-w-[360px]"
      />

      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex h-8 items-center gap-2 rounded-full border border-border bg-muted/50 px-3.5 text-[12px] text-foreground">
          <span className="inline-flex items-center justify-center font-mono text-[14px] [&>svg]:size-3.5">
            {activeItem.icon ?? activeItem.glyph}
          </span>
          <span className="text-muted-foreground">{activeItem.label}</span>
        </span>
        <button
          type="button"
          onClick={pickRandom}
          className="inline-flex h-8 cursor-pointer items-center rounded-full bg-muted px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
        >
          {zh ? "随机挑选" : "Pick random"}
        </button>
      </div>
    </div>
  );
}
