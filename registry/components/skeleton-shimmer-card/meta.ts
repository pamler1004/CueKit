import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "skeleton-shimmer-card",
  componentName: "SkeletonShimmerCard",
  category: "feedback",
  name: { zh: "零偏移骨架显影卡", en: "Skeleton Shimmer Card" },
  description: {
    zh: "将轻柔的单色斜向微光骨架与真实内容锁定在同一网格几何中。当 loading 切换为 false 时，骨架淡出且内容按层次错峰上浮 4px 显影，全程零布局偏移（CLS = 0）。",
    en: "Zero-layout-shift skeleton-to-content dissolution: locks a monochrome diagonal GPU shimmer skeleton and the loaded editorial/metric card onto identical grid geometry, revealing content with staggered opacity and subtle 4px lift when loading finishes.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { useState } from "react";
import { SkeletonShimmerCard } from "@/components/cuekit/skeleton-shimmer-card";

export function Example() {
  const [loading, setLoading] = useState(true);
  return (
    <SkeletonShimmerCard
      loading={loading}
      eyebrow="Eval Digest"
      badge="v2.4"
      title="Routing Quality Report"
      description="Verified across 1,280 multi-turn benchmarks with zero layout shift."
      metrics={[
        { label: "Pass rate", value: "98.4%" },
        { label: "P95 TTFT", value: "82 ms" },
        { label: "Avg cost", value: "$0.004" },
      ]}
    />
  );
}`,
  recreationPrompt: `构建独立的 React + Motion 零偏移骨架显影卡片（SkeletonShimmerCard + SkeletonBlock），使用中性明暗语义令牌。骨架层与真实内容层叠放在同一 CSS Grid 单元格（col-start-1 row-start-1）内，确保 loading 在 true/false 切换时卡片高度与每个槽位像素级零跳动。SkeletonBlock 使用纯 GPU transform 平移斜向单色柔光扫过（严禁背景位置重绘或全局 CSS 依赖）。loading 变为 false 时骨架在 180ms 内淡出，内容分 3 组以 45ms 错峰执行 opacity 0→1 与 translateY(4px→0) 显影。支持受控/非受控 loading、aria-busy、aria-live 播报与 prefers-reduced-motion。
Build a standalone React + Motion zero-layout-shift skeleton shimmer card (SkeletonShimmerCard + SkeletonBlock) using neutral Tailwind tokens. Overlay the skeleton layer and loaded content layer inside the exact same CSS Grid cell (col-start-1 row-start-1) so card geometry never shifts when loading toggles. Implement SkeletonBlock with a pure-GPU transform diagonal monochrome sheen sweep (no global CSS keyframes). When loading flips to false, dissolve the skeleton in 180ms and reveal content slots with 45ms staggered opacity + 4px translateY lift. Support controlled/uncontrolled loading, aria-busy, aria-live announcements, and prefers-reduced-motion.`,
  props: [
    {
      name: "loading",
      type: "boolean",
      description: {
        zh: "受控加载状态；从 true 变为 false 时触发零偏移错峰显影。",
        en: "Controlled loading flag; flipping true to false triggers staggered reveal.",
      },
    },
    {
      name: "defaultLoading",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "非受控模式的初始加载状态。",
        en: "Initial loading state in uncontrolled mode.",
      },
    },
    {
      name: "eyebrow",
      type: "string",
      description: {
        zh: "标题上方的可选小眉标文案。",
        en: "Optional eyebrow label displayed above the title.",
      },
    },
    {
      name: "badge",
      type: "string",
      description: {
        zh: "卡片右上角的可选状态胶囊文案。",
        en: "Optional compact status pill in the top-right corner.",
      },
    },
    {
      name: "title",
      type: "string",
      description: {
        zh: "卡片主标题。",
        en: "Primary card heading.",
      },
    },
    {
      name: "description",
      type: "string",
      description: {
        zh: "卡片摘要说明（最多两行截断，与骨架两行严格对齐）。",
        en: "Summary copy clamped to two lines to align with the two-line skeleton.",
      },
    },
    {
      name: "avatar",
      type: "ReactNode",
      description: {
        zh: "可选左侧圆形图标或首字母槽位。",
        en: "Optional circular avatar or icon rendered on the left of the header.",
      },
    },
    {
      name: "metrics",
      type: "readonly SkeletonShimmerMetric[]",
      defaultValue: "[]",
      description: {
        zh: "底部最多 3 列等宽指标项（label + value）。",
        en: "Up to three compact monospace metrics rendered in the card footer.",
      },
    },
    {
      name: "shimmerDuration",
      type: "number",
      defaultValue: "1.65",
      description: {
        zh: "斜向单色微光扫过一个周期的时长（秒）。",
        en: "Duration in seconds for one diagonal shimmer sweep cycle.",
      },
    },
  ],
  discovery: {
    category: "overlays",
    useCases: [
      "AI 报告或摘要卡片异步加载时的零抖动骨架屏",
      "数据指标卡加载完成后的平滑错峰显影过渡",
      "Zero-layout-shift skeleton loading for AI summary and telemetry cards",
      "Smooth staggered content reveal replacing shimmer placeholders",
    ],
    searchTerms: [
      "skeleton",
      "shimmer",
      "loading",
      "placeholder",
      "cls",
      "zero layout shift",
      "dissolve",
      "card",
      "骨架屏",
      "微光加载",
      "零偏移",
      "占位符",
      "渐显过渡",
    ],
    visualTags: ["neutral", "skeleton", "shimmer", "card", "dark-light"],
    interactions: ["loading-transition", "stagger-reveal", "reduced-motion"],
    caveat:
      "为确保零布局偏移，真实内容节点在 loading=true 时保持占位渲染（透明度为 0 且 aria-hidden）；若业务数据尚未返回，请传入占位空串或等长默认文案并在就绪后一次性填充。 To guarantee zero layout shift, the content layer stays mounted at opacity 0 while loading; pass placeholder strings until async data arrives.",
  },
  stageHeight: 380,
  featured: true,
};
