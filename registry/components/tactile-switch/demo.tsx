import * as React from "react";
import { TactileSwitch } from "./index";

const COPY = {
  zh: {
    thinking: "深度思考模式",
    thinkingHint: "回答前自动拆解推理步骤",
    thinkingPlay: "按住滑块片刻再松手，感受阻尼拉伸与回弹就位",
    search: "实时联网检索",
    searchHint: "需要时自动补充最新公开资料",
    searchPlay: "受控状态可与表单或设置面板直接联动",
    sizes: "三种尺寸",
    sizeNames: { sm: "小号开关", md: "中号开关", lg: "大号开关", disabled: "已禁用开关" },
  },
  en: {
    thinking: "Deep thinking",
    thinkingHint: "Breaks down reasoning steps before answering",
    thinkingPlay: "Press and hold the thumb, then release to feel the damped stretch",
    search: "Live web search",
    searchHint: "Pulls in fresh public sources when needed",
    searchPlay: "Controlled state wires straight into forms and settings panels",
    sizes: "Sizes",
    sizeNames: { sm: "Small switch", md: "Medium switch", lg: "Large switch", disabled: "Disabled switch" },
  },
} as const;

export default function TactileSwitchDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const [thinking, setThinking] = React.useState(true);
  const [webSearch, setWebSearch] = React.useState(false);

  if (compact) {
    return (
      <div className="flex w-full max-w-[380px] flex-col gap-3">
        <TactileSwitch checked={thinking} onCheckedChange={setThinking} label={t.thinking} description={t.thinkingHint} />
        <TactileSwitch checked={webSearch} onCheckedChange={setWebSearch} label={t.search} description={t.searchHint} />
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5">
      <div className="w-full space-y-3">
        <TactileSwitch checked={thinking} onCheckedChange={setThinking} label={t.thinking} description={t.thinkingPlay} />
        <TactileSwitch checked={webSearch} onCheckedChange={setWebSearch} label={t.search} description={t.searchPlay} />
      </div>

      <div className="flex max-w-full flex-wrap items-center justify-center gap-3 rounded-2xl border border-border/70 bg-card px-3.5 py-2.5 sm:gap-5 sm:rounded-full sm:px-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
        <span className="text-[13px] text-muted-foreground">{t.sizes}</span>
        <TactileSwitch size="sm" defaultChecked ariaLabel={t.sizeNames.sm} />
        <TactileSwitch size="md" defaultChecked ariaLabel={t.sizeNames.md} />
        <TactileSwitch size="lg" defaultChecked ariaLabel={t.sizeNames.lg} />
        <TactileSwitch size="md" disabled ariaLabel={t.sizeNames.disabled} />
      </div>
    </div>
  );
}
