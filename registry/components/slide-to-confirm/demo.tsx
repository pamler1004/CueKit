import * as React from "react";
import { RotateCcw } from "lucide-react";
import { SlideToConfirm, type SlideToConfirmVariant } from "./index";

const COPY = {
  zh: {
    compactLabel: "滑动确认发布",
    compactConfirmed: "已发布至生产环境",
    compactReset: "重置",
    labels: {
      neutral: {
        idle: "滑动确认发布",
        confirmed: "已部署至生产环境",
      },
      danger: {
        idle: "滑动销毁当前实例",
        confirmed: "实例已永久销毁",
      },
    },
    variants: {
      neutral: "中性 Neutral",
      danger: "危险 Danger",
    },
    reset: "重置轨道",
    statusIdle: "待滑动",
    statusConfirmed: "已锁定确认",
    hint: "拖至 92% 阻尼锁止点自动确认，提前松手回弹；支持键盘 Enter / Space / 方向键",
  },
  en: {
    compactLabel: "Slide to deploy",
    compactConfirmed: "Deployed live",
    compactReset: "Reset",
    labels: {
      neutral: {
        idle: "Slide to deploy",
        confirmed: "Deployed to production",
      },
      danger: {
        idle: "Slide to destroy cluster",
        confirmed: "Cluster destroyed",
      },
    },
    variants: {
      neutral: "Neutral",
      danger: "Danger",
    },
    reset: "Reset track",
    statusIdle: "Armed",
    statusConfirmed: "Confirmed",
    hint: "Drag past the 92% lock detent to confirm or release early to spring back; Enter, Space, and Arrow keys supported",
  },
} as const;

export default function SlideToConfirmDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [variant, setVariant] = React.useState<SlideToConfirmVariant>("neutral");
  const [confirmed, setConfirmed] = React.useState(false);
  const [confirmCount, setConfirmCount] = React.useState(0);

  if (compact) {
    return (
      <div className="flex w-full items-center justify-center px-4">
        <SlideToConfirm
          variant="neutral"
          label={t.compactLabel}
          confirmedLabel={t.compactConfirmed}
          resetLabel={t.compactReset}
          onReset={() => {}}
        />
      </div>
    );
  }

  const textSet = t.labels[variant];

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-6 px-4">
      <div className="flex min-h-[112px] w-full flex-col items-center justify-center gap-3">
        <SlideToConfirm
          variant={variant}
          confirmed={confirmed}
          onConfirmedChange={setConfirmed}
          label={textSet.idle}
          confirmedLabel={textSet.confirmed}
          resetLabel={t.compactReset}
          onConfirm={() => setConfirmCount((c) => c + 1)}
          onReset={() => setConfirmed(false)}
        />
        <div className="flex items-center gap-2 font-mono text-[12px] tabular-nums text-muted-foreground">
          <span
            className={[
              "size-1.5 rounded-full",
              confirmed
                ? variant === "danger"
                  ? "bg-rose-500"
                  : "bg-emerald-500"
                : "bg-foreground/30",
            ].join(" ")}
          />
          <span>{confirmed ? t.statusConfirmed : t.statusIdle}</span>
          <span>·</span>
          <span>92%</span>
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
            }}
            className={[
              "h-8 cursor-pointer rounded-full px-3.5 text-[13px] transition-colors active:scale-[0.96]",
              variant === item
                ? "bg-foreground text-background"
                : "bg-card text-foreground ring-1 ring-inset ring-border hover:bg-muted",
            ].join(" ")}
          >
            {t.variants[item]}
          </button>
        ))}

        <button
          type="button"
          onClick={() => setConfirmed(false)}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-card px-3.5 text-[13px] text-foreground ring-1 ring-inset ring-border transition-colors hover:bg-muted active:scale-[0.96]"
        >
          <RotateCcw className="size-3.5" />
          <span>{t.reset}</span>
        </button>
      </div>
    </div>
  );
}
