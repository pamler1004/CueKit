import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "streaming-actions",
  componentName: "StreamingActions",
  category: "ai-composer",
  name: {
    zh: "流式输出操作栏",
    en: "Streaming Actions",
  },
  description: {
    zh: "流式生成时显示“正在生成 · 停止”紧凑胶囊，生成完毕平滑形变为复制、重试、赞踩反馈工具栏。",
    en: "A morphing AI response footer that shows a stop pill while streaming and springs into copy, regenerate, and tactile thumbs feedback once complete.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { StreamingActions } from "@/components/cuekit/streaming-actions";

export function Example() {
  return (
    <StreamingActions
      streaming={false}
      content="这是 AI 生成的完整回答内容。"
      onRegenerate={() => console.log("regenerate")}
      onFeedback={(vote) => console.log("vote", vote)}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named StreamingActions.
Requirements:
- When streaming is true, renders a compact pill showing animated dots + "Generating" + Stop button.
- When streaming turns false, smoothly morphs via layout spring into a horizontal action toolbar: Copy (swaps to emerald checkmark with spring pop), Regenerate (subtle rotate kick on click), and mutually exclusive Thumbs Up / Thumbs Down buttons with tactile active states.
- Respects prefers-reduced-motion and semantic light/dark tokens.`,
  props: [
    {
      name: "streaming",
      type: "boolean",
      defaultValue: "false",
      description: { zh: "是否正在流式输出", en: "Whether the response is currently streaming" },
    },
    {
      name: "content",
      type: "string",
      description: { zh: "点击复制按钮时写入剪贴板的文本", en: "Text copied when clicking the copy action" },
    },
    {
      name: "onStop",
      type: "() => void",
      description: { zh: "流式过程中点击停止的回调", en: "Fired when clicking stop during streaming" },
    },
    {
      name: "onRegenerate",
      type: "() => void",
      description: { zh: "点击重新生成的回调", en: "Fired when clicking regenerate" },
    },
    {
      name: "onFeedback",
      type: '(vote: "up" | "down" | null) => void',
      description: { zh: "点赞/点踩状态变更回调", en: "Fired when user toggles thumbs feedback" },
    },
    {
      name: "labels",
      type: "Partial<StreamingActionsLabels>",
      description: { zh: "覆盖胶囊内全部文案与无障碍标签（内置为中文）", en: "Overrides every label and ARIA string in the pill (built-in copy is Chinese)" },
    },
  ],
  discovery: {
    category: "controls",
    useCases: [
      "AI 回复消息底部的流式控制与操作反馈栏",
      "生成中一键打断、完成后一键复制与赞踩评分",
      "AI message footer action bar transitioning from stop-streaming to copy/retry/vote",
    ],
    searchTerms: [
      "streaming",
      "actions",
      "toolbar",
      "copy",
      "regenerate",
      "feedback",
      "thumbs",
      "stop",
      "流式",
      "操作栏",
      "复制",
      "重试",
      "重新生成",
      "点赞",
      "停止生成",
    ],
    visualTags: ["minimal", "toolbar", "pill", "spring", "neutral", "dark-light"],
    interactions: ["click", "copy", "stop", "retry", "vote", "layout-morph"],
    caveat: "剪贴板复制依赖浏览器安全上下文（HTTPS 或 localhost）；投票状态仅在本地维护，持久化需通过 onFeedback 上报。",
  },
  stageHeight: 340,
  featured: true,
};
