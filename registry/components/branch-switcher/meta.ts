import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "branch-switcher",
  componentName: "BranchSwitcher",
  category: "ai-composer",
  name: { zh: "回答分支切换器", en: "Branch Switcher" },
  description: {
    zh: "用方向键逐版比较回答，查看模型与用量，跳转历史版本或生成新分支。",
    en: "Compare response versions with arrow keys, jump through history or generate another branch.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { BranchSwitcher } from "@/components/cuekit/branch-switcher";

export function Example() {
  return (
    <BranchSwitcher
      defaultBranches={[
        { id: "a", model: "Opus 5.5", timestamp: "09:24", tokens: 38,
          summary: "First draft", text: "Keep the draft until delivery is confirmed." },
        { id: "b", model: "GPT-5", timestamp: "09:25", tokens: 26,
          summary: "Revision", text: "Save a local draft before sending." },
      ]}
      onValueChange={id => console.log(id)}
    />
  );
}`,
  recreationPrompt: `Build a standalone BranchSwitcher in React, Tailwind CSS v4, Motion and Lucide.
Crossfade responses with directional slides and animate measured height without scaling text.
Display model, timestamp, tokens and a branch counter with arrow key navigation.
Offer a keyboard history list and an optional asynchronous generation callback that appends and selects a unique branch.
Use neutral semantic surfaces, inset hairlines, tabular monospace numbers and fast damped springs.
Provide controlled and uncontrolled state, localized accessible labels, reduced motion and keyboard focus.`,
  props: [
    {
      name: "branches", type: "ResponseBranch[]",
      description: { zh: "受控回答列表，分支标识应唯一。", en: "Controlled list with unique branch IDs." },
    },
    {
      name: "defaultBranches", type: "ResponseBranch[]",
      description: { zh: "初始回答列表。", en: "Initial responses." },
    },
    {
      name: "onBranchesChange", type: "(branches: ResponseBranch[]) => void",
      description: { zh: "生成完成后返回完整列表。", en: "Receives the full list after generation." },
    },
    {
      name: "value", type: "string",
      description: { zh: "受控的当前分支标识。", en: "Controlled branch ID." },
    },
    {
      name: "defaultValue", type: "string",
      description: { zh: "初始分支标识。", en: "Initial branch ID." },
    },
    {
      name: "onValueChange", type: "(id: string) => void",
      description: { zh: "导航或生成新分支时调用。", en: "Receives the selected or newly created ID." },
    },
    {
      name: "onGenerate", type: "(current: ResponseBranch | undefined, signal: AbortSignal) => ResponseBranch | Promise<ResponseBranch>",
      description: { zh: "提供生成回调后显示新分支按钮。", en: "Supply a generator to enable the new branch action." },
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
    useCases: ["对比多次生成的回答", "跳转至历史版本", "Compare alternate AI responses and regenerate a reply"],
    searchTerms: ["AI", "chat", "branch switcher", "version history", "regenerate", "response variants", "重新生成", "分支切换", "回答版本", "历史记录", "多轮对话"],
    visualTags: ["neutral", "crossfade", "directional", "card", "dark-light"],
    interactions: ["keyboard", "navigate", "history", "regenerate", "append", "jump"],
    caveat: "仅展示同级分支，生成与持久化由宿主处理。演示模拟生成。 Flat sibling branches only. The host supplies generation and persistence. Demo generation is simulated.",
  },
  stageHeight: 380,
};
