import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "tactile-switch",
  componentName: "TactileSwitch",
  category: "controls",
  name: {
    zh: "物理阻尼开关",
    en: "Tactile Switch",
  },
  description: {
    zh: "按压时滑块沿受力方向轻微拉伸、松手利落回弹就位的机械手感开关，支持受控/非受控与三种尺寸。",
    en: "A precision tactile toggle switch whose thumb subtly stretches on press and snaps cleanly into place with taut spring damping.",
  },
  dependencies: ["motion"],
  usage: `import { TactileSwitch } from "@/components/cuekit/tactile-switch";

export function Example() {
  return (
    <TactileSwitch
      defaultChecked
      label="深度思考模式"
      description="允许模型在作答前进行多步推理"
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named TactileSwitch strictly following CueKit's Design Constitution.
Requirements:
- Supports both controlled (checked + onCheckedChange) and uncontrolled (defaultChecked) state, plus disabled, size ("sm" | "md" | "lg"), label, and description.
- Accessible native button with role="switch", aria-checked, Space/Enter keyboard support, and focus-visible:ring-2.
- Signature micro-interaction: while pressed (pointer down), the circular thumb subtly elongates horizontally toward its travel direction; on release, it springs crisply to the opposite end (stiffness 460, damping 32) with an internal micro indicator dot/bar.
- Neutral semantic tokens only (bg-foreground, bg-background, bg-muted, border-border) and full prefers-reduced-motion compliance.`,
  props: [
    {
      name: "checked",
      type: "boolean",
      description: { zh: "受控开关状态", en: "Controlled checked state" },
    },
    {
      name: "defaultChecked",
      type: "boolean",
      defaultValue: "false",
      description: { zh: "非受控初始状态", en: "Initial checked state when uncontrolled" },
    },
    {
      name: "onCheckedChange",
      type: "(checked: boolean) => void",
      description: { zh: "开关状态变化回调", en: "Fired when the switch toggles" },
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: { zh: "开关尺寸规格", en: "Switch size variant" },
    },
    {
      name: "label",
      type: "string",
      description: { zh: "可选主标签文案", en: "Optional accessible label text" },
    },
    {
      name: "description",
      type: "string",
      description: { zh: "可选补充说明", en: "Optional helper description" },
    },
    {
      name: "ariaLabel",
      type: "string",
      description: { zh: "无可见标签时的无障碍名称", en: "Accessible name when no visible label is rendered" },
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: { zh: "是否禁用交互", en: "Disables pointer and keyboard interaction" },
    },
  ],
  discovery: {
    category: "controls",
    useCases: [
      "设置面板与 AI 参数栏中的高质感布尔开关",
      "带按压形变物理手感的开关控件",
      "Tactile spring toggle switch with press-stretch thumb micro-interaction",
    ],
    searchTerms: [
      "switch",
      "toggle",
      "checkbox",
      "tactile",
      "spring",
      "settings",
      "开关",
      "切换",
      "拨动",
      "阻尼",
      "设置",
      "布尔",
    ],
    visualTags: ["minimal", "tactile", "spring", "pill", "neutral", "dark-light"],
    interactions: ["click", "press-stretch", "keyboard", "reduced-motion"],
    caveat: "纯 React 控件，不内置表单提交字段；如需原生 HTML form 提交，可在外层同步渲染隐藏 input。",
  },
  stageHeight: 320,
  featured: true,
};
