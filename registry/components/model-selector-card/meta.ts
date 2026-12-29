import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "model-selector-card",
  componentName: "ModelSelectorCard",
  category: "ai-composer",
  name: { zh: "模型对比选择卡", en: "Model Selector Card" },
  description: {
    zh: "在下拉浮层或常开面板内，对照上下文窗口、能力标签和四档速度与智能评分选择模型。",
    en: "Choose a model from a dropdown or panel with context limits, capability chips and four-step speed and intelligence meters.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { ModelSelectorCard } from "@/components/cuekit/model-selector-card";

export function Example() {
  return (
    <ModelSelectorCard
      mode="panel"
      models={[
        { id: "opus", name: "Opus 5.5", tier: "Deep", context: "200K",
          speed: 2, intelligence: 4, capabilities: ["Vision", "Tools", "Reasoning"] },
        { id: "gemini", name: "Gemini 4", tier: "Balanced", context: "1M",
          speed: 3, intelligence: 3, capabilities: ["Vision", "Tools"] },
      ]}
      defaultValue="opus"
      onValueChange={id => console.log(id)}
    />
  );
}`,
  recreationPrompt: `Build a standalone ModelSelectorCard in React, Tailwind CSS v4, Motion and Lucide.
Use a single listbox in a popover or persistent panel. Show model names, reasoning tiers, capability chips and context sizes.
Render four-bar speed and intelligence meters. Move a small spring check between committed rows.
Use arrow keys to browse, Enter or Space to select and Escape to dismiss or reset the cursor.
Use neutral semantic surfaces, inset hairlines, tabular monospace numbers and fast damped springs.
Provide controlled and uncontrolled state, localized accessible labels, reduced motion and keyboard focus.`,
  props: [
    {
      name: "models", type: "ModelOption[]",
      description: { zh: "模型列表，包含能力、上下文及一至四档评分。", en: "Model data with capabilities, context and ratings from one to four." },
    },
    {
      name: "mode", type: "\"popover\" | \"panel\"",
      description: { zh: "下拉浮层或常开面板，默认浮层。", en: "Dropdown or persistent comparison panel. Defaults to popover." },
    },
    {
      name: "value", type: "string",
      description: { zh: "受控模型标识。", en: "Controlled model ID." },
    },
    {
      name: "defaultValue", type: "string",
      description: { zh: "初始模型标识，默认取首项。", en: "Initial ID, defaults to the first model." },
    },
    {
      name: "onValueChange", type: "(id: string) => void",
      description: { zh: "确认切换时返回新模型标识。", en: "Receives the committed model ID." },
    },
    {
      name: "locale", type: "\"zh\" | \"en\"",
      description: { zh: "内置界面语言，默认为中文。", en: "Built-in language, Chinese by default." },
    },
    {
      name: "labels", type: "Partial<typeof copy.en>",
      description: { zh: "覆盖界面和无障碍文案。", en: "Override individual strings and accessible labels." },
    },
    {
      name: "className", type: "string",
      description: { zh: "附加外层样式。", en: "Extra wrapper classes." },
    },
  ],
  discovery: {
    category: "input",
    useCases: ["聊天框内切换模型", "比较推理与上下文能力", "Pick a model from an AI workspace dropdown"],
    searchTerms: ["AI", "model selector", "model picker", "LLM", "comparison panel", "reasoning tier", "context window", "speed", "模型选择", "模型对比", "推理等级", "上下文窗口", "能力标签"],
    visualTags: ["neutral", "popover", "meter", "chips", "dark-light"],
    interactions: ["keyboard", "dropdown", "compare", "select", "escape"],
    caveat: "能力与评分均由宿主传入，示例数据不代表实测性能或官方参数。 Host-provided model data. Demo ratings and limits are illustrative, not benchmarks or official specifications.",
  },
  stageHeight: 460,
};
