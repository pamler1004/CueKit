import * as React from "react";
import { RotateCw } from "lucide-react";
import type { CueDemoProps } from "../../schema";
import {
  ProcessingVeilCard,
  type ProcessingVeilRow,
  type VeilStatus,
} from "./index";

const STATUSES: VeilStatus[] = ["idle", "verifying", "committing", "done"];

const COPY = {
  zh: {
    title: "发布生产推理路由",
    badge: "prod-cn-02",
    rows: [
      { label: "目标策略", value: "v4.8 · 灰度 25%", mono: true },
      { label: "影响范围", value: "12 个工具调用节点" },
      { label: "回滚窗口", value: "< 15s 自动保护", mono: true },
    ] as ProcessingVeilRow[],
    labels: {
      confirm: "确认发布",
      cancel: "取消",
      reset: "返回摘要",
      verifying: "正在校验执行边界…",
      committing: "正在提交路由变更…",
      doneTitle: "生产路由已生效",
      doneSubtitle: "变更凭证已写入审计日志。",
      referenceLabel: "回执编号",
      timestampLabel: "生效时间",
    },
    statusNames: {
      idle: "待确认",
      verifying: "校验中",
      committing: "提交中",
      done: "已回执",
    },
    replay: "播放完整流程",
  },
  en: {
    title: "Deploy inference route",
    badge: "prod-us-02",
    rows: [
      { label: "Target policy", value: "v4.8 · 25% canary", mono: true },
      { label: "Scope", value: "12 tool execution nodes" },
      { label: "Rollback guard", value: "< 15s auto-revert", mono: true },
    ] as ProcessingVeilRow[],
    labels: {
      confirm: "Confirm deploy",
      cancel: "Cancel",
      reset: "Reset card",
      verifying: "Verifying execution guardrails…",
      committing: "Committing route changes…",
      doneTitle: "Route deployed",
      doneSubtitle: "Verified receipt stored in audit trail.",
      referenceLabel: "Receipt ID",
      timestampLabel: "Verified at",
    },
    statusNames: {
      idle: "Idle",
      verifying: "Verifying",
      committing: "Committing",
      done: "Done",
    },
    replay: "Play full sequence",
  },
} as const;

export default function ProcessingVeilCardDemo({
  compact = false,
  locale = "zh",
}: CueDemoProps) {
  const t = COPY[locale];
  const [status, setStatus] = React.useState<VeilStatus>("idle");
  const timersRef = React.useRef<number[]>([]);

  const clearTimers = React.useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  React.useEffect(() => clearTimers, [clearTimers]);

  const runSequence = React.useCallback(() => {
    clearTimers();
    setStatus("verifying");
    timersRef.current.push(
      window.setTimeout(() => setStatus("committing"), 1150),
      window.setTimeout(() => setStatus("done"), 2400),
    );
  }, [clearTimers]);

  const jumpTo = (next: VeilStatus) => {
    clearTimers();
    setStatus(next);
  };

  if (compact) {
    return (
      <ProcessingVeilCard
        title={t.title}
        badge={t.badge}
        rows={t.rows}
        labels={t.labels}
        referenceId="CK-8492-A"
        timestamp="14:28:06"
        dense
        className="max-w-[336px]"
      />
    );
  }

  return (
    <div className="flex w-full max-w-md min-w-0 flex-col items-center gap-4">
      <ProcessingVeilCard
        status={status}
        onStatusChange={setStatus}
        onConfirm={runSequence}
        onCancel={() => jumpTo("idle")}
        onReset={() => jumpTo("idle")}
        title={t.title}
        badge={t.badge}
        rows={t.rows}
        labels={t.labels}
        referenceId="CK-8492-A"
        timestamp="14:28:06"
      />

      <div className="flex flex-wrap items-center justify-center gap-2">
        {STATUSES.map((item) => {
          const active = status === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => jumpTo(item)}
              className={`h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96] ${
                active
                  ? "border-foreground bg-foreground font-medium text-background"
                  : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {t.statusNames[item]}
            </button>
          );
        })}

        <button
          type="button"
          onClick={runSequence}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]"
        >
          <RotateCw aria-hidden="true" className="size-3.5" />
          <span>{t.replay}</span>
        </button>
      </div>
    </div>
  );
}
