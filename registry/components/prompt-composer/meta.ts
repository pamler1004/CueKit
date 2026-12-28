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
    zh: "带弹簧滑块模式切换、附件胶囊弹性进出场与发送/中断形变按钮的 AI 对话输入容器。",
    en: "An AI chat prompt composer featuring spring mode tabs, animated attachment chips, keyboard submit, and a morphing send/stop control.",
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
- Mode selector with Framer Motion shared layoutId spring pill indicator ("auto" | "reason" | "search").
- Animated attachment chip strip (add sample / remove with pop-out animation).
- Action button smoothly morphs between circular Send icon and Square Stop icon when isGenerating is true.
- Full light/dark support via semantic CSS variables and prefers-reduced-motion awareness.`,
  props: [
    {
      name: "placeholder",
      type: "string",
      defaultValue: '"向 AI 描述你的想法..."',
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
      "附件",
    ],
    visualTags: ["minimal", "input", "spring", "pill", "neutral", "dark-light"],
    interactions: ["type", "keyboard", "click", "toggle", "attach", "submit", "stop"],
    caveat: "附件按钮默认提供本地回调或示例添加，真实文件上传与鉴权需在宿主项目中接入。",
  },
  stageHeight: 360,
  featured: true,
};
