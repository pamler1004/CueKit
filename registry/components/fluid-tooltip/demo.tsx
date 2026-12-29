import { useState } from "react";
import {
  Code2,
  Layers,
  Search,
  SlidersHorizontal,
  Sparkles,
  Terminal,
} from "lucide-react";
import {
  FluidTooltipGroup,
  FluidTooltipTrigger,
  type FluidTooltipSide,
} from "./index";

const COPY = {
  zh: {
    tools: [
      { id: "rewrite", label: "润色改写", shortcut: "⌘1" },
      { id: "search", label: "检索引用", shortcut: "⌘2" },
      { id: "explain", label: "代码解析", shortcut: "⌘3" },
      { id: "compare", label: "版本对比", shortcut: "⌘4" },
      { id: "run", label: "运行沙箱", shortcut: "⌘5" },
      { id: "tune", label: "模型参数", shortcut: "⌘," },
    ],
    sides: [
      { id: "top" as const, label: "上方" },
      { id: "bottom" as const, label: "下方" },
      { id: "right" as const, label: "右侧" },
      { id: "left" as const, label: "左侧" },
    ],
    showShortcuts: "显示快捷键",
    hideShortcuts: "隐藏快捷键",
    hint: "悬停或按 Tab 在相邻按钮间连续移动",
    toolbarLabel: "工具栏操作",
    controlsLabel: "提示位置控制",
  },
  en: {
    tools: [
      { id: "rewrite", label: "Rewrite", shortcut: "⌘1" },
      { id: "search", label: "Citations", shortcut: "⌘2" },
      { id: "explain", label: "Explain code", shortcut: "⌘3" },
      { id: "compare", label: "Compare diff", shortcut: "⌘4" },
      { id: "run", label: "Run sandbox", shortcut: "⌘5" },
      { id: "tune", label: "Model params", shortcut: "⌘," },
    ],
    sides: [
      { id: "top" as const, label: "Top" },
      { id: "bottom" as const, label: "Bottom" },
      { id: "right" as const, label: "Right" },
      { id: "left" as const, label: "Left" },
    ],
    showShortcuts: "Show shortcuts",
    hideShortcuts: "Hide shortcuts",
    hint: "Glide pointer or Tab across buttons to watch the shared bubble morph",
    toolbarLabel: "Workspace actions",
    controlsLabel: "Tooltip placement controls",
  },
} as const;

const ICONS = {
  rewrite: Sparkles,
  search: Search,
  explain: Code2,
  compare: Layers,
  run: Terminal,
  tune: SlidersHorizontal,
} as const;

const controlBtn =
  "h-8 cursor-pointer rounded-full border border-border/80 bg-card px-3.5 text-[13px] text-foreground transition-[background-color,color,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";

export default function Demo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [selectedTool, setSelectedTool] = useState<string>("rewrite");
  const [side, setSide] = useState<FluidTooltipSide>("top");
  const [showShortcuts, setShowShortcuts] = useState(true);

  const isVertical = !compact && (side === "left" || side === "right");

  const toolbar = (
    <FluidTooltipGroup
      side={compact ? "top" : side}
      defaultActiveId={compact ? "explain" : null}
    >
      <div
        role="toolbar"
        aria-label={t.toolbarLabel}
        className={`inline-flex items-center gap-1 rounded-2xl border border-border bg-card p-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] ${
          isVertical ? "flex-col" : "flex-row"
        }`}
      >
        {t.tools.map((tool) => {
          const Icon = ICONS[tool.id];
          return (
            <FluidTooltipTrigger
              key={tool.id}
              id={tool.id}
              label={tool.label}
              shortcut={compact || showShortcuts ? tool.shortcut : undefined}
              active={selectedTool === tool.id}
              onClick={() => setSelectedTool(tool.id)}
            >
              <Icon className="size-4" strokeWidth={1.75} />
            </FluidTooltipTrigger>
          );
        })}
      </div>
    </FluidTooltipGroup>
  );

  if (compact) {
    return (
      <div className="flex w-full items-center justify-center pt-10">
        {toolbar}
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-6 text-foreground">
      <div className="flex min-h-[248px] w-full flex-col items-center justify-center gap-4">
        {toolbar}
        <p className="text-[12.5px] text-muted-foreground">{t.hint}</p>
      </div>

      <div
        role="group"
        aria-label={t.controlsLabel}
        className="flex flex-wrap items-center justify-center gap-2"
      >
        {t.sides.map((option) => {
          const isActive = side === option.id;
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => setSide(option.id)}
              className={`${controlBtn} ${
                isActive
                  ? "aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground/90"
                  : ""
              }`}
            >
              {option.label}
            </button>
          );
        })}
        <button
          type="button"
          aria-pressed={showShortcuts}
          onClick={() => setShowShortcuts((prev) => !prev)}
          className={controlBtn}
        >
          {showShortcuts ? t.hideShortcuts : t.showShortcuts}
        </button>
      </div>
    </div>
  );
}
