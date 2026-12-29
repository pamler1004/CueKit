import * as React from "react";
import { RotateCcw } from "lucide-react";
import { HoldToConfirm, type HoldToConfirmVariant } from "./index";

const COPY = {
  zh: {
    compactLabel: "长按删除当前会话",
    compactHolding: "继续按住以确认…",
    compactConfirmed: "会话已清除",
    labels: {
      neutral: {
        idle: "长按发布至生产环境",
        holding: "继续按住完成校验…",
        confirmed: "已发布上线",
      },
      danger: {
        idle: "长按永久删除工作区",
        holding: "即将执行删除…",
        confirmed: "工作区已删除",
      },
    },
    variants: {
      neutral: "中性 Neutral",
      danger: "危险 Danger",
    },
    hint: "按住按钮或聚焦后长按 Space / Enter，提前松手将平滑回弹",
    reset: "重置状态",
    statusIdle: "待确认",
    statusCancelled: "已回弹取消",
    statusConfirmed: "已确认",
  },
  en: {
    compactLabel: "Hold to delete session",
    compactHolding: "Keep holding...",
    compactConfirmed: "Session cleared",
    labels: {
      neutral: {
        idle: "Hold to deploy release",
        holding: "Keep holding to deploy...",
        confirmed: "Release deployed",
      },
      danger: {
        idle: "Hold to delete workspace",
        holding: "Deleting workspace...",
        confirmed: "Workspace deleted",
      },
    },
    variants: {
      neutral: "Neutral",
      danger: "Danger",
    },
    hint: "Press and hold or focus and hold Space / Enter; releasing early springs back",
    reset: "Reset",
    statusIdle: "Ready",
    statusCancelled: "Rolled back",
    statusConfirmed: "Confirmed",
  },
} as const;

const DURATIONS = [800, 1200, 2000] as const;

export default function HoldToConfirmDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [variant, setVariant] = React.useState<HoldToConfirmVariant>("danger");
  const [durationMs, setDurationMs] = React.useState<number>(1200);
  const [confirmed, setConfirmed] = React.useState(false);
  const [status, setStatus] = React.useState<"idle" | "cancelled" | "confirmed">("idle");
  const [confirmCount, setConfirmCount] = React.useState(0);

  if (compact) {
    return (
      <div className="flex items-center justify-center">
        <HoldToConfirm
          variant="danger"
          durationMs={1200}
          resetDelayMs={2200}
          label={t.compactLabel}
          holdingLabel={t.compactHolding}
          confirmedLabel={t.compactConfirmed}
        />
      </div>
    );
  }

  const textSet = t.labels[variant];
  const statusLabel =
    status === "confirmed"
      ? t.statusConfirmed
      : status === "cancelled"
        ? t.statusCancelled
        : t.statusIdle;

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-6 px-4">
      <div className="flex min-h-[120px] w-full flex-col items-center justify-center gap-3">
        <HoldToConfirm
          variant={variant}
          durationMs={durationMs}
          confirmed={confirmed}
          onConfirmedChange={setConfirmed}
          label={textSet.idle}
          holdingLabel={textSet.holding}
          confirmedLabel={textSet.confirmed}
          onConfirm={() => {
            setStatus("confirmed");
            setConfirmCount((c) => c + 1);
          }}
          onCancel={() => {
            setStatus("cancelled");
          }}
        />
        <div className="flex items-center gap-2 font-mono text-[12px] tabular-nums text-muted-foreground">
          <span>{statusLabel}</span>
          <span>·</span>
          <span>{durationMs}ms</span>
          <span>·</span>
          <span>#{confirmCount}</span>
        </div>
      </div>

      <p className="text-center text-[12.5px] text-muted-foreground">{t.hint}</p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {(["neutral", "danger"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              setVariant(item);
              setConfirmed(false);
              setStatus("idle");
            }}
            className={[
              "h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors",
              variant === item
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-foreground hover:bg-muted",
            ].join(" ")}
          >
            {t.variants[item]}
          </button>
        ))}

        {DURATIONS.map((ms) => (
          <button
            key={ms}
            type="button"
            onClick={() => setDurationMs(ms)}
            className={[
              "h-8 cursor-pointer rounded-full border px-3.5 font-mono text-[13px] tabular-nums transition-colors",
              durationMs === ms
                ? "border-border bg-muted text-foreground ring-1 ring-inset ring-border/70"
                : "border-border/70 bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            ].join(" ")}
          >
            {ms}ms
          </button>
        ))}

        <button
          type="button"
          onClick={() => {
            setConfirmed(false);
            setStatus("idle");
          }}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3.5" />
          <span>{t.reset}</span>
        </button>
      </div>
    </div>
  );
}
