import { useMemo, useState } from "react";
import { Activity, Cpu, ShieldCheck } from "lucide-react";
import { ExpandableBentoCard, type ExpandableBentoItem } from "./index";

const COPY = {
  zh: {
    closeLabel: "关闭详情",
    inspectLabel: "直接展开卡片",
    items: [
      {
        id: "latency",
        badge: "核心引擎",
        title: "推理延迟分布",
        subtitle: "首字节响应保持在亚百毫秒区间，流式输出无明显卡顿。",
        metricLabel: "P95 首字延迟",
        metric: "78 ms",
        bullets: [
          "边缘节点预热连接池，减少 TLS 握手开销",
          "Token 分片缓冲控制在 16ms 帧预算内",
          "自动降级至轻量模型保障峰值稳定性",
        ],
      },
      {
        id: "guard",
        badge: "沙箱策略",
        title: "工具权限边界",
        subtitle: "所有外部调用均经声明式白名单与只读沙箱预检。",
        metricLabel: "拦截覆盖率",
        metric: "99.8%",
        bullets: [
          "敏感凭据仅在内存注入，不落盘不回显日志",
          "破坏性写入操作强制触发二次确认卡片",
          "每次工具调用保留可追溯的审计摘要",
        ],
      },
      {
        id: "memory",
        badge: "上下文管理",
        title: "滑动窗口压缩",
        subtitle: "按语义重要度保留关键决策与代码片段，控制上下文开销。",
        metricLabel: "压缩比",
        metric: "3.4×",
        bullets: [
          "优先保留最近 4 轮对话与活跃文件引用",
          "历史长日志自动折叠为结构化要点",
          "切换任务时即时释放闲置向量缓存",
        ],
      },
    ],
  },
  en: {
    closeLabel: "Close details",
    inspectLabel: "Open a card directly",
    items: [
      {
        id: "latency",
        badge: "Inference",
        title: "Response Latency",
        subtitle: "Sub-100ms time-to-first-token with steady frame-paced streaming.",
        metricLabel: "P95 TTFT",
        metric: "78 ms",
        bullets: [
          "Warm edge pools eliminate cold TLS handshake spikes",
          "Token chunk flushing stays inside a 16ms frame budget",
          "Graceful fallback keeps tail latency bounded under load",
        ],
      },
      {
        id: "guard",
        badge: "Sandbox",
        title: "Tool Policy Boundary",
        subtitle: "Declarative allowlists and read-only preflight checks for every call.",
        metricLabel: "Policy coverage",
        metric: "99.8%",
        bullets: [
          "Secrets stay memory-scoped and redacted from traces",
          "Destructive mutations require explicit confirmation",
          "Structured audit trail attached to every invocation",
        ],
      },
      {
        id: "memory",
        badge: "Context",
        title: "Adaptive Compaction",
        subtitle: "Retains active code references and decisions while trimming noise.",
        metricLabel: "Compression",
        metric: "3.4×",
        bullets: [
          "Pins recent turns and touched file diffs automatically",
          "Folds verbose build logs into compact summaries",
          "Evicts stale embeddings immediately on task switch",
        ],
      },
    ],
  },
} as const;

function MiniSparkline() {
  return (
    <svg viewBox="0 0 140 34" className="h-7 w-full text-foreground" fill="none" aria-hidden>
      <path
        d="M2 26 L22 22 L40 24 L58 14 L76 17 L98 9 L118 12 L138 6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeOpacity="0.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="138" cy="6" r="2.5" fill="currentColor" />
    </svg>
  );
}

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const t = COPY[locale];
  const [activeId, setActiveId] = useState<string | null>(null);

  const items: ExpandableBentoItem[] = useMemo(() => {
    const icons = [
      <Activity key="a" size={16} strokeWidth={1.7} />,
      <ShieldCheck key="s" size={16} strokeWidth={1.7} />,
      <Cpu key="c" size={16} strokeWidth={1.7} />,
    ];

    const list = compact ? t.items.slice(0, 2) : t.items;
    return list.map((entry, idx) => ({
      id: entry.id,
      badge: entry.badge,
      title: entry.title,
      subtitle: entry.subtitle,
      metricLabel: entry.metricLabel,
      metric: entry.metric,
      icon: icons[idx],
      preview: !compact && idx === 0 ? <MiniSparkline /> : undefined,
      details: (
        <ul className="space-y-2">
          {entry.bullets.map((line) => (
            <li key={line} className="flex items-start gap-2.5 text-[13px] text-muted-foreground">
              <span
                aria-hidden
                className="mt-1.5 size-1.5 shrink-0 rounded-full bg-foreground/55"
              />
              <span>{line}</span>
            </li>
          ))}
        </ul>
      ),
    }));
  }, [compact, t]);

  if (compact) {
    return (
      <ExpandableBentoCard
        items={items}
        columns={2}
        activeId={activeId}
        onActiveIdChange={setActiveId}
        closeLabel={t.closeLabel}
        className="max-w-[392px]"
      />
    );
  }

  return (
    <div className="flex w-full max-w-[660px] flex-col items-center gap-6">
      <ExpandableBentoCard
        items={items}
        columns={3}
        activeId={activeId}
        onActiveIdChange={setActiveId}
        closeLabel={t.closeLabel}
      />

      <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label={t.inspectLabel}>
        {t.items.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => setActiveId(entry.id)}
            className="h-8 cursor-pointer rounded-full border border-border/80 bg-card px-3.5 text-[13px] font-medium text-foreground transition-[background-color,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] motion-reduce:active:scale-100"
          >
            {entry.title}
          </button>
        ))}
      </div>
    </div>
  );
}
