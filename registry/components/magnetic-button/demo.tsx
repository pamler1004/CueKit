import * as React from "react";
import { ArrowUpRight, Sparkles } from "lucide-react";
import { MagneticButton, type MagneticButtonVariant } from "./index";

const COPY = {
  zh: {
    primary: "启动工作流",
    secondary: "查看文档",
    hint: "将指针缓缓靠近按钮外围，感受弹簧磁吸场与 0.4× 内层视差",
    variants: {
      solid: "实心 Solid",
      outline: "描边 Outline",
      ghost: "极简 Ghost",
    },
    strengths: [
      { id: "subtle", label: "轻阻尼", strength: 0.18, maxOffset: 8, proximity: 36 },
      { id: "balanced", label: "标准", strength: 0.28, maxOffset: 12, proximity: 48 },
      { id: "strong", label: "强磁吸", strength: 0.4, maxOffset: 16, proximity: 64 },
    ],
    showField: "显示感应场",
    clicks: "触发次数",
  },
  en: {
    primary: "Launch workflow",
    secondary: "Read docs",
    hint: "Approach the button edge to feel the proximity spring field and 0.4x inner parallax",
    variants: {
      solid: "Solid",
      outline: "Outline",
      ghost: "Ghost",
    },
    strengths: [
      { id: "subtle", label: "Subtle", strength: 0.18, maxOffset: 8, proximity: 36 },
      { id: "balanced", label: "Balanced", strength: 0.28, maxOffset: 12, proximity: 48 },
      { id: "strong", label: "Strong", strength: 0.4, maxOffset: 16, proximity: 64 },
    ],
    showField: "Show field",
    clicks: "Triggers",
  },
} as const;

export default function MagneticButtonDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [variant, setVariant] = React.useState<MagneticButtonVariant>("solid");
  const [strengthIndex, setStrengthIndex] = React.useState(1);
  const [showField, setShowField] = React.useState(true);
  const [clicks, setClicks] = React.useState(0);

  if (compact) {
    return (
      <div className="flex items-center justify-center gap-4">
        <MagneticButton variant="solid" size="md">
          <Sparkles className="size-3.5" />
          <span>{t.primary}</span>
        </MagneticButton>
        <MagneticButton variant="outline" size="md">
          <span>{t.secondary}</span>
          <ArrowUpRight className="size-3.5" />
        </MagneticButton>
      </div>
    );
  }

  const preset = t.strengths[strengthIndex];

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-6 px-4">
      <div className="relative flex min-h-[156px] w-full items-center justify-center">
        {showField && (
          <div
            aria-hidden="true"
            style={{
              padding: `${preset.proximity}px`,
            }}
            className="pointer-events-none absolute flex items-center justify-center rounded-full border border-dashed border-border/80 transition-all duration-200"
          >
            <div className="h-11 w-44 rounded-full opacity-0" />
          </div>
        )}

        <MagneticButton
          variant={variant}
          size="lg"
          strength={preset.strength}
          maxOffset={preset.maxOffset}
          proximity={preset.proximity}
          onClick={() => setClicks((c) => c + 1)}
        >
          <Sparkles className="size-4" />
          <span>{t.primary}</span>
          <ArrowUpRight className="size-4" />
        </MagneticButton>
      </div>

      <div className="flex flex-col items-center gap-3">
        <p className="text-center text-[12.5px] text-muted-foreground">{t.hint}</p>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {(["solid", "outline", "ghost"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setVariant(item)}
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
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          {t.strengths.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setStrengthIndex(idx)}
              className={[
                "h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors",
                strengthIndex === idx
                  ? "border-border bg-muted text-foreground ring-1 ring-inset ring-border/70"
                  : "border-border/70 bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground",
              ].join(" ")}
            >
              {item.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setShowField((prev) => !prev)}
            aria-pressed={showField}
            className={[
              "h-8 cursor-pointer rounded-full border px-3.5 text-[13px] transition-colors",
              showField
                ? "border-border bg-muted text-foreground ring-1 ring-inset ring-border/70"
                : "border-border/70 bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            ].join(" ")}
          >
            {t.showField}
          </button>

          <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border/70 bg-card px-3.5 text-[12.5px] text-muted-foreground">
            <span>{t.clicks}</span>
            <span className="font-mono font-medium tabular-nums text-foreground">{clicks}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
