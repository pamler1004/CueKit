import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "animated-beam-flow",
  componentName: "AnimatedBeamFlow",
  category: "ai-workflow",
  name: { zh: "光束流程图", en: "Animated Beam Flow" },
  description: {
    zh: "用贴合节点边缘的贝塞尔曲线展示输入、中心节点与输出。流光支持往返传输，悬停或聚焦时强调相关连接。",
    en: "Route moving beams through a central hub on measured Bézier paths. Hover, focus, or select a node to emphasize its connections.",
  },
  dependencies: [],
  usage: `import { AnimatedBeamFlow } from "@/components/cuekit/animated-beam-flow";

<AnimatedBeamFlow
  label="Research pipeline"
  sources={[{ id: "docs", label: "Docs" }, { id: "search", label: "Search" }]}
  hub={{ id: "reasoner", label: "AI Core" }}
  destinations={[{ id: "report", label: "Report" }]}
  bidirectional
/>`,
  recreationPrompt: "用 React、ResizeObserver 与 SVG 实现输入汇聚、中心处理、输出分发的三列布局。 Build a three-column responsive hub diagram with measured cubic paths, normalized animated dashes, a reversible second beam, keyboard-operable node selection, and static links for reduced motion.",
  props: [
    { name: "sources", type: "readonly BeamFlowNode[]", description: { zh: "输入节点，含唯一 ID、标签与可选图标。", en: "Input nodes with unique IDs, labels, and optional icons." } },
    { name: "hub", type: "BeamFlowNode", description: { zh: "汇聚连接的中心节点。", en: "Central node joining every connection." } },
    { name: "destinations", type: "readonly BeamFlowNode[]", description: { zh: "输出节点，ID 须在全图唯一。", en: "Output nodes with IDs unique across the diagram." } },
    { name: "bidirectional", type: "boolean", defaultValue: "false", description: { zh: "为每条连线增加反向光束。", en: "Adds a second beam traveling in the opposite direction." } },
    { name: "speed", type: "number", defaultValue: "1", description: { zh: "流光速度倍率。", en: "Beam travel speed multiplier." } },
    { name: "value", type: "string | null", description: { zh: "受控高亮节点的 ID。", en: "Controlled selected node ID." } },
    { name: "defaultValue", type: "string | null", defaultValue: "null", description: { zh: "初始高亮节点的 ID。", en: "Initial selected node ID for uncontrolled use." } },
    { name: "onValueChange", type: "(value: string | null) => void", description: { zh: "点选节点或清空选择时触发。", en: "Called when a node is selected or selection is cleared." } },
    { name: "label", type: "string", description: { zh: "流程图分组的无障碍名称。", en: "Accessible name for the node group." } },
    { name: "className", type: "string", description: { zh: "外层流程图布局类。", en: "Additional diagram layout classes." } },
  ],
  discovery: {
    category: "workflow",
    useCases: ["AI 工具汇聚流程", "输入与输出链路展示", "Agent pipeline visualization", "Source-to-destination routing overview"],
    searchTerms: ["光束流程图", "AI 管道", "流程拓扑", "节点连线", "贝塞尔曲线", "双向数据流", "animated beam", "AI pipeline", "hub and spoke", "workflow diagram", "bidirectional flow", "SVG connectors"],
    visualTags: ["neutral", "linework", "monochrome", "dark-light"],
    interactions: ["node-highlight", "keyboard-selection", "responsive-routing", "bidirectional-flow", "reduced-motion"],
    caveat: "适用于有单个中心节点的流程概览。连线表示展示关系，接入实时业务状态需由调用方处理。 Designed for a single-hub overview. The caller supplies any live pipeline state.",
  },
  stageHeight: 380,
};
