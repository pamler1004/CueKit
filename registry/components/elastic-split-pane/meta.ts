import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "elastic-split-pane",
  componentName: "ElasticSplitPane",
  category: "creative-motion",
  name: {
    zh: "弹性双栏分屏",
    en: "Elastic Split Pane",
  },
  description: {
    zh: "带真实橡皮筋限位阻力与弹簧回弹的横向双栏分屏容器：拖越 minRatio/maxRatio 触发渐进式弹性形变与边界微光提示，松手利落回弹，支持双击复位与方向键调节。",
    en: "A horizontal resizable two-pane split container with authentic rubber-band resistance and spring snap-back when dragged past minRatio/maxRatio, a tactile grab pill that widens and illuminates on active drag, double-click reset, and full keyboard arrow support.",
  },
  dependencies: ["motion"],
  usage: `import { ElasticSplitPane } from "@/components/cuekit/elastic-split-pane";

export function Example() {
  return (
    <ElasticSplitPane
      defaultRatio={0.5}
      minRatio={0.25}
      maxRatio={0.75}
      left={<div className="p-4">Editor Pane</div>}
      right={<div className="p-4">Preview Pane</div>}
      className="h-[280px]"
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named ElasticSplitPane strictly following CueKit's Design Constitution.
Requirements:
- Horizontal two-pane split container accepting \`left\` and \`right\` React nodes with controlled (\`ratio\` + \`onRatioChange\`) and uncontrolled (\`defaultRatio\`, default 0.5) state clamped to [minRatio, maxRatio].
- Drives pane sizing via a MotionValue (\`visualRatio\`) mapped to \`flexBasis\` so pointer drags and spring snap-backs run at 60/120fps without per-frame React layout re-renders.
- When dragged past \`minRatio\` or \`maxRatio\`, applies a smooth asymptotic rubber-band curve \`(excess * limit) / (excess + limit * 1.45)\` up to \`maxOvershoot\`, displays a subtle neutral tension sheen on the compressed boundary edge, and snaps cleanly back to the bound on release using Motion's \`animate\` spring (stiffness 450, damping 28, mass 0.65).
- Features a centered tactile grab pill that widens and illuminates on hover/active drag, a monospace live split readout pill (\`font-mono tabular-nums\`), double-click spring reset to \`defaultRatio\`, full WAI-ARIA separator keyboard support (ArrowLeft/Right, Shift+Arrow, Home/End, Enter/0 to reset, plus subtle elastic boundary micro-bump), prefers-reduced-motion compliance, and complete animation/timer cleanup on unmount.`,
  props: [
    {
      name: "left",
      type: "React.ReactNode",
      description: {
        zh: "左侧分栏内容",
        en: "Content rendered inside the left pane",
      },
    },
    {
      name: "right",
      type: "React.ReactNode",
      description: {
        zh: "右侧分栏内容",
        en: "Content rendered inside the right pane",
      },
    },
    {
      name: "ratio",
      type: "number",
      description: {
        zh: "受控分栏比例（介于 minRatio 与 maxRatio 之间，0–1）",
        en: "Controlled split ratio between minRatio and maxRatio (0–1)",
      },
    },
    {
      name: "defaultRatio",
      type: "number",
      defaultValue: "0.5",
      description: {
        zh: "非受控初始比例，同时作为双击分隔条的复位目标值",
        en: "Initial split ratio when uncontrolled, also used as the double-click reset target",
      },
    },
    {
      name: "onRatioChange",
      type: "(ratio: number) => void",
      description: {
        zh: "分栏逻辑比例变化时的回调",
        en: "Fired whenever the committed split ratio changes",
      },
    },
    {
      name: "minRatio",
      type: "number",
      defaultValue: "0.25",
      description: {
        zh: "左侧最小逻辑占比，越过此值进入橡皮筋阻力区间",
        en: "Minimum left-pane ratio before rubber-band resistance engages",
      },
    },
    {
      name: "maxRatio",
      type: "number",
      defaultValue: "0.75",
      description: {
        zh: "左侧最大逻辑占比，越过此值进入橡皮筋阻力区间",
        en: "Maximum left-pane ratio before rubber-band resistance engages",
      },
    },
    {
      name: "maxOvershoot",
      type: "number",
      defaultValue: "0.085",
      description: {
        zh: "越过限位后允许的最大视觉弹性拉伸幅度（0–0.14）",
        en: "Maximum visual rubber-band overshoot beyond bounds (0–0.14)",
      },
    },
    {
      name: "step",
      type: "number",
      defaultValue: "0.05",
      description: {
        zh: "方向键单步调节比例幅度（按住 Shift 加倍）",
        en: "Keyboard arrow adjustment step in ratio units (doubled with Shift)",
      },
    },
    {
      name: "showReadout",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "拖拽或键盘聚焦时在顶部显示等宽实时分栏比例胶囊",
        en: "Shows a live monospace ratio pill while dragging or focused",
      },
    },
    {
      name: "ariaLabel",
      type: "string",
      defaultValue: '"Resizable split pane divider"',
      description: {
        zh: "分隔条的无障碍名称",
        en: "Accessible label for the vertical separator",
      },
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "禁用拖拽、双击复位与键盘调整",
        en: "Disables resizing, double-click reset, and keyboard adjustments",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "附加到根容器的样式类（建议指定显式高度）",
        en: "Additional classes for the outer container (provide an explicit height)",
      },
    },
  ],
  discovery: {
    category: "motion",
    useCases: [
      "AI 提示词编辑器与实时预览窗口并排对比工作台",
      "代码编辑区与 Diff / 文档面板的可拖拽限位分栏布局",
      "Resizable workbench split view with rubber-band overshoot physics and double-click reset",
      "Accessible horizontal split container with keyboard stepping and live ratio readout",
    ],
    searchTerms: [
      "split",
      "pane",
      "resizable",
      "divider",
      "elastic",
      "rubber band",
      "spring",
      "workbench",
      "layout",
      "panel",
      "分屏",
      "分栏",
      "拖拽",
      "弹性",
      "橡皮筋",
      "回弹",
      "双栏",
    ],
    visualTags: ["split-pane", "elastic", "spring", "tactile", "workbench", "minimal", "dark-light"],
    interactions: ["drag", "rubber-band-resistance", "spring-snap-back", "double-click-reset", "keyboard", "reduced-motion"],
    caveat:
      "外层容器需给定明确高度（如 h-[280px] 或 flex-1）；内部左右面板建议对长文本使用 truncate / overflow-auto 以防止在窄比例拉伸时内容撑破布局。",
  },
  stageHeight: 340,
  featured: true,
};
