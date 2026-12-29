import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "morphing-dialog",
  componentName: "MorphingDialog",
  category: "feedback",
  name: { zh: "原位形变弹窗", en: "Morphing Dialog" },
  description: {
    zh: "测量触发按钮或卡片的精确屏幕坐标，以快阻尼弹簧从原位平滑生长为居中磨砂弹窗，内部固定宽度杜绝文字拉伸变形，支持焦点陷阱、Escape 关闭与回弹归位。",
    en: "Measures the trigger button's exact viewport rectangle and morphs smoothly into a centered frosted dialog with fast-damped springs and zero text warping, complete with focus trapping, Escape dismissal, and spring return to origin.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { MorphingDialog } from "@/components/cuekit/morphing-dialog";

export function Example() {
  return (
    <MorphingDialog
      title="Inference Snapshot"
      description="Review active runtime settings before applying."
      triggerClassName="rounded-full border border-border bg-card px-4 py-2 text-sm"
      trigger={<span>Open settings</span>}
    >
      <p className="text-sm text-muted-foreground">Temperature: 0.35 · Context: 128k</p>
    </MorphingDialog>
  );
}`,
  recreationPrompt: `构建独立的 React + Motion 原位形变弹窗（MorphingDialog）。打开时通过 getBoundingClientRect() 记录触发元素中心偏移、宽度与圆角，通过 createPortal 挂载毛玻璃遮罩与外壳容器，以 420/34 弹簧平滑过渡 x、y、width 与 borderRadius 至视口居中位置；内部内容容器固定目标宽度以避免任何文字折行或缩放变形。支持受控/非受控 open、Tab 焦点循环陷阱、Escape 与遮罩点击关闭、背景滚动锁定、关闭后焦点归位与 prefers-reduced-motion。
Build a standalone React + Motion origin-morphing dialog (MorphingDialog) with neutral Tailwind tokens. On open, capture the trigger's getBoundingClientRect() and borderRadius, mount a frosted backdrop and modal shell via createPortal, and animate x, y, width, and borderRadius with a 420/34 spring while pinning the inner content to targetWidth so text never warps or reflows. Support controlled/uncontrolled open, Tab focus trapping, Escape & backdrop dismissal, body scroll lock, focus restoration, and prefers-reduced-motion.`,
  props: [
    {
      name: "trigger",
      type: "ReactNode",
      description: {
        zh: "触发按钮内部渲染的自定义内容（按钮或卡片布局）。",
        en: "Custom content rendered inside the trigger button.",
      },
    },
    {
      name: "title",
      type: "string",
      description: {
        zh: "展开弹窗的标题文案。",
        en: "Heading displayed in the expanded dialog header.",
      },
    },
    {
      name: "description",
      type: "string",
      description: {
        zh: "可选副标题描述，自动关联 aria-describedby。",
        en: "Optional description below the heading, wired to aria-describedby.",
      },
    },
    {
      name: "badge",
      type: "ReactNode",
      description: {
        zh: "标题上方的可选徽标插槽。",
        en: "Optional badge rendered above the dialog title.",
      },
    },
    {
      name: "children",
      type: "ReactNode",
      description: {
        zh: "弹窗主体内容区域。",
        en: "Main content rendered inside the dialog body.",
      },
    },
    {
      name: "footer",
      type: "ReactNode",
      description: {
        zh: "可选底部操作栏插槽。",
        en: "Optional footer action bar.",
      },
    },
    {
      name: "open",
      type: "boolean",
      description: {
        zh: "受控展开状态。",
        en: "Controlled open state.",
      },
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "false",
      description: {
        zh: "非受控初始展开状态。",
        en: "Initial open state in uncontrolled mode.",
      },
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      description: {
        zh: "弹窗打开或关闭时触发的回调。",
        en: "Callback fired when open state changes.",
      },
    },
    {
      name: "maxWidth",
      type: "number",
      defaultValue: "460",
      description: {
        zh: "弹窗最大宽度（像素），窄屏下自动贴合视口。",
        en: "Maximum dialog width in pixels, clamped to the viewport.",
      },
    },
    {
      name: "closeLabel",
      type: "string",
      defaultValue: '"Close dialog"',
      description: {
        zh: "右上角关闭按钮的无障碍标签。",
        en: "Accessible aria-label for the close button.",
      },
    },
  ],
  discovery: {
    category: "overlays",
    useCases: [
      "卡片或按钮原位展开为居中配置弹窗",
      "AI 参数面板、凭证详情与确认弹框",
      "Origin-to-center modal dialog for configuration panels",
      "Smooth card-to-modal detail expansion with focus trap",
    ],
    searchTerms: [
      "dialog",
      "modal",
      "morphing dialog",
      "morphing modal",
      "overlay",
      "frosted modal",
      "focus trap",
      "spring dialog",
      "形变弹窗",
      "模态框",
      "弹窗",
      "毛玻璃浮层",
      "原位展开",
    ],
    visualTags: ["neutral", "modal", "frosted-backdrop", "spring", "dark-light"],
    interactions: [
      "click-to-open",
      "origin-morph",
      "focus-trap",
      "escape-dismiss",
      "outside-click",
      "reduced-motion",
    ],
    caveat:
      "弹窗通过 createPortal 挂载至 document.body，仅在客户端水合后渲染；若触发元素在弹窗打开期间发生滚动位移，关闭回弹仍基于打开瞬间的坐标快照。 Mounts via createPortal to document.body after client hydration; return animation targets the trigger rectangle captured when the dialog opened.",
  },
  stageHeight: 380,
  featured: true,
};
