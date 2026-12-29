import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "ambient-spotlight-tabs",
  componentName: "AmbientSpotlightTabs",
  category: "navigation",
  name: {
    zh: "顶光漫射标签栏",
    en: "Ambient Spotlight Tabs",
  },
  description: {
    zh: "结合快阻尼底部细线指示器与顶部柔和光学聚光锥的水平导航栏：主光束常驻照亮激活项，悬停光束通过 MotionValue + Spring 零重渲染跟随指针 X 轴漫射，支持计数微标、面板叠化与完整方向键导航。",
    en: "A sculpted horizontal tab bar pairing a crisp fast-damped bottom hairline indicator with a whisper-soft neutral overhead radial spotlight cone that tracks the active tab and glides along hovered tabs via useMotionValue + useSpring with zero React re-renders.",
  },
  dependencies: ["motion"],
  usage: `import { AmbientSpotlightTabs } from "@/components/cuekit/ambient-spotlight-tabs";

export function Example() {
  return (
    <AmbientSpotlightTabs
      defaultValue="overview"
      tabs={[
        { value: "overview", label: "Overview", content: <p>Overview metrics</p> },
        { value: "traces", label: "Traces", badge: 12, content: <p>Recent traces</p> },
        { value: "keys", label: "Keys", content: <p>Scoped access keys</p> },
      ]}
    />
  );
}`,
  recreationPrompt: `Create a standalone React 19 + Tailwind CSS v4 + Motion component named AmbientSpotlightTabs following CueKit's Design Constitution.
Requirements:
- Sculpted neutral horizontal tablist (bg-muted/50, ring-1 ring-inset ring-foreground/[0.07], rounded-xl) with a crisp 1.5px bottom hairline indicator driven by measured offsetLeft/offsetWidth and fast-damped spring (stiffness 440, damping 33).
- Whisper-soft monochrome overhead radial spotlight cone + 1px top specular bezel edge using color-mix(in oklch, var(--foreground) ..., transparent) — zero neon gradients and zero hardcoded hex.
- Dual light layers: an active ambient beam anchored to the active tab center, plus an interactive hover spotlight tracking pointer X via useMotionValue + useSpring (stiffness 420, damping 34) with imperative opacity fade (open 220ms, close 140ms) causing ZERO React re-renders on pointer move.
- Supports optional icon, font-mono tabular-nums badge counts, controlled (value + onValueChange) and uncontrolled (defaultValue), full roving-tabindex keyboard navigation (ArrowLeft, ArrowRight, Home, End), optional crossfading tabpanel, prefers-reduced-motion compliance, and ResizeObserver cleanup.`,
  props: [
    {
      name: "tabs",
      type: "AmbientSpotlightTab[]",
      description: {
        zh: "标签项数组，包含 value、label，以及可选的 icon、badge、disabled 与 content",
        en: "Tab items containing value, label, and optional icon, badge, disabled, and content",
      },
    },
    {
      name: "value",
      type: "string",
      description: {
        zh: "受控当前激活标签值",
        en: "Controlled active tab value",
      },
    },
    {
      name: "defaultValue",
      type: "string",
      description: {
        zh: "非受控初始激活标签值",
        en: "Initial active tab value when uncontrolled",
      },
    },
    {
      name: "onValueChange",
      type: "(value: string, tab: AmbientSpotlightTab) => void",
      description: {
        zh: "切换标签时触发的回调",
        en: "Callback fired when the active tab changes",
      },
    },
    {
      name: "ariaLabel",
      type: "string",
      defaultValue: '"Navigation tabs"',
      description: {
        zh: "tablist 的无障碍标签名称",
        en: "Accessible name for the tablist",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "根容器附加样式类",
        en: "Additional classes on the root wrapper",
      },
    },
    {
      name: "panelClassName",
      type: "string",
      description: {
        zh: "内容面板附加样式类",
        en: "Additional classes on the optional tabpanel",
      },
    },
  ],
  discovery: {
    category: "navigation",
    useCases: [
      "控制台顶部主导航、AI 推理工作台分区切换与文档子导航",
      "追求极简克制质感且带指针光学聚光反馈的横向标签页",
      "Sculpted navigation tabs with overhead radial spotlight tracking pointer X and bottom hairline indicator",
      "Zero-rerender hover-lit tab bar with tabular badge counts and roving-tabindex keyboard navigation",
    ],
    searchTerms: [
      "spotlight tabs",
      "ambient tabs",
      "radial spotlight",
      "tabs",
      "navigation bar",
      "hairline indicator",
      "hover glow",
      "tablist",
      "顶光标签栏",
      "聚光标签页",
      "光学标签",
      "导航栏",
      "选项卡",
    ],
    visualTags: ["minimal", "spotlight", "neutral", "hairline", "spring", "optical", "dark-light"],
    interactions: ["hover-spotlight", "click", "keyboard", "roving-tabindex", "crossfade", "reduced-motion"],
    caveat:
      "光学聚光采用 CSS color-mix(in oklch, ...) 实现亮/暗零色偏漫射，现代 Chromium/Safari/Firefox 均已原生支持；面板内容按需挂载，如需保留表单输入状态请在父组件外部持有状态。",
  },
  stageHeight: 360,
  featured: true,
};
