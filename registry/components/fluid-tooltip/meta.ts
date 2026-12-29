import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "fluid-tooltip",
  componentName: "FluidTooltipGroup",
  category: "feedback",
  name: { zh: "流体共享提示气泡", en: "Fluid Tooltip" },
  description: {
    zh: "相邻工具按钮共享同一个悬浮气泡。指针滑过或键盘聚焦切换时，气泡以快阻尼弹簧平滑滑动并自适应宽度，配定向微距文字切换与可选快捷键徽标，彻底消除频繁闪灭。",
    en: "A single shared floating tooltip layer that glides and resizes across sibling toolbar triggers with fast-damped spring physics, directional label swaps, and optional keyboard shortcut pills—eliminating hover flicker.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { Sparkles, Search, Code2 } from "lucide-react";
import { FluidTooltipGroup, FluidTooltipTrigger } from "@/components/cuekit/fluid-tooltip";

export function Example() {
  return (
    <FluidTooltipGroup side="top">
      <div className="inline-flex gap-1 rounded-2xl border border-border bg-card p-1.5">
        <FluidTooltipTrigger id="rewrite" label="Rewrite" shortcut="⌘1">
          <Sparkles className="size-4" />
        </FluidTooltipTrigger>
        <FluidTooltipTrigger id="search" label="Citations" shortcut="⌘2">
          <Search className="size-4" />
        </FluidTooltipTrigger>
        <FluidTooltipTrigger id="explain" label="Explain code" shortcut="⌘3">
          <Code2 className="size-4" />
        </FluidTooltipTrigger>
      </div>
    </FluidTooltipGroup>
  );
}`,
  recreationPrompt: `构建独立的 React + Motion 流体共享提示气泡组件（FluidTooltipGroup + FluidTooltipTrigger）。所有相邻触发按钮共用同一枚悬浮气泡节点：首次悬停或聚焦直接定位并淡入，同组内切换时用 420/34 快阻尼弹簧平滑过渡 x、y 与实测 width（严禁缩放拉伸字体），内部标签与可选 <kbd> 快捷键按移动方向微距交叉淡入。支持 top/bottom/left/right 四个方位、80ms 跨间隙防闪烁延迟、受控/非受控 activeId、Escape 关闭、aria-describedby 与 prefers-reduced-motion。
Build a standalone React + Motion shared floating tooltip (FluidTooltipGroup + FluidTooltipTrigger) using neutral Tailwind tokens. Sibling triggers share one floating bubble: first reveal snaps into place and fades in, while moving across triggers smoothly springs x, y, and measured width (420/34 damping, zero text stretching) with a subtle directional label crossfade and optional <kbd> shortcut pill. Support all four sides, 80ms gap grace period, controlled/uncontrolled activeId, Escape dismissal, aria-describedby, and prefers-reduced-motion.`,
  props: [
    {
      name: "side",
      type: '"top" | "bottom" | "left" | "right"',
      defaultValue: '"top"',
      description: {
        zh: "共享气泡相对按钮组的悬浮方向。",
        en: "Side of the trigger where the shared tooltip bubble floats.",
      },
    },
    {
      name: "sideOffset",
      type: "number",
      defaultValue: "10",
      description: {
        zh: "气泡与触发器边缘之间的像素间距。",
        en: "Distance in pixels between the trigger edge and tooltip bubble.",
      },
    },
    {
      name: "closeDelay",
      type: "number",
      defaultValue: "80",
      description: {
        zh: "指针移出后的缓冲毫秒数，确保穿过按钮间隙时不闪烁。",
        en: "Grace period in ms before closing so traversing button gaps stays seamless.",
      },
    },
    {
      name: "activeId",
      type: "string | null",
      description: {
        zh: "受控模式下当前展示气泡的触发器 ID。",
        en: "Controlled id of the currently active trigger.",
      },
    },
    {
      name: "defaultActiveId",
      type: "string | null",
      defaultValue: "null",
      description: {
        zh: "非受控模式的初始激活触发器 ID。",
        en: "Initial active trigger id in uncontrolled mode.",
      },
    },
    {
      name: "onActiveIdChange",
      type: "(id: string | null) => void",
      description: {
        zh: "当前提示项变化时触发的回调。",
        en: "Callback fired when the active tooltip trigger changes.",
      },
    },
    {
      name: "FluidTooltipTrigger.label",
      type: "string",
      description: {
        zh: "气泡内显示的提示文案，同时作为默认无障碍标签。",
        en: "Label displayed inside the shared bubble and used as default aria-label.",
      },
    },
    {
      name: "FluidTooltipTrigger.shortcut",
      type: "string",
      description: {
        zh: "可选快捷键键帽文案（如 ⌘1），仅作视觉提示不重复朗读。",
        en: "Optional visual keyboard shortcut badge (e.g. ⌘1), hidden from screen readers.",
      },
    },
  ],
  discovery: {
    category: "overlays",
    useCases: [
      "AI 编辑器悬浮工具栏图标提示",
      "侧边极简图标导航栏的顺滑提示气泡",
      "Floating AI editor toolbar with shared gliding tooltips",
      "Compact icon rail with keyboard shortcut hints",
    ],
    searchTerms: [
      "tooltip",
      "fluid tooltip",
      "shared tooltip",
      "sliding tooltip",
      "toolbar",
      "shortcut",
      "kbd",
      "hover",
      "流体提示",
      "共享气泡",
      "提示框",
      "工具栏提示",
      "快捷键提示",
      "丝滑悬浮提示",
    ],
    visualTags: ["neutral", "pill", "floating", "backdrop-blur", "dark-light"],
    interactions: ["hover", "focus", "spring-glide", "escape-dismiss", "reduced-motion"],
    caveat:
      "气泡在 FluidTooltipGroup 内部绝对定位，请避免在紧邻父级设置 overflow-hidden 以防气泡被裁切；触控设备不主动触发悬停态。 The shared bubble positions absolutely within FluidTooltipGroup—avoid overflow-hidden on tight ancestors so it is not clipped; touch pointers skip hover activation.",
  },
  stageHeight: 380,
  featured: true,
};
