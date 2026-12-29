import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "magnetic-command-dock",
  componentName: "MagneticCommandDock",
  category: "controls",
  name: {
    zh: "磁性快捷指令坞",
    en: "Magnetic Command Dock",
  },
  description: {
    zh: "指针滑过时按连续高斯曲线弹性放大抬升的 AI 快捷指令栏，自带弹簧提示胶囊与点按微弹确认反馈。",
    en: "A Gaussian magnetic dock for AI quick actions with continuous spring magnification, floating tooltips, and tactile press feedback.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { MagneticCommandDock } from "@/components/cuekit/magnetic-command-dock";

export function Example() {
  return (
    <MagneticCommandDock
      onSelect={(item) => console.log("Triggered:", item.id)}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named MagneticCommandDock.
Requirements:
- Horizontal pill dock containing AI quick action icon buttons (e.g., Reason, Search, Code, Rewrite, Voice, Export).
- Tracks horizontal pointer position with Framer Motion useMotionValue, computing smooth Gaussian magnification per icon (42px resting -> 58px peak) via useTransform + useSpring (stiffness 340, damping 24).
- Hovered icon lifts gently and reveals a crisp tooltip pill above it; clicking triggers a tactile press spring and fires onSelect(item).
- Gracefully disables magnification under prefers-reduced-motion or coarse touch pointers while keeping keyboard focus accessibility.`,
  props: [
    {
      name: "items",
      type: "DockCommandItem[]",
      description: { zh: "自定义指令列表（id、label、shortcut、icon）", en: "Custom list of dock action items" },
    },
    {
      name: "activeId",
      type: "string",
      description: { zh: "当前高亮激活的指令 id", en: "Currently active command id" },
    },
    {
      name: "onSelect",
      type: "(item: DockCommandItem) => void",
      description: { zh: "点击指令图标时的回调", en: "Fired when a dock command is triggered" },
    },
    {
      name: "className",
      type: "string",
      description: { zh: "外层容器附加类名", en: "Additional wrapper classes" },
    },
    {
      name: "ariaLabel",
      type: "string",
      description: { zh: "工具栏无障碍名称，默认「AI 快捷指令坞」", en: "Accessible toolbar name; defaults to Chinese, pass a localized string" },
    },
  ],
  discovery: {
    category: "controls",
    useCases: [
      "AI 画布、编辑器或 Agent 工作台底部的悬浮快捷指令栏",
      "带磁性放大手感的工具切换与常用命令坞",
      "Floating magnetic AI command dock with spring magnification and tooltips",
    ],
    searchTerms: [
      "dock",
      "magnetic",
      "toolbar",
      "command",
      "quick actions",
      "macos",
      "floating",
      "磁性",
      "指令坞",
      "快捷栏",
      "悬浮栏",
      "放大",
      "工具栏",
    ],
    visualTags: ["minimal", "dock", "spring", "pill", "tactile", "neutral", "dark-light"],
    interactions: ["hover", "magnetic", "click", "keyboard", "reduced-motion"],
    caveat: "连续磁性放大仅在精细指针设备（鼠标/触控板）且未开启减少动态效果时激活；触屏与键盘访问保持标准 42px 稳定点击热区。",
  },
  stageHeight: 320,
  featured: true,
};
