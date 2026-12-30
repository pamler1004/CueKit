import * as React from "react";
import { ArrowLeft, ArrowRight, Cpu, KeyRound, Layers, Radar } from "lucide-react";
import { AmbientSpotlightTabs, type AmbientSpotlightTab } from "./index";

const COPY = {
  zh: {
    ariaLabel: "工作区导航",
    tabs: {
      overview: "概览",
      models: "模型",
      traces: "轨迹",
      keys: "密钥",
    },
    panels: {
      overview: {
        heading: "cuekit / runtime-edge",
        rows: [
          ["活跃节点", "14 / 14", "emerald"],
          ["P95 延迟", "18.4 ms", "neutral"],
          ["每分钟吞吐", "4,280 req", "neutral"],
        ],
      },
      models: {
        heading: "已路由推理端点",
        rows: [
          ["cue-fast-v2", "12 ms · 主路由", "emerald"],
          ["cue-reason-pro", "48 ms · 深度推理", "sky"],
          ["cue-vision-lite", "31 ms · 多模态", "neutral"],
        ],
      },
      traces: {
        heading: "最近 12 条链路追踪",
        rows: [
          ["trace_9a4f", "tool.search · 142 ms", "emerald"],
          ["trace_8c12", "rag.rerank · 64 ms", "sky"],
          ["trace_7b03", "guard.retry · 218 ms", "amber"],
        ],
      },
      keys: {
        heading: "访问令牌作用域",
        rows: [
          ["ck_live_98a2", "只读 · 2 分钟前", "emerald"],
          ["ck_edge_41c0", "推理 · 19 分钟前", "neutral"],
          ["ck_ci_07e9", "部署 · 3 小时前", "neutral"],
        ],
      },
    },
    prev: "上一项",
    next: "下一项",
    hint: "移动指针感受顶部光学聚光追踪，支持左右方向键与 Home / End",
  },
  en: {
    ariaLabel: "Workspace navigation",
    tabs: {
      overview: "Overview",
      models: "Models",
      traces: "Traces",
      keys: "Keys",
    },
    panels: {
      overview: {
        heading: "cuekit / runtime-edge",
        rows: [
          ["Active nodes", "14 / 14", "emerald"],
          ["P95 latency", "18.4 ms", "neutral"],
          ["Throughput", "4,280 req/m", "neutral"],
        ],
      },
      models: {
        heading: "Routed inference endpoints",
        rows: [
          ["cue-fast-v2", "12 ms · Primary", "emerald"],
          ["cue-reason-pro", "48 ms · Reasoning", "sky"],
          ["cue-vision-lite", "31 ms · Vision", "neutral"],
        ],
      },
      traces: {
        heading: "Recent 12 execution traces",
        rows: [
          ["trace_9a4f", "tool.search · 142 ms", "emerald"],
          ["trace_8c12", "rag.rerank · 64 ms", "sky"],
          ["trace_7b03", "guard.retry · 218 ms", "amber"],
        ],
      },
      keys: {
        heading: "Scoped access tokens",
        rows: [
          ["ck_live_98a2", "Read · 2m ago", "emerald"],
          ["ck_edge_41c0", "Infer · 19m ago", "neutral"],
          ["ck_ci_07e9", "Deploy · 3h ago", "neutral"],
        ],
      },
    },
    prev: "Previous",
    next: "Next",
    hint: "Glide across tabs to inspect the overhead optical spotlight; ArrowLeft, ArrowRight, Home, and End supported",
  },
} as const;

type TabKey = "overview" | "models" | "traces" | "keys";
const ORDER: readonly TabKey[] = ["overview", "models", "traces", "keys"] as const;

function dotClass(tone: string) {
  if (tone === "emerald") return "bg-emerald-500";
  if (tone === "sky") return "bg-sky-500";
  if (tone === "amber") return "bg-amber-500";
  return "bg-foreground/25";
}

export default function AmbientSpotlightTabsDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [value, setValue] = React.useState<TabKey>("overview");

  const tabs: AmbientSpotlightTab[] = React.useMemo(() => {
    const base: AmbientSpotlightTab[] = [
      { value: "overview", label: t.tabs.overview, icon: <Layers /> },
      { value: "models", label: t.tabs.models, icon: <Cpu /> },
      { value: "traces", label: t.tabs.traces, icon: <Radar />, badge: 12 },
      { value: "keys", label: t.tabs.keys, icon: <KeyRound /> },
    ];

    if (compact) return base;

    return base.map((tab) => {
      const panel = t.panels[tab.value as TabKey];
      return {
        ...tab,
        content: (
          <div className="flex flex-col">
            <p className="mb-1.5 font-mono text-[11px] tabular-nums text-muted-foreground">
              {panel.heading}
            </p>
            {panel.rows.map(([label, metric, tone]) => (
              <div
                key={label}
                className="flex h-8 items-center justify-between gap-6 border-b border-border/60 last:border-b-0"
              >
                <span className="flex items-center gap-2 text-muted-foreground">
                  <span className={["size-1.5 rounded-full", dotClass(tone)].join(" ")} />
                  <span className="text-[13px] text-foreground">{label}</span>
                </span>
                <span className="font-mono text-[12px] tabular-nums text-muted-foreground">
                  {metric}
                </span>
              </div>
            ))}
          </div>
        ),
      };
    });
  }, [compact, t]);

  if (compact) {
    return (
      <div className="flex w-full max-w-[380px] items-center justify-center px-3">
        <AmbientSpotlightTabs
          tabs={tabs}
          value={value}
          onValueChange={(next) => setValue(next as TabKey)}
          ariaLabel={t.ariaLabel}
        />
      </div>
    );
  }

  const idx = ORDER.indexOf(value);
  const step = (delta: number) => setValue(ORDER[(idx + delta + ORDER.length) % ORDER.length]);

  return (
    <div className="flex w-full max-w-[440px] flex-col items-center gap-4">
      <AmbientSpotlightTabs
        tabs={tabs}
        value={value}
        onValueChange={(next) => setValue(next as TabKey)}
        ariaLabel={t.ariaLabel}
        className="w-full"
      />

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => step(-1)}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-card px-3.5 text-[13px] text-foreground ring-1 ring-inset ring-border transition-colors hover:bg-muted active:scale-[0.96]"
        >
          <ArrowLeft className="size-3.5" />
          <span>{t.prev}</span>
        </button>

        <button
          type="button"
          onClick={() => step(1)}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-card px-3.5 text-[13px] text-foreground ring-1 ring-inset ring-border transition-colors hover:bg-muted active:scale-[0.96]"
        >
          <span>{t.next}</span>
          <ArrowRight className="size-3.5" />
        </button>

        <span className="inline-flex h-8 items-center rounded-full bg-muted px-3.5 font-mono text-[12px] tabular-nums text-muted-foreground">
          {t.tabs[value]}
        </span>
      </div>

      <p className="text-center text-[12.5px] text-muted-foreground">{t.hint}</p>
    </div>
  );
}
