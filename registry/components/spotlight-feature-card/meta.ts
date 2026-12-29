import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "spotlight-feature-card",
  componentName: "SpotlightFeatureCard",
  category: "surfaces",
  name: { zh: "聚光功能卡片", en: "Spotlight Feature Card" },
  description: {
    zh: "指针扫过时，柔和光斑沿卡面移动，靠近边缘时点亮细边框。卡面随指针轻微倾斜，移开后平稳回正。",
    en: "A soft pool of light follows the pointer, illuminating a hairline rim as the surface gently tilts and settles back into place.",
  },
  dependencies: ["motion"],
  usage: `import { SpotlightFeatureCard } from "@/components/cuekit/spotlight-feature-card";

export function Example() {
  return (
    <SpotlightFeatureCard title="Agent Skill" badge="Local"
      description="本地技能检索 / Local skill search"
      icon={<span aria-hidden>⌘</span>} spotlightSize={240}
      footer="静态索引 / Static index">
      <p className="mt-3 text-sm">12 skills</p>
    </SpotlightFeatureCard>
  );
}`,
  recreationPrompt: `用中性明暗令牌构建模型能力卡。让光斑与一像素边缘高光共享指针坐标，离开后阻尼复位。
Build a standalone React and Tailwind feature card with slots for an icon, badge, title, description, body and footer. Measure an untilted wrapper on entry. Drive a radial glow and masked 1px rim with Motion values without per-move React renders. Add a static top specular hairline and a tighter specular core inside the glow. Limit tilt to 2.8 degrees and keep the surface static for touch or reduced motion.`,
  props: [
    { name: "title", type: "ReactNode", description: { zh: "卡片主标题。", en: "Main card heading." } },
    { name: "description", type: "ReactNode", description: { zh: "标题下的功能简介。", en: "Supporting copy below the title." } },
    { name: "badge", type: "ReactNode", description: { zh: "右上角的状态或版本标签。", en: "Status or version label in the upper right." } },
    { name: "icon", type: "ReactNode", description: { zh: "左上角图标，建议 20 像素。", en: "Leading icon, ideally 20px." } },
    { name: "footer", type: "ReactNode", description: { zh: "分隔线下的指标或操作区。", en: "Metrics or actions below the divider." } },
    { name: "children", type: "ReactNode", description: { zh: "简介和页脚之间的自定义内容。", en: "Custom body between the description and footer." } },
    { name: "spotlightSize", type: "number", defaultValue: "240", description: { zh: "径向光斑半径，单位为像素。", en: "Spotlight radius in pixels." } },
    { name: "maxTilt", type: "number", defaultValue: "2.4", description: { zh: "指针微倾最大角度（度），上限钳制为 2.8°。", en: "Maximum pointer tilt in degrees, clamped to 2.8°." } },
    { name: "className", type: "string", description: { zh: "外层卡片的布局样式。", en: "Layout classes for the outer article." } },
  ],
  discovery: {
    category: "cards",
    useCases: ["AI 模型能力对比", "Agent 技能目录", "Feature grid for a product page", "Model capability and latency cards"],
    searchTerms: ["spotlight", "hover", "feature card", "model", "tilt", "glow", "pointer", "beam", "card", "聚光", "指针", "光束", "卡片", "悬停", "模型卡片", "高光", "倾斜"],
    visualTags: ["neutral", "radial-glow", "hairline", "dark-light"],
    interactions: ["pointer-tracking", "hover", "spring-tilt", "reduced-motion"],
    caveat: "触屏与减少动效模式显示静态卡片。需要跳转时可在内容区放置链接。 Touch and reduced motion use a static surface. Supply a link or button for navigation.",
  },
  stageHeight: 420,
  featured: true,
};
