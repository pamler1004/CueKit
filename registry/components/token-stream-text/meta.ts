import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "token-stream-text",
  componentName: "TokenStreamText",
  category: "ai-feedback",
  name: {
    zh: "丝滑流式显字",
    en: "Token Stream Text",
  },
  description: {
    zh: "面向 AI 回答与推理摘要的逐词流式显影组件：支持中英文自然分词、纯 GPU 透明与微距上浮入场、克制呼吸光标、零布局抖动占位以及随时暂停/倍速/重播。",
    en: "Silky chunk-by-chunk LLM token reveal with bilingual CJK/Latin tokenization, GPU opacity + translateY fade-in per token, restrained breathing caret, zero layout shift reservation, and replay controls.",
  },
  dependencies: [],
  usage: `import { TokenStreamText } from "@/components/cuekit/token-stream-text";

export function Example() {
  return (
    <TokenStreamText
      text="Analyzing repository structure, verifying semantic tokens, and preparing a clean zero-shift response."
      speed={28}
      reserveSpace
      onComplete={() => console.log("Stream complete")}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + TypeScript + Tailwind CSS v4 component named TokenStreamText with zero third-party animation dependencies.
Requirements:
- Tokenizes both CJK (1–2 characters) and Latin words while preserving exact whitespace and line breaks as native text nodes.
- Reveals tokens via a single requestAnimationFrame cadence accumulator driven by speed (tokens/sec) and chunkSize, supporting incremental prefix appending (live SSE/WebSocket chunks) without resetting, plus explicit replayKey reset and streaming pause/resume.
- Animates every arriving token with pure GPU CSS keyframes (opacity 0->1 and translate3d(0, 3px, 0)->0 over fadeDuration ms with cubic-bezier(0.22, 1, 0.36, 1)) followed by a restrained breathing caret that disappears upon completion.
- When reserveSpace is true, renders an invisible exact-token mirror in normal flow with the live stream layered absolutely on top to guarantee zero vertical layout shift.
- Fires onComplete once per finished stream and onProgress telemetry; pauses offscreen via IntersectionObserver and visibilitychange, honors prefers-reduced-motion by revealing text immediately, and cleans up all resources on unmount.`,
  props: [
    {
      name: "text",
      type: "string",
      description: {
        zh: "要流式输出的完整文本，或实时递增拼接的流式字符串",
        en: "Full text or incrementally appended string to stream token by token",
      },
    },
    {
      name: "streaming",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否正在流式推进（设为 false 可随时暂停）",
        en: "Whether token streaming is currently advancing (false pauses)",
      },
    },
    {
      name: "speed",
      type: "number",
      defaultValue: "28",
      description: {
        zh: "每秒显影的 Token 速率（tokens/sec）",
        en: "Reveal velocity measured in tokens per second",
      },
    },
    {
      name: "chunkSize",
      type: "number",
      defaultValue: "1",
      description: {
        zh: "每个节拍步进释放的 Token 数量",
        en: "Number of tokens released per cadence step",
      },
    },
    {
      name: "fadeDuration",
      type: "number",
      defaultValue: "240",
      description: {
        zh: "单个 Token 柔和淡入上浮时长（毫秒）",
        en: "Per-token GPU opacity + translateY duration in milliseconds",
      },
    },
    {
      name: "showCaret",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "流式输出期间是否在末尾显示克制的呼吸光标",
        en: "Render a restrained breathing caret while tokens are streaming",
      },
    },
    {
      name: "reserveSpace",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "预先以不可见镜像锁死最终高度，杜绝流式换行引起的页面抖动",
        en: "Pre-reserve final geometry with an invisible token mirror to prevent layout shift",
      },
    },
    {
      name: "replayKey",
      type: "string | number",
      description: {
        zh: "变更该键值即可从第 0 个 Token 干净重播",
        en: "Increment or change this key to reset and replay from the first token",
      },
    },
    {
      name: "onComplete",
      type: "() => void",
      description: {
        zh: "全部 Token 显影完成后触发一次的回调",
        en: "Callback invoked once when all tokens have been revealed",
      },
    },
    {
      name: "onProgress",
      type: "(progress: { revealed: number; total: number }) => void",
      description: {
        zh: "流式推进进度回调，可用于进度条或 Token 计数",
        en: "Optional telemetry callback reporting revealed and total token counts",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "附加到文本容器的样式类名",
        en: "Optional classes applied to the text wrapper",
      },
    },
  ],
  discovery: {
    category: "feedback",
    useCases: [
      "AI 对话气泡、推理结论摘要与流式卡片中的逐词柔顺显影",
      "在已知完整文本或实时 SSE 增量场景下消除换行跳动与生硬打字机闪烁",
      "Smooth GPU-composited LLM token reveal with zero layout shift for chat and AI cards",
    ],
    searchTerms: [
      "token",
      "stream",
      "streaming",
      "typewriter",
      "text reveal",
      "llm",
      "caret",
      "fade",
      "chat",
      "ai",
      "流式输出",
      "流式显字",
      "打字机",
      "逐词淡入",
      "光标",
      "AI 回答",
    ],
    visualTags: ["typography", "streaming", "text", "minimal", "neutral", "dark-light"],
    interactions: ["play-pause", "replay", "speed-control", "streaming", "reduced-motion"],
    caveat: "组件专注纯文本与多段换行流式显影，不内置 Markdown AST 解析器；若需渲染代码高亮或复杂富文本，建议在流式分段块内部使用或配合外部 Markdown 渲染器。",
  },
  stageHeight: 360,
  featured: true,
};
