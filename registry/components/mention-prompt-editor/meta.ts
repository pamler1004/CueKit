import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "mention-prompt-editor",
  componentName: "MentionPromptEditor",
  category: "ai-composer",
  name: { zh: "上下文引用编辑器", en: "Mention Prompt Editor" },
  description: {
    zh: "按 @ 搜索文件或文档，行内标记引用，查看上下文用量后选择模型发送。",
    en: "Reference files inline with @, track the context budget and choose a model before sending.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { MentionPromptEditor } from "@/components/cuekit/mention-prompt-editor";

export function Example() {
  return (
    <MentionPromptEditor
      items={[{ id: "spec", name: "Design.md", kind: "doc", tokens: 5200 }]}
      defaultValue="Review @Design.md "
      defaultContext={[{ id: "spec", name: "Design.md", kind: "doc", tokens: 5200 }]}
      onSubmit={({ prompt, context, model }) => console.log(prompt, context, model)}
    />
  );
}`,
  recreationPrompt: `Build a standalone MentionPromptEditor in React, Tailwind CSS v4, Motion and Lucide.
Mirror a native textarea to highlight known @references. Filter a keyboard listbox at the caret.
Insert a selection without discarding surrounding text, attach it once and show removable file chips.
Add a native file picker, token estimate, model selector and Enter to send with Shift+Enter for line breaks.
Use neutral semantic surfaces, inset hairlines, tabular monospace numbers and fast damped springs.
Provide controlled and uncontrolled state, localized accessible labels, reduced motion and keyboard focus.`,
  props: [
    {
      name: "items", type: "MentionItem[]",
      description: { zh: "可引用的文件和文档，使用唯一标识及稳定名称。", en: "Available files and docs with unique IDs and stable names." },
    },
    {
      name: "value", type: "string",
      description: { zh: "受控提示词。", en: "Controlled prompt text." },
    },
    {
      name: "defaultValue", type: "string",
      description: { zh: "初始提示词。", en: "Initial prompt text." },
    },
    {
      name: "onValueChange", type: "(value: string) => void",
      description: { zh: "编辑、插入引用或发送清空时调用。", en: "Runs on edit, insertion and clearing after submit." },
    },
    {
      name: "context", type: "MentionItem[]",
      description: { zh: "受控的上下文列表。", en: "Controlled attached context." },
    },
    {
      name: "defaultContext", type: "MentionItem[]",
      description: { zh: "初始上下文。", en: "Initially attached items." },
    },
    {
      name: "onContextChange", type: "(items: MentionItem[]) => void",
      description: { zh: "添加、引用或移除文件时调用。", en: "Receives the next set of attached items." },
    },
    {
      name: "models", type: "string[]",
      description: { zh: "可选的模型名称。", en: "Available model names." },
    },
    {
      name: "model", type: "string",
      description: { zh: "受控的当前模型。", en: "Controlled model name." },
    },
    {
      name: "defaultModel", type: "string",
      description: { zh: "初始模型，默认取第一项。", en: "Initial model, defaults to the first option." },
    },
    {
      name: "onModelChange", type: "(model: string) => void",
      description: { zh: "切换模型时调用。", en: "Receives the selected model." },
    },
    {
      name: "tokenLimit", type: "number",
      description: { zh: "上下文预算，默认 200000，超出时禁用发送。", en: "Estimated budget, defaults to 200000. Exceeding it disables submit." },
    },
    {
      name: "onSubmit", type: "(payload: MentionPayload) => void",
      description: { zh: "发送提示词、上下文和所选模型。", en: "Receives the prompt, attached context and model." },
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
    useCases: ["编程助手引用项目文件", "文档问答与上下文管理", "Reference project files in an AI chat composer"],
    searchTerms: ["AI", "@", "mention", "prompt editor", "file autocomplete", "token budget", "context chips", "model picker", "引用", "上下文", "提示词", "文件补全", "模型切换"],
    visualTags: ["neutral", "inline", "chips", "editor", "dark-light"],
    interactions: ["type", "keyboard", "mention", "autocomplete", "attach", "remove", "submit"],
    caveat: "输入与本地附件按长度估算用量，移除附件保留正文。宿主负责上传和推理。 Estimates text and file costs. Removing a file leaves its text intact. The host handles uploads and inference.",
  },
  stageHeight: 380,
};
