import * as React from "react";
import { ModelSelectorCard, type ModelOption } from "./index";

const copy = {
  zh: {
    panel: "对比面板", popover: "下拉选择", tiers: ["深度", "均衡", "深度", "快速"],
    vision: "视觉", tools: "工具", reasoning: "推理", selected: "当前模型",
  },
  en: {
    panel: "Compare", popover: "Dropdown", tiers: ["Deep", "Balanced", "Deep", "Fast"],
    vision: "Vision", tools: "Tools", reasoning: "Reasoning", selected: "Selected model",
  },
};
const control = "h-8 cursor-pointer rounded-full px-3.5 text-[13px] transition duration-150 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-foreground aria-pressed:text-background motion-safe:active:scale-[0.96]";

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const labels = copy[locale];
  const [mode, setMode] = React.useState<"panel" | "popover">("panel");
  const [value, setValue] = React.useState("opus");
  const { vision, tools, reasoning, tiers } = labels;
  const models: ModelOption[] = [
    { id: "opus", name: "Opus 5.5", tier: tiers[0], context: "200K", speed: 2, intelligence: 4, capabilities: [vision, tools, reasoning] },
    { id: "gemini", name: "Gemini 4", tier: tiers[1], context: "1M", speed: 3, intelligence: 3, capabilities: [vision, tools] },
    { id: "gpt", name: "GPT-5", tier: tiers[2], context: "400K", speed: 3, intelligence: 4, capabilities: [tools, reasoning] },
    { id: "flash", name: "Gemini Flash", tier: tiers[3], context: "1M", speed: 4, intelligence: 2, capabilities: [vision, tools] },
  ];
  const card = <ModelSelectorCard locale={locale} models={compact ? models.slice(0, 3) : models} mode={compact ? "panel" : mode} value={value} onValueChange={setValue} />;
  if (compact) return <div inert className="flex w-full min-w-0 justify-center">{card}</div>;
  return <div className="flex w-full min-w-0 max-w-lg flex-col items-center gap-4">
    <div className="flex flex-wrap justify-center gap-2">
      {(["panel", "popover"] as const).map(item => <button key={item} type="button" className={control}
        aria-pressed={mode === item} onClick={() => setMode(item)}>{labels[item]}</button>)}
    </div>
    <div className={`w-full ${mode === "popover" ? "min-h-[324px]" : ""}`}>{card}</div>
    <p role="status" className="text-[13px] text-muted-foreground">
      {labels.selected} · <span className="font-mono tabular-nums">{models.find(model => model.id === value)?.name}</span>
    </p>
  </div>;
}
