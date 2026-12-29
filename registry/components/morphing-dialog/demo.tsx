import { useState } from "react";
import { ArrowUpRight, Cpu, KeyRound, ShieldCheck } from "lucide-react";
import { MorphingDialog } from "./index";

const COPY = {
  zh: {
    compactCard: {
      badge: "运行配置",
      title: "推理参数快照",
      subtitle: "点击从此卡片原位展开弹窗",
      metricLabel: "上下文窗口",
      metric: "128k",
      dialogDesc: "直接从触发矩形平滑形变至居中浮层，关闭时以阻尼弹簧回到原位。",
      rows: [
        { label: "采样温度", value: "0.35" },
        { label: "最大输出", value: "4,096 tok" },
        { label: "工具路由", value: "Auto" },
      ],
      cancel: "取消",
      confirm: "应用配置",
      closeLabel: "关闭弹窗",
    },
    pillTrigger: {
      button: "查看权限凭证",
      badge: "安全审计",
      title: "工作区凭证概览",
      desc: "由右上或任意位置的胶囊按钮展开，内部文字零拉伸失真。",
      body: "当前仅授予只读工具权限，外部网络与写入操作均需显式确认。",
      tag: "只读沙箱已启用",
      done: "知道了",
    },
    programmatic: "受控打开弹窗",
    savedBanner: "配置已应用",
  },
  en: {
    compactCard: {
      badge: "Runtime",
      title: "Inference Snapshot",
      subtitle: "Click to morph directly from this card",
      metricLabel: "Context",
      metric: "128k",
      dialogDesc:
        "Expands from the trigger rectangle to a centered frosted modal without text warping, then springs back on close.",
      rows: [
        { label: "Temperature", value: "0.35" },
        { label: "Max tokens", value: "4,096 tok" },
        { label: "Tool routing", value: "Auto" },
      ],
      cancel: "Cancel",
      confirm: "Apply config",
      closeLabel: "Close dialog",
    },
    pillTrigger: {
      button: "Inspect credentials",
      badge: "Security",
      title: "Workspace Scope",
      desc: "Morphs smoothly from any trigger shape or screen corner with zero font distortion.",
      body: "Read-only tool permissions are active. Network and write operations require explicit approval.",
      tag: "Read-only sandbox active",
      done: "Done",
    },
    programmatic: "Open controlled",
    savedBanner: "Configuration applied",
  },
} as const;

const controlBtn =
  "h-8 cursor-pointer rounded-full border border-border/80 bg-card px-3.5 text-[13px] text-foreground transition-[background-color,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";

export default function Demo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [configOpen, setConfigOpen] = useState(false);
  const [appliedCount, setAppliedCount] = useState(0);

  const cardDialog = (
    <MorphingDialog
      open={configOpen}
      onOpenChange={setConfigOpen}
      title={t.compactCard.title}
      description={t.compactCard.dialogDesc}
      closeLabel={t.compactCard.closeLabel}
      badge={
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
          <Cpu className="size-3" strokeWidth={1.75} />
          {t.compactCard.badge}
        </span>
      }
      triggerClassName="w-full max-w-[300px] rounded-2xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-foreground/20 hover:bg-muted/35"
      trigger={
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-md border border-border/80 bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              <Cpu className="size-3" strokeWidth={1.75} />
              {t.compactCard.badge}
            </span>
            <span className="inline-flex size-7 items-center justify-center rounded-lg border border-border/70 bg-background text-muted-foreground">
              <ArrowUpRight className="size-3.5" strokeWidth={1.75} />
            </span>
          </div>
          <div className="space-y-0.5">
            <div className="text-[14.5px] font-semibold tracking-tight text-foreground">
              {t.compactCard.title}
            </div>
            <div className="text-[12.5px] text-muted-foreground">
              {t.compactCard.subtitle}
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-border/70 pt-2.5 text-[12px]">
            <span className="text-muted-foreground">{t.compactCard.metricLabel}</span>
            <span className="font-mono font-medium text-foreground tabular-nums">
              {t.compactCard.metric}
            </span>
          </div>
        </div>
      }
      footer={
        <>
          <button
            type="button"
            onClick={() => setConfigOpen(false)}
            className={controlBtn}
          >
            {t.compactCard.cancel}
          </button>
          <button
            type="button"
            onClick={() => {
              setAppliedCount((c) => c + 1);
              setConfigOpen(false);
            }}
            className="h-8 cursor-pointer rounded-full bg-foreground px-3.5 text-[13px] font-medium text-background transition-[opacity,transform] duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]"
          >
            {t.compactCard.confirm}
          </button>
        </>
      }
    >
      <div className="space-y-2">
        {t.compactCard.rows.map((row) => (
          <div
            key={row.label}
            className="flex items-center justify-between rounded-xl border border-border/70 bg-muted/35 px-3.5 py-2.5 text-[13px]"
          >
            <span className="text-muted-foreground">{row.label}</span>
            <span className="font-mono font-medium text-foreground tabular-nums">
              {row.value}
            </span>
          </div>
        ))}
      </div>
    </MorphingDialog>
  );

  if (compact) {
    return (
      <div className="flex w-full items-center justify-center px-4">
        {cardDialog}
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-6 text-foreground">
      <div className="flex w-full flex-col items-center justify-center gap-4 sm:flex-row sm:items-stretch">
        {cardDialog}

        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border/80 bg-muted/20 p-4 sm:w-[200px]">
          <MorphingDialog
            title={t.pillTrigger.title}
            description={t.pillTrigger.desc}
            closeLabel={t.compactCard.closeLabel}
            badge={
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="size-3" strokeWidth={1.75} />
                {t.pillTrigger.badge}
              </span>
            }
            triggerClassName="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:bg-muted"
            trigger={
              <>
                <KeyRound className="size-3.5 text-muted-foreground" strokeWidth={1.75} />
                <span>{t.pillTrigger.button}</span>
              </>
            }
            maxWidth={400}
          >
            <div className="space-y-3">
              <p className="text-[13px] leading-relaxed text-muted-foreground">
                {t.pillTrigger.body}
              </p>
              <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-[12.5px] font-medium text-emerald-700 dark:text-emerald-300">
                <ShieldCheck className="size-4" strokeWidth={1.75} />
                <span>{t.pillTrigger.tag}</span>
              </div>
            </div>
          </MorphingDialog>

          {appliedCount > 0 && (
            <span className="font-mono text-[11.5px] text-emerald-600 tabular-nums dark:text-emerald-400">
              {t.savedBanner} ({appliedCount})
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setConfigOpen(true)}
          className={controlBtn}
        >
          {t.programmatic}
        </button>
      </div>
    </div>
  );
}
