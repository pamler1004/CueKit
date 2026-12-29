import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "selection-ai-toolbar",
  componentName: "SelectionAiToolbar",
  category: "ai-composer",
  name: { zh: "划词改写工具栏", en: "Selection AI Toolbar" },
  description: {
    zh: "框选正文或点选句子，在原位预览润色、精简、翻译和解释，决定采纳或撤回。",
    en: "Select a passage or pick a sentence, preview an inline rewrite and accept or revert the edit.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { SelectionAiToolbar } from "@/components/cuekit/selection-ai-toolbar";

export function Example() {
  return (
    <SelectionAiToolbar
      defaultValue="The team shipped the draft. Review it before Friday."
      onRewrite={async (action, text, signal) => {
        const response = await fetch("/api/rewrite", {
          method: "POST", body: JSON.stringify({ action, text }), signal,
        });
        if (!response.ok) throw new Error("Rewrite failed");
        return response.text();
      }}
    />
  );
}`,
  recreationPrompt: `Build a standalone SelectionAiToolbar in React, Tailwind CSS v4, Motion and Lucide.
Measure a native text range and float a toolbar above it, clamped to the article card.
Provide numbered sentence shortcuts and polish, shorten, translate and explain actions.
Animate a host-supplied replacement word by word. Commit only on accept. Revert or Escape cancels.
Use neutral semantic surfaces, inset hairlines, tabular monospace numbers and fast damped springs.
Provide controlled and uncontrolled state, localized accessible labels, reduced motion and keyboard focus.`,
  props: [
    {
      name: "value", type: "string",
      description: { zh: "受控正文。", en: "Controlled plain text." },
    },
    {
      name: "defaultValue", type: "string",
      description: { zh: "初始正文。", en: "Initial article text." },
    },
    {
      name: "defaultSentence", type: "number",
      description: { zh: "预选句子序号，从零开始，不改变浏览器选区。", en: "Initially highlight a zero-based sentence without changing browser selection." },
    },
    {
      name: "onValueChange", type: "(text: string) => void",
      description: { zh: "采纳后返回整篇正文。", en: "Receives the entire article after acceptance." },
    },
    {
      name: "onRewrite", type: "(action: RewriteAction, selection: string, signal: AbortSignal) => string | Promise<string>",
      description: { zh: "按操作和选区返回替换文本，支持取消。", en: "Return replacement text for a selection and action. Respect the abort signal." },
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
    useCases: ["选中文案后局部润色", "文档内翻译与解释", "Rewrite a selected passage without leaving the article"],
    searchTerms: ["AI", "text selection", "rewrite", "floating toolbar", "translate", "proofread", "shorten", "inline preview", "划词", "改写", "润色", "精简", "翻译", "解释", "选中文本"],
    visualTags: ["neutral", "editorial", "floating", "inline", "dark-light"],
    interactions: ["select", "keyboard", "rewrite", "stream", "accept", "revert", "escape"],
    caveat: "仅支持纯文本，宿主提供完整改写结果，组件逐词呈现。演示使用本地样例。 Plain text only. The host returns a complete rewrite for local word-by-word playback. The demo uses canned examples.",
  },
  stageHeight: 400,
};
