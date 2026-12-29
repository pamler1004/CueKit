import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "slide-to-confirm",
  componentName: "SlideToConfirm",
  category: "controls",
  name: {
    zh: "滑轨确认开关",
    en: "Slide To Confirm",
  },
  description: {
    zh: "面向发布、支付与销毁等不可逆操作的触感滑轨确认控件：中性凹槽轨道搭配光学扫光文案，指针捕获拖动至 92% 阻尼锁止点平滑形变为已确认态，提前松手快阻尼弹簧回弹，完整支持键盘操作。",
    en: "A tactile slide-to-confirm track for irreversible actions like deploys, payments, and deletions. Features a sculpted neutral track, masked shimmer prompt, pointer-capture dragging with 92% lock resistance, damped spring snap-back, and full keyboard accessibility.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { SlideToConfirm } from "@/components/cuekit/slide-to-confirm";

export function Example() {
  return (
    <SlideToConfirm
      label="Slide to deploy"
      confirmedLabel="Deployed to production"
      onConfirm={() => console.log("Deployed")}
      onReset={() => console.log("Reset")}
    />
  );
}`,
  recreationPrompt: `Create a standalone React 19 + Tailwind CSS v4 + Motion + Lucide component named SlideToConfirm following CueKit's Unified Sensory Grammar.
Requirements:
- Sculpted neutral track (h-[52px], rounded-full, bg-muted/70, ring-1 ring-inset ring-foreground/[0.07]) with a GPU clip-path progress fill aligned to the thumb leading edge.
- Centered masked optical shimmer prompt text using currentColor (zero hardcoded hex) that fades and drifts smoothly as the thumb advances.
- Circular high-contrast thumb (bg-foreground text-background) with setPointerCapture dragging, ResizeObserver track measurement, subtle progressive mechanical resistance approaching the 92% lock threshold, damped spring snap-back (stiffness 440, damping 33) on early release, and seamless morph into a confirmed checkmark state with optional inline reset button.
- Support variant ("neutral" | "danger"), controlled (confirmed + onConfirmedChange) and uncontrolled (defaultConfirmed) state, keyboard Enter/Space/ArrowRight/ArrowLeft/Escape access, prefers-reduced-motion compliance, and full cleanup on unmount.`,
  props: [
    {
      name: "label",
      type: "string",
      defaultValue: '"Slide to confirm"',
      description: {
        zh: "轨道中央展示的滑动提示文案",
        en: "Prompt text rendered inside the track before confirmation",
      },
    },
    {
      name: "confirmedLabel",
      type: "string",
      defaultValue: '"Confirmed"',
      description: {
        zh: "滑过阈值锁定确认后的提示文案",
        en: "Label displayed once the slide locks into the confirmed state",
      },
    },
    {
      name: "variant",
      type: '"neutral" | "danger"',
      defaultValue: '"neutral"',
      description: {
        zh: "语义风格：中性发布态或危险销毁态",
        en: "Semantic tone: neutral high-contrast or destructive danger",
      },
    },
    {
      name: "threshold",
      type: "number",
      defaultValue: "0.92",
      description: {
        zh: "触发锁定确认所需的进度阈值（0.75–0.99）",
        en: "Progress ratio (0.75–0.99) required to lock and confirm",
      },
    },
    {
      name: "confirmed",
      type: "boolean",
      description: {
        zh: "受控确认状态",
        en: "Controlled confirmed state",
      },
    },
    {
      name: "defaultConfirmed",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "非受控初始确认状态",
        en: "Initial confirmed state when uncontrolled",
      },
    },
    {
      name: "onConfirmedChange",
      type: "(confirmed: boolean) => void",
      description: {
        zh: "确认状态变化回调",
        en: "Fired whenever the confirmed state changes",
      },
    },
    {
      name: "onConfirm",
      type: "() => void",
      description: {
        zh: "滑过锁止点完成确认时触发",
        en: "Fired once the thumb crosses the threshold and locks",
      },
    },
    {
      name: "onReset",
      type: "() => void",
      description: {
        zh: "可选重置回调；传入后在已确认态展示内联重置按钮",
        en: "Optional reset handler; renders an inline reset action when confirmed",
      },
    },
    {
      name: "resetLabel",
      type: "string",
      defaultValue: '"Reset"',
      description: {
        zh: "已确认态内联重置按钮文案",
        en: "Label for the optional inline reset button",
      },
    },
    {
      name: "disabled",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "禁用拖动与键盘交互",
        en: "Disables pointer dragging and keyboard confirmation",
      },
    },
    {
      name: "ariaLabel",
      type: "string",
      description: {
        zh: "自定义无障碍名称，默认沿用 label",
        en: "Custom accessible name; defaults to label",
      },
    },
    {
      name: "className",
      type: "string",
      description: {
        zh: "轨道容器附加样式类",
        en: "Additional classes applied to the track container",
      },
    },
  ],
  discovery: {
    category: "controls",
    useCases: [
      "生产环境发布、账单扣款、密钥轮换等需要防误触的滑动确认条",
      "替代模态二次弹窗的轻量高危操作滑轨开关",
      "Slide-to-confirm track for deployments, payments, and destructive cluster actions",
      "Keyboard-accessible drag-to-confirm control with spring snap-back and lock resistance",
    ],
    searchTerms: [
      "slide to confirm",
      "swipe to confirm",
      "slider confirm",
      "slide to unlock",
      "deploy confirm",
      "destructive",
      "drag confirm",
      "tactile track",
      "滑动确认",
      "滑轨确认",
      "防误触",
      "滑动解锁",
      "发布确认",
      "删除确认",
    ],
    visualTags: ["minimal", "tactile", "pill", "neutral", "spring", "shimmer", "dark-light"],
    interactions: ["drag", "pointer-capture", "spring-snap-back", "lock-detent", "keyboard", "reduced-motion"],
    caveat:
      "组件默认最大宽度 340px（可通过 className 覆写）。不可逆业务请在 onConfirm 中接入服务端幂等校验，不要仅依赖前端锁止态。",
  },
  stageHeight: 320,
  featured: true,
};
