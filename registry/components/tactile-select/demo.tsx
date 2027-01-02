import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { TactileSelect, type TactileSelectOption } from "./index";

const OPTIONS_ZH: readonly TactileSelectOption[] = [
  {
    value: "fast",
    label: "极速响应档",
    description: "低延迟检索与草稿补全",
    badge: "42ms",
    tone: "emerald",
  },
  {
    value: "balanced",
    label: "均衡推理档",
    description: "日常代码生成与多轮对话",
    badge: "180ms",
    tone: "sky",
  },
  {
    value: "deep",
    label: "深度思考档",
    description: "复杂架构规划与长链验证",
    badge: "640ms",
    tone: "amber",
  },
  {
    value: "offline",
    label: "本地离线模型",
    description: "当前工作区未挂载本地权重",
    badge: "未挂载",
    tone: "neutral",
    disabled: true,
  },
];

const OPTIONS_EN: readonly TactileSelectOption[] = [
  {
    value: "fast",
    label: "Fast Routing",
    description: "Low-latency retrieval & inline drafts",
    badge: "42ms",
    tone: "emerald",
  },
  {
    value: "balanced",
    label: "Balanced Reasoning",
    description: "Everyday coding & multi-turn threads",
    badge: "180ms",
    tone: "sky",
  },
  {
    value: "deep",
    label: "Deep Analysis",
    description: "Architecture planning & verification",
    badge: "640ms",
    tone: "amber",
  },
  {
    value: "offline",
    label: "Local Offline Weights",
    description: "Not mounted in current workspace",
    badge: "N/A",
    tone: "neutral",
    disabled: true,
  },
];

const COPY = {
  zh: {
    ariaLabel: "选择模型路由档位",
    placeholder: "选择路由策略",
    activeSlot: "已装填",
    currentLabel: "当前档位",
    hint: "选项嵌于凹槽卡位中，点选即轻弹装入顶栏触发器；支持方向键、Home/End、首字母检索与 Esc 焦点回位",
    withDesc: "显示说明",
    compactOpts: "仅标题",
  },
  en: {
    ariaLabel: "Select model routing tier",
    placeholder: "Choose routing tier",
    activeSlot: "Loaded",
    currentLabel: "Selected",
    hint: "Options rest in recessed slots and pop cleanly into the trigger; supports Arrow keys, Home/End, typeahead, and Escape focus return",
    withDesc: "With details",
    compactOpts: "Minimal",
  },
} as const;

export default function TactileSelectDemo({
  compact = false,
  locale = "zh",
}: CueDemoProps) {
  const t = COPY[locale];
  const baseOptions = locale === "zh" ? OPTIONS_ZH : OPTIONS_EN;
  const [value, setValue] = React.useState("balanced");
  const [showDesc, setShowDesc] = React.useState(true);

  const options = React.useMemo<readonly TactileSelectOption[]>(
    () =>
      showDesc
        ? baseOptions
        : baseOptions.map(({ description: _d, ...rest }) => rest),
    [baseOptions, showDesc]
  );

  if (compact) {
    return (
      <div className="flex w-full max-w-full min-w-0 items-start justify-center px-4 pt-6">
        <TactileSelect
          options={baseOptions.slice(0, 3)}
          value={value}
          onValueChange={setValue}
          placeholder={t.placeholder}
          ariaLabel={t.ariaLabel}
          activeSlotLabel={t.activeSlot}
          className="max-w-[264px]"
        />
      </div>
    );
  }

  const current = baseOptions.find((o) => o.value === value);

  return (
    <div className="flex w-full max-w-md min-w-0 flex-col items-center gap-5 px-4">
      <div className="flex min-h-[120px] w-full flex-col items-center justify-start gap-3 pt-2">
        <TactileSelect
          options={options}
          value={value}
          onValueChange={setValue}
          placeholder={t.placeholder}
          ariaLabel={t.ariaLabel}
          activeSlotLabel={t.activeSlot}
        />

        {current && (
          <div className="flex items-center gap-2 font-mono text-[12px] tabular-nums text-muted-foreground">
            <span>{t.currentLabel}:</span>
            <span className="text-foreground">{current.label}</span>
            {current.badge && <span>· {current.badge}</span>}
          </div>
        )}
      </div>

      <p className="text-center text-[12.5px] leading-relaxed text-muted-foreground">
        {t.hint}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {baseOptions
          .filter((o) => !o.disabled)
          .map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setValue(opt.value)}
                className={[
                  "h-8 cursor-pointer rounded-full px-3.5 text-[13px] transition-colors active:scale-[0.96]",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "bg-foreground text-background"
                    : "bg-card text-foreground ring-1 ring-inset ring-border hover:bg-muted",
                ].join(" ")}
              >
                {opt.label}
              </button>
            );
          })}

        <button
          type="button"
          onClick={() => setShowDesc((prev) => !prev)}
          className="h-8 cursor-pointer rounded-full bg-muted px-3.5 text-[13px] text-foreground ring-1 ring-inset ring-border/80 transition-colors hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
        >
          {showDesc ? t.withDesc : t.compactOpts}
        </button>
      </div>
    </div>
  );
}
