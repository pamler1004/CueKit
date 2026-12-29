import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "border-beam-card",
  componentName: "BorderBeamCard",
  category: "surfaces",
  name: { zh: "环边流光卡片", en: "Border Beam Card" },
  description: {
    zh: "一道细窄高光沿卡片的圆角边缘匀速移动。支持调整长度、周期与金属色调。",
    en: "A one-pixel specular highlight follows the rounded edge of a card at constant speed, with configurable length, period, and finish.",
  },
  dependencies: [],
  usage: `import { BorderBeamCard } from "@/components/cuekit/border-beam-card";

<BorderBeamCard className="w-full max-w-sm p-6" duration={5} beamSize={96}>
  <p>Project status</p>
</BorderBeamCard>`,
  recreationPrompt: "用 SVG 归一化描边让一条 1px 高光沿实际圆角周长运动。 Build a neutral card with measured rounded SVG geometry and concentric one-pixel dash layers. Animate stroke offset without per-frame layout, keep the phase while paused, and hide the moving layer under reduced motion.",
  props: [
    { name: "children", type: "ReactNode", description: { zh: "卡片内容。", en: "Card content." } },
    { name: "duration", type: "number", defaultValue: "5", description: { zh: "流光绕边一圈的秒数。", en: "Seconds per complete lap." } },
    { name: "beamSize", type: "number", defaultValue: "96", description: { zh: "光束长度，单位为 CSS 像素。", en: "Beam length in CSS pixels." } },
    { name: "paused", type: "boolean", defaultValue: "false", description: { zh: "在当前位置暂停流光。", en: "Freezes the beam at its current position." } },
    { name: "finish", type: '"silver" | "champagne"', defaultValue: '"silver"', description: { zh: "中性银色或微暖的香槟色。", en: "Neutral silver or softly warmed champagne." } },
    { name: "className", type: "string", description: { zh: "卡片外层宽度与内边距等布局类。", en: "Additional card sizing and spacing classes." } },
  ],
  discovery: {
    category: "cards",
    useCases: ["重点信息卡片", "密钥与权限摘要", "Featured card accent", "Access key summary"],
    searchTerms: ["边框流光", "圆角卡片高光", "流动描边", "金属高光", "border beam", "orbiting border", "moving outline", "specular edge", "silver card", "highlighted surface"],
    visualTags: ["neutral", "silver", "champagne", "thin-border", "dark-light"],
    interactions: ["perimeter-animation", "pause", "reduced-motion"],
    caveat: "为四个圆角半径相同的卡片设计，光束过长时会缩短以保留轮廓。 Designed for equal circular corners. Very long beams are capped to keep the edge legible.",
  },
  stageHeight: 410,
};
