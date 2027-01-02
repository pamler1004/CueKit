import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "tactile-action-button",
  componentName: "TactileActionButton",
  category: "controls",
  name: {
    zh: "实体键程形变按钮",
    en: "Tactile Action Button",
  },
  description: {
    zh: "结合微倒角实体键程按压深度与实测宽度平滑形变的主力动作按钮：在待命、加载、成功勾线绘制与错误轻抖之间无缝过渡，文字绝不拉伸变形，支持异步 Promise 自动驱动与完整 ARIA 状态播报。",
    en: "A flagship primary and secondary action button uniting physical key-travel depression with measured-width morphing across idle, loading, checkmark-draw success, and damped error-shake states without stretching text.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { TactileActionButton } from "@/components/cuekit/tactile-action-button";

export function Example() {
  return (
    <TactileActionButton
      idleLabel="Deploy to production"
      loadingLabel="Syncing build"
      successLabel="Deployed"
      errorLabel="Check failed"
      onAction={async () => {
        await fetch("/api/deploy", { method: "POST" });
      }}
    />
  );
}`,
  recreationPrompt: `Create a standalone React 19 + Tailwind CSS v4 + Motion + Lucide component named TactileActionButton following CueKit's Design Constitution.
Requirements:
- Physical keycap press depth: machined top catchlight highlight + subtle underside plinth shadow that compresses cleanly with 2px downward travel on pointer/keyboard press, built purely with CSS semantic tokens and color-mix (zero hardcoded hex/gray).
- Measured-width morphing across "idle" | "loading" | "success" | "error": use ResizeObserver on an off-flow measurer span and animate explicit pixel width with a fast-damped spring (stiffness 440, damping 34) so text NEVER stretches (do not use layout scale transforms).
- State visuals: crisp spinning loader in loading state (aria-busy, blocks double submit), SVG pathLength checkmark draw in success state, gentle damped horizontal shake in error state, with automatic reset timer for uncontrolled async onAction Promises.
- Support variants ("primary" | "secondary" | "destructive"), sizes ("sm" | "md" | "lg"), controlled status + onStatusChange or uncontrolled async onAction, sr-only aria-live="polite" announcements, prefers-reduced-motion compliance, and full cleanup on unmount.`,
  props: [
    {
      name: "status",
      type: '"idle" | "loading" | "success" | "error"',
      description: {
        zh: "受控状态；省略时由 onAction 返回的 Promise 自动驱动",
        en: "Controlled status; omit to let an async onAction drive transitions",
      },
    },
    {
      name: "defaultStatus",
      type: '"idle" | "loading" | "success" | "error"',
      defaultValue: '"idle"',
      description: {
        zh: "非受控初始状态",
        en: "Initial status when uncontrolled",
      },
    },
    {
      name: "onStatusChange",
      type: "(status: TactileActionStatus) => void",
      description: {
        zh: "状态变更回调",
        en: "Callback fired whenever status changes",
      },
    },
    {
      name: "onAction",
      type: "() => void | Promise<void>",
      description: {
        zh: "点击回调；在非受控模式下返回 Promise 会自动衔接 loading / success / error",
        en: "Click handler; returning a Promise automatically drives loading, success, and error states",
      },
    },
    {
      name: "variant",
      type: '"primary" | "secondary" | "destructive"',
      defaultValue: '"primary"',
      description: {
        zh: "按钮视觉变体（主对比、次卡片、语义危险态）",
        en: "Visual variant (primary, secondary, or destructive)",
      },
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: {
        zh: "尺寸规格（最小高度不低于 32px）",
        en: "Size preset (minimum height 32px)",
      },
    },
    {
      name: "idleLabel / loadingLabel / successLabel / errorLabel",
      type: "string",
      description: {
        zh: "四个状态对应的文案，按钮会按实测宽度平滑形变",
        en: "Labels for each state; width morphs smoothly to match measured text",
      },
    },
    {
      name: "resetDelay",
      type: "number",
      defaultValue: "2000",
      description: {
        zh: "非受控成功/失败后自动复位到 idle 的毫秒数（设为 0 保持终态）",
        en: "Milliseconds before resetting uncontrolled success/error back to idle (0 disables)",
      },
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "禁用点击交互",
        en: "Disables click interactions",
      },
    },
  ],
  discovery: {
    category: "controls",
    useCases: [
      "AI 应用发布、模型部署、提交保存与异步确认按钮",
      "需要清晰加载、成功勾线与失败抖动反馈的表单主动作按钮",
      "Tactile push button with physical key-travel depth and async loading/success/error morphing",
      "Measured-width morphing CTA button that prevents text stretching during state transitions",
    ],
    searchTerms: [
      "action button",
      "tactile button",
      "push button",
      "loading button",
      "submit button",
      "morphing button",
      "async button",
      "success checkmark",
      "error shake",
      "按压按钮",
      "实体按钮",
      "键程",
      "形变按钮",
      "加载按钮",
      "提交反馈",
    ],
    visualTags: ["minimal", "tactile", "button", "neutral", "spring", "dark-light"],
    interactions: ["click", "press-depth", "width-morph", "async-state", "keyboard", "reduced-motion"],
    caveat:
      "受控模式下组件不会自动启动复位计时器，需由宿主根据业务时机将 status 切回 idle；若在表单中使用 type=\"submit\"，请配合表单 onSubmit 管理异步状态。",
  },
  stageHeight: 320,
  featured: true,
};
