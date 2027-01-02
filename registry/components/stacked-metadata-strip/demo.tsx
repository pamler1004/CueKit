import * as React from "react";
import { Bot, Clock, Flag, Sparkles } from "lucide-react";
import type { CueDemoProps } from "../../schema";
import { StackedMetadataStrip, type MetadataChipItem } from "./index";

interface DemoTaskRow {
  id: string;
  code: string;
  title: string;
  items: MetadataChipItem[];
}

function buildRows(locale: "zh" | "en"): DemoTaskRow[] {
  if (locale === "zh") {
    return [
      {
        id: "run-1",
        code: "01",
        title: "重构流式工具调用回退策略",
        items: [
          { id: "p1", label: "P1", tone: "rose", mono: true, icon: <Flag className="size-3" /> },
          { id: "a1", label: "架构代理", tone: "neutral", icon: <Bot className="size-3" /> },
          { id: "d1", label: "18s", tone: "neutral", mono: true, icon: <Clock className="size-3" /> },
          { id: "s1", label: "运行中", tone: "sky" },
        ],
      },
      {
        id: "run-2",
        code: "02",
        title: "校验暗色模式语义令牌对比度",
        items: [
          { id: "p2", label: "P2", tone: "amber", mono: true, icon: <Flag className="size-3" /> },
          { id: "a2", label: "视觉评审", tone: "neutral", icon: <Sparkles className="size-3" /> },
          { id: "d2", label: "42s", tone: "neutral", mono: true, icon: <Clock className="size-3" /> },
          { id: "s2", label: "已通过", tone: "emerald" },
        ],
      },
      {
        id: "run-3",
        code: "03",
        title: "生成技能索引与依赖校验清单",
        items: [
          { id: "p3", label: "P2", tone: "neutral", mono: true, icon: <Flag className="size-3" /> },
          { id: "a3", label: "构建代理", tone: "neutral", icon: <Bot className="size-3" /> },
          { id: "d3", label: "09s", tone: "neutral", mono: true, icon: <Clock className="size-3" /> },
          { id: "s3", label: "待审核", tone: "amber" },
        ],
      },
    ];
  }

  return [
    {
      id: "run-1",
      code: "01",
      title: "Refactor streaming tool fallback path",
      items: [
        { id: "p1", label: "P1", tone: "rose", mono: true, icon: <Flag className="size-3" /> },
        { id: "a1", label: "Coder", tone: "neutral", icon: <Bot className="size-3" /> },
        { id: "d1", label: "18s", tone: "neutral", mono: true, icon: <Clock className="size-3" /> },
        { id: "s1", label: "Live", tone: "sky" },
      ],
    },
    {
      id: "run-2",
      code: "02",
      title: "Audit dark-mode semantic token contrast",
      items: [
        { id: "p2", label: "P2", tone: "amber", mono: true, icon: <Flag className="size-3" /> },
        { id: "a2", label: "Audit", tone: "neutral", icon: <Sparkles className="size-3" /> },
        { id: "d2", label: "42s", tone: "neutral", mono: true, icon: <Clock className="size-3" /> },
        { id: "s2", label: "Done", tone: "emerald" },
      ],
    },
    {
      id: "run-3",
      code: "03",
      title: "Emit skill index and checksum manifest",
      items: [
        { id: "p3", label: "P2", tone: "neutral", mono: true, icon: <Flag className="size-3" /> },
        { id: "a3", label: "Build", tone: "neutral", icon: <Bot className="size-3" /> },
        { id: "d3", label: "09s", tone: "neutral", mono: true, icon: <Clock className="size-3" /> },
        { id: "s3", label: "Review", tone: "amber" },
      ],
    },
  ];
}

const COPY = {
  zh: {
    expandAll: "全部展开",
    collapseAll: "全部叠放",
    hint: "悬停、聚焦或轻点右侧按钮可展开叠放标签；点击展开后的标签可筛选。",
    selectedPrefix: "已选标签",
    noneSelected: "尚未选择标签",
    toggleLabel: { expand: "展开元数据标签", collapse: "叠放元数据标签" },
  },
  en: {
    expandAll: "Expand all",
    collapseAll: "Stack all",
    hint: "Hover, focus, or tap the toggle button to fan out stacked chips; click any chip to inspect.",
    selectedPrefix: "Selected",
    noneSelected: "No chip selected yet",
    toggleLabel: { expand: "Expand metadata chips", collapse: "Stack metadata chips" },
  },
} as const;

export default function StackedMetadataStripDemo({
  compact = false,
  locale = "zh",
}: CueDemoProps) {
  const t = COPY[locale];
  const rows = React.useMemo(() => buildRows(locale), [locale]);
  const [expandedAll, setExpandedAll] = React.useState<boolean | null>(null);
  const [selectedLabel, setSelectedLabel] = React.useState<string | null>(null);

  if (compact) {
    return (
      <div className="flex w-full max-w-[380px] min-w-0 flex-col gap-2">
        {rows.map((row) => (
          <StackedMetadataStrip
            key={row.id}
            title={row.title}
            leading={
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {row.code}
              </span>
            }
            items={row.items}
            toggleLabel={t.toggleLabel}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-lg min-w-0 flex-col items-center gap-4">
      <div className="flex w-full min-w-0 flex-col gap-2">
        {rows.map((row) => (
          <StackedMetadataStrip
            key={row.id}
            title={row.title}
            leading={
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {row.code}
              </span>
            }
            items={row.items}
            expanded={expandedAll ?? undefined}
            onExpandedChange={(next) => {
              if (expandedAll !== null && next !== expandedAll) {
                setExpandedAll(null);
              }
            }}
            onItemSelect={(item) => setSelectedLabel(`${row.code} · ${item.label}`)}
            toggleLabel={t.toggleLabel}
          />
        ))}
      </div>

      <div className="flex w-full flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="font-mono tabular-nums">
          {selectedLabel ? `${t.selectedPrefix}: ${selectedLabel}` : t.noneSelected}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={expandedAll === true}
            onClick={() => setExpandedAll((prev) => (prev === true ? null : true))}
            className={`h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96] ${
              expandedAll === true
                ? "border-foreground bg-foreground font-medium text-background"
                : "border-border bg-card text-foreground hover:bg-muted"
            }`}
          >
            {t.expandAll}
          </button>

          <button
            type="button"
            aria-pressed={expandedAll === false}
            onClick={() => setExpandedAll((prev) => (prev === false ? null : false))}
            className={`h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96] ${
              expandedAll === false
                ? "border-foreground bg-foreground font-medium text-background"
                : "border-border bg-card text-foreground hover:bg-muted"
            }`}
          >
            {t.collapseAll}
          </button>
        </div>
      </div>

      <p className="text-center text-[13px] text-muted-foreground">{t.hint}</p>
    </div>
  );
}
