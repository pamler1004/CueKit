import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "prompt-composer",
  componentName: "PromptComposer",
  category: "ai-composer",
  name: {
    zh: "智能 Prompt 输入框",
    en: "Prompt Composer",
  },
  description: {
    zh: "拖入附件，按 / 选择快捷指令，在快速、思考与联网模式间切换，随时发送或停止生成。",
    en: "Drop files, choose slash commands, switch modes and send or interrupt a response from a single composer.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { PromptComposer } from "@/components/cuekit/prompt-composer";

export function Example() {
  return (
    <PromptComposer
      placeholder="描述你想做的界面或微交互..."
      onSubmit={({ prompt, mode, attachments }) => {
        console.log({ prompt, mode, attachments });
      }}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named PromptComposer.
Requirements:
- Rounded neutral container (rounded-2xl) with smooth focus ring elevation.
- Auto-sizing textarea supporting Enter to submit (Shift+Enter for newline).
- Mode selector with Framer Motion shared layoutId spring pill indicator ("fast" | "reason" | "search").
- Support native file selection, a drop target and spring-animated removable attachment chips.
- Provide bilingual labels and a keyboard-accessible slash command list for /think, /search, /code and /summarize.
- Support controlled and uncontrolled text, mode and attachment APIs.
- Action button smoothly morphs between circular Send icon and Square Stop icon when isGenerating is true.
- Full light/dark support via semantic CSS variables and prefers-reduced-motion awareness.`,
  props: [
    {
      name: "locale", type: '"zh" | "en"',
      description: { zh: "内置界面语言，默认中文", en: "Built-in UI language. Defaults to Chinese." },
    },
    {
      name: "labels", type: "ComposerLabels",
      description: { zh: "按需覆盖文案与无障碍标签", en: "Override individual strings and accessible labels." },
    },
    {
      name: "value", type: "string",
      description: { zh: "受控文本", en: "Controlled prompt text." },
    },
    {
      name: "defaultValue", type: "string",
      description: { zh: "非受控初始文本", en: "Initial uncontrolled prompt." },
    },
    {
      name: "onValueChange", type: "(value: string) => void",
      description: { zh: "输入、选择指令或提交清空时调用", en: "Text changes, command insertion and clearing on submit." },
    },
    {
      name: "mode", type: "ComposerMode",
      description: { zh: "受控模式，支持 fast、reason 和 search", en: "Controlled fast, reason or search mode." },
    },
    {
      name: "defaultMode", type: "ComposerMode",
      description: { zh: "初始模式，默认 reason", en: "Initial mode. Defaults to reason." },
    },
    {
      name: "onModeChange", type: "(mode: ComposerMode) => void",
      description: { zh: "请求切换模式时调用", en: "Called when a new mode is requested." },
    },
    {
      name: "attachments", type: "PromptAttachment[]",
      description: { zh: "受控附件列表，真实文件保存在 file 中", en: "Controlled list with optional native File objects in file." },
    },
    {
      name: "initialAttachments", type: "PromptAttachment[]",
      description: { zh: "非受控初始附件", en: "Initial uncontrolled attachments." },
    },
    {
      name: "onAttachmentsChange", type: "(items: PromptAttachment[]) => void",
      description: { zh: "选择、拖入或移除文件时调用", en: "Called on selection, drop and removal." },
    },
    {
      name: "onAttachClick", type: "() => PromptAttachment | null | void",
      description: { zh: "替换默认文件选择器，可返回自定义附件", en: "Override the file picker and optionally return an attachment." },
    },
    {
      name: "className", type: "string",
      description: { zh: "附加容器样式", en: "Extra wrapper classes." },
    },
    {
      name: "placeholder",
      type: "string",
      description: { zh: "输入框占位文案", en: "Textarea placeholder" },
    },
    {
      name: "isGenerating",
      type: "boolean",
      defaultValue: "false",
      description: { zh: "是否处于生成中，开启后发送键形变为停止键", en: "Morphs the submit button into a stop control when true" },
    },
    {
      name: "onSubmit",
      type: "(payload: PromptSubmitPayload) => void",
      description: { zh: "提交时的回调，包含 prompt、mode 与 attachments", en: "Fired on submit with prompt, active mode, and attachments" },
    },
    {
      name: "onStop",
      type: "() => void",
      description: { zh: "点击停止生成按钮的回调", en: "Fired when user clicks stop during generation" },
    },
  ],
  discovery: {
    category: "input",
    useCases: [
      "AI 聊天应用与 Agent 工作台的主输入框",
      "支持深度思考/联网模式切换与附件胶囊的提示词输入栏",
      "AI prompt input box with spring mode switcher, attachments, and stop button",
    ],
    searchTerms: [
      "prompt",
      "composer",
      "chat",
      "input",
      "textarea",
      "ai",
      "submit",
      "输入框",
      "提示词",
      "对话",
      "聊天框",
      "深度思考",
      "附件", "拖放", "斜杠指令", "slash commands", "file drop",
    ],
    visualTags: ["minimal", "input", "spring", "pill", "neutral", "dark-light"],
    interactions: ["type", "keyboard", "click", "toggle", "attach", "drop", "slash-command", "submit", "stop"],
    caveat: "仅选择本地文件并插入指令，上传、鉴权与执行由宿主负责。 The host handles uploads, authorization and command execution.",
  },
  stageHeight: 360,
  featured: true,
};
