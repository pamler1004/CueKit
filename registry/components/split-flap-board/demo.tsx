import * as React from "react";
import { SplitFlapBoard, type SplitFlapSize } from "./index";

const COPY = {
  zh: {
    presets: [
      { id: "brand", label: "展板标题", text: "CUEKIT 06" },
      { id: "ready", label: "帧率就绪", text: "状态 60FPS" },
      { id: "latency", label: "延迟遥测", text: "延迟 18MS" },
      { id: "deploy", label: "发布上线", text: "部署 已上线" },
    ],
    inputPlaceholder: "输入自定义中英文（最多 12 字）",
    sizeLabel: "尺寸",
    hint: "点击预设或输入自定义字符，机械翻页片逐格错峰翻转落位",
    compactAria: "点击切换机械翻页牌内容",
  },
  en: {
    presets: [
      { id: "brand", label: "Gallery ID", text: "CUEKIT 06" },
      { id: "ready", label: "Frame Ready", text: "READY 60FPS" },
      { id: "latency", label: "Latency", text: "LATENCY 18MS" },
      { id: "deploy", label: "Release", text: "DEPLOY LIVE" },
    ],
    inputPlaceholder: "Type custom text (up to 12 chars)",
    sizeLabel: "Size",
    hint: "Pick a preset or type custom characters to trigger the staggered mechanical flap cascade",
    compactAria: "Click to cycle split-flap board message",
  },
} as const;

const SIZES: readonly SplitFlapSize[] = ["sm", "md", "lg"] as const;

export default function SplitFlapBoardDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [presetIndex, setPresetIndex] = React.useState(0);
  const [customText, setCustomText] = React.useState<string>(t.presets[0].text);
  const [size, setSize] = React.useState<SplitFlapSize>("md");

  // Sync displayed preset when locale toggles
  React.useEffect(() => {
    setCustomText(COPY[locale].presets[presetIndex]?.text ?? COPY[locale].presets[0].text);
  }, [locale, presetIndex]);

  if (compact) {
    const compactText = t.presets[presetIndex % t.presets.length].text;
    return (
      <div className="flex w-full items-center justify-center px-3">
        <button
          type="button"
          aria-label={t.compactAria}
          onClick={() => setPresetIndex((idx) => (idx + 1) % t.presets.length)}
          className="cursor-pointer rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <SplitFlapBoard value={compactText} length={12} size="sm" align="center" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-6 px-4">
      <div className="flex min-h-[116px] w-full items-center justify-center overflow-x-auto py-2">
        <SplitFlapBoard
          value={customText}
          length={size === "lg" ? 10 : 12}
          size={size}
          align="center"
        />
      </div>

      <p className="text-center text-[12.5px] text-muted-foreground">{t.hint}</p>

      <div className="flex w-full max-w-lg flex-col items-center gap-3">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {t.presets.map((preset, idx) => {
            const active = customText === preset.text;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setPresetIndex(idx);
                  setCustomText(preset.text);
                }}
                className={[
                  "h-8 cursor-pointer rounded-full px-3.5 text-[13px] transition-colors active:scale-[0.96]",
                  active
                    ? "bg-foreground text-background"
                    : "bg-card text-foreground ring-1 ring-inset ring-border hover:bg-muted",
                ].join(" ")}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="flex w-full flex-wrap items-center justify-center gap-2">
          <input
            type="text"
            value={customText}
            maxLength={12}
            onChange={(e) => setCustomText(e.target.value.toUpperCase())}
            placeholder={t.inputPlaceholder}
            aria-label={t.inputPlaceholder}
            className="h-8 w-56 rounded-full bg-card px-3.5 font-mono text-[13px] text-foreground ring-1 ring-inset ring-border placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring"
          />

          <div className="inline-flex items-center gap-1 rounded-full bg-muted/60 p-0.5 ring-1 ring-inset ring-foreground/[0.06]">
            {SIZES.map((s) => {
              const active = size === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={[
                    "h-7 cursor-pointer rounded-full px-3 font-mono text-[12px] uppercase transition-colors",
                    active
                      ? "bg-foreground text-background"
                      : "text-muted-foreground hover:text-foreground",
                  ].join(" ")}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
