import { useState } from "react";
import { RotateCcw, Stamp } from "lucide-react";
import { PerforatedTicketCard } from "./index";

const COPY = {
  zh: {
    eyebrow: "CUEKIT · API 通行凭证",
    title: "实时推理优先配额",
    subtitle: "包含低延迟边缘路由与本地 Skill 离线索引校验。",
    redeemLabel: "立即核销",
    redeemedLabel: "已核销",
    stampText: "已核销",
    stampSubtext: "2026-12-29",
    metadata: [
      { label: "配额等级", value: "TIER 02" },
      { label: "有效期至", value: "2027.06" },
    ],
    layoutLabel: "票据方向",
    horizontal: "横向票根",
    vertical: "纵向票根",
    stampBtn: "盖章核销",
    resetBtn: "重置状态",
  },
  en: {
    eyebrow: "CUEKIT · API PASS",
    title: "Priority Inference Pass",
    subtitle: "Includes low-latency edge routing and offline Skill verification.",
    redeemLabel: "Validate",
    redeemedLabel: "Validated",
    stampText: "VERIFIED",
    stampSubtext: "2026-12-29",
    metadata: [
      { label: "QUOTA", value: "TIER 02" },
      { label: "VALID THRU", value: "2027.06" },
    ],
    layoutLabel: "Ticket orientation",
    horizontal: "Horizontal",
    vertical: "Vertical",
    stampBtn: "Stamp pass",
    resetBtn: "Reset",
  },
} as const;

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const t = COPY[locale];
  const [orientation, setOrientation] = useState<"horizontal" | "vertical">("horizontal");
  const [redeemed, setRedeemed] = useState(false);

  const ticket = (
    <PerforatedTicketCard
      eyebrow={t.eyebrow}
      title={t.title}
      subtitle={t.subtitle}
      serial="CK-8941-2026"
      metadata={t.metadata}
      orientation={compact ? "horizontal" : orientation}
      redeemed={redeemed}
      onRedeemedChange={setRedeemed}
      redeemLabel={t.redeemLabel}
      redeemedLabel={t.redeemedLabel}
      stampText={t.stampText}
      stampSubtext={t.stampSubtext}
      className={compact ? "max-w-[404px]" : ""}
    />
  );

  if (compact) return ticket;

  return (
    <div className="flex w-full max-w-[480px] flex-col items-center gap-6">
      {ticket}

      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="flex items-center gap-1.5" role="group" aria-label={t.layoutLabel}>
          <button
            type="button"
            aria-pressed={orientation === "horizontal"}
            onClick={() => setOrientation("horizontal")}
            className="h-8 cursor-pointer rounded-full border border-border/80 bg-card px-3.5 text-[13px] font-medium text-foreground transition-[background-color,color,border-color,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background motion-reduce:active:scale-100"
          >
            {t.horizontal}
          </button>
          <button
            type="button"
            aria-pressed={orientation === "vertical"}
            onClick={() => setOrientation("vertical")}
            className="h-8 cursor-pointer rounded-full border border-border/80 bg-card px-3.5 text-[13px] font-medium text-foreground transition-[background-color,color,border-color,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background motion-reduce:active:scale-100"
          >
            {t.vertical}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setRedeemed((prev) => !prev)}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border/80 bg-card px-3.5 text-[13px] font-medium text-foreground transition-[background-color,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] motion-reduce:active:scale-100"
        >
          {redeemed ? (
            <>
              <RotateCcw size={13} strokeWidth={1.7} />
              <span>{t.resetBtn}</span>
            </>
          ) : (
            <>
              <Stamp size={13} strokeWidth={1.8} />
              <span>{t.stampBtn}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
