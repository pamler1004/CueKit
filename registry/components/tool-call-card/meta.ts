import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "tool-call-card",
  componentName: "ToolCallCard",
  category: "ai-workflow",
  name: {
    zh: "工具调用追踪卡",
    en: "Tool Call Card",
  },
  description: {
    zh: "展示 Agent 函数/MCP 工具调用的可折叠追踪卡片，支持运行中扫描微光、延迟统计、入参/结果双标签与一键复制。",
    en: "An inspectable tool-call trace card for AI agents with live running state, latency badge, spring-expanded Input/Output tabs, and copy feedback.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { ToolCallCard } from "@/components/cuekit/tool-call-card";

export function Example() {
  return (
    <ToolCallCard
      name="search_registry"
      status="success"
      latencyMs={142}
      input={{ query: "AI thinking pill", limit: 3 }}
      output={{ matched: 3, top: "thinking-pill" }}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named ToolCallCard.
Requirements:
- Compact header showing status badge (running spinner, success check, error alert), monospace tool name, latency badge (ms), and expand chevron.
- Running state displays a subtle top progress shimmer bar.
- Expanding smoothly reveals an Input / Output segmented tab switcher (with spring pill highlight) and a formatted JSON code viewport with a copy button that swaps to a checkmark.
- Supports retry callback on error state and honors prefers-reduced-motion.`,
  props: [
    {
      name: "name",
      type: "string",
      description: { zh: "工具或函数名称，如 search_registry", en: "Tool or function name" },
    },
    {
      name: "status",
      type: '"running" | "success" | "error"',
      defaultValue: '"success"',
      description: { zh: "调用执行状态", en: "Execution state of the tool call" },
    },
    {
      name: "latencyMs",
      type: "number",
      description: { zh: "执行耗时（毫秒）", en: "Execution latency in milliseconds" },
    },
    {
      name: "input",
      type: "unknown",
      description: { zh: "调用入参（自动 JSON 格式化展示）", en: "Arguments payload formatted as JSON" },
    },
    {
      name: "output",
      type: "unknown",
      description: { zh: "工具返回结果或错误信息", en: "Tool output or error payload" },
    },
    {
      name: "onRetry",
      type: "() => void",
      description: { zh: "失败态点击重试时的回调", en: "Optional retry handler shown in error state" },
    },
    {
      name: "labels",
      type: "Partial<ToolCallCardLabels>",
      description: { zh: "覆盖状态徽标、页签、复制与重试文案（内置为中文）", en: "Overrides status badges, tabs, copy and retry copy (built-in copy is Chinese)" },
    },
  ],
  discovery: {
    category: "workflow",
    useCases: [
      "Agent 对话流中展示 MCP / Function Calling 工具调用记录",
      "可展开查看 JSON 入参与返回结果的调试卡片",
      "Expandable AI tool-call card with status pulse, latency, and JSON inspector",
    ],
    searchTerms: [
      "tool",
      "tool call",
      "function calling",
      "mcp",
      "agent",
      "json",
      "trace",
      "debug",
      "工具调用",
      "函数调用",
      "执行记录",
      "轨迹",
      "入参",
      "结果",
    ],
    visualTags: ["minimal", "card", "monospace", "accordion", "neutral", "dark-light"],
    interactions: ["click", "expand", "collapse", "tab-switch", "copy", "retry"],
    caveat: "超大 JSON 结果建议在传入前做摘要截断，以免单卡片 DOM 过长。",
  },
  stageHeight: 380,
  featured: true,
};
