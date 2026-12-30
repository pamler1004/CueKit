import { useState } from "react";
import { HolographicTiltCard, type HolographicFoilVariant } from "./index";

const COPY = {
  zh: {
    eyebrow: "CueKit 典藏通行证",
    title: "创作者密钥 · 01",
    badge: "首批版",
    subtitle: "多层拉丝珠光与 3D 浮层视差，随指针平滑倾转并自动归位。",
    compactSubtitle: "拉丝珠光随光线变化。",
    footer: "本地离线签发",
    finishLabel: "材质镀层",
    finishes: [
      { id: "pearl" as const, label: "珠光银" },
      { id: "titanium" as const, label: "拉丝钛" },
      { id: "prism" as const, label: "微棱镜" },
    ],
    tiltLabel: "倾角上限",
    tilts: [
      { value: 2, label: "微倾 2°" },
      { value: 2.75, label: "均衡 2.75°" },
      { value: 3.5, label: "饱满 3.5°" },
    ],
    chipStatus: "已验证签名",
    tier: "TIER-01",
  },
  en: {
    eyebrow: "CueKit Edition Pass",
    title: "Founders Key · 01",
    badge: "Edition I",
    subtitle: "Brushed metallic foil and floating inner parallax layers that track your pointer.",
    compactSubtitle: "Brushed foil catches the light.",
    footer: "Offline signed pass",
    finishLabel: "Foil finish",
    finishes: [
      { id: "pearl" as const, label: "Pearl" },
      { id: "titanium" as const, label: "Titanium" },
      { id: "prism" as const, label: "Prism" },
    ],
    tiltLabel: "Tilt cap",
    tilts: [
      { value: 2, label: "Subtle 2°" },
      { value: 2.75, label: "Balanced 2.75°" },
      { value: 3.5, label: "Expressive 3.5°" },
    ],
    chipStatus: "Verified signature",
    tier: "TIER-01",
  },
} as const;

function FoilEmblem() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.4" />
      <polygon
        points="12,5 17.5,12 12,19 6.5,12"
        stroke="currentColor"
        strokeWidth="1.4"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <circle cx="12" cy="12" r="2" fill="currentColor" />
    </svg>
  );
}

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const t = COPY[locale];
  const [foilVariant, setFoilVariant] = useState<HolographicFoilVariant>("pearl");
  const [maxTilt, setMaxTilt] = useState<number>(2.75);

  const card = (
    <HolographicTiltCard
      eyebrow={compact ? undefined : t.eyebrow}
      title={t.title}
      badge={t.badge}
      subtitle={compact ? t.compactSubtitle : t.subtitle}
      emblem={<FoilEmblem />}
      serial="CK-2026-0418"
      footer={t.footer}
      foilVariant={foilVariant}
      maxTilt={maxTilt}
      className={compact ? "max-w-[316px]! [&>div]:p-3.5! sm:[&>div]:p-4!" : "max-w-[356px]"}
    >
      <div className="mt-3 flex items-center justify-between rounded-xl border border-border/70 bg-muted/45 px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-emerald-500" aria-hidden />
          <span className="text-[11px] font-medium text-foreground/85">{t.chipStatus}</span>
        </div>
        <span className="font-mono text-[11px] tabular-nums text-muted-foreground">{t.tier}</span>
      </div>
    </HolographicTiltCard>
  );

  if (compact) return card;

  return (
    <div className="flex w-full max-w-[480px] flex-col items-center gap-6">
      {card}

      <div className="flex flex-wrap items-center justify-center gap-3">
        <div className="flex items-center gap-1.5" role="group" aria-label={t.finishLabel}>
          {t.finishes.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={foilVariant === item.id}
              onClick={() => setFoilVariant(item.id)}
              className="h-8 cursor-pointer rounded-full border border-border/80 bg-card px-3.5 text-[13px] font-medium text-foreground transition-[background-color,color,border-color,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background motion-reduce:active:scale-100"
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5" role="group" aria-label={t.tiltLabel}>
          {t.tilts.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={maxTilt === item.value}
              onClick={() => setMaxTilt(item.value)}
              className="h-8 cursor-pointer rounded-full border border-border/80 bg-card px-3.5 font-mono text-[13px] tabular-nums text-foreground transition-[background-color,color,border-color,transform] duration-150 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background motion-reduce:active:scale-100"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
