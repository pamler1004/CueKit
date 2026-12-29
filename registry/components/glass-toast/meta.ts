import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "glass-toast",
  componentName: "GlassToastStack",
  category: "feedback",
  name: { zh: "磨砂通知栈", en: "Glass Toast Stack" },
  description: {
    zh: "将多条通知叠成轻薄的磨砂卡片，悬停或聚焦即可展开，支持撤销等快捷操作。",
    en: "Frosted notifications that fan out on hover or focus, with optional inline actions.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { useState } from "react";
import { GlassToastStack, type GlassToastItem } from "./glass-toast";

export function Example() {
  const [items, setItems] = useState<GlassToastItem[]>([
    { id: "save", variant: "success", title: "更改已保存" },
    { id: "sync", variant: "loading", title: "正在同步" },
  ]);
  return <GlassToastStack items={items}
    onDismiss={id => setItems(list => list.filter(item => item.id !== id))} />;
}`,
  recreationPrompt: "Build a standalone React + Motion frosted toast stack using neutral Tailwind tokens. Show four keyed items with depth and 10px offsets. Fan out on hover, keyboard focus or toggle with a 450/34 spring. Include accessible status icons, optional actions, dismissal, controlled and initial lists, and reduced motion.",
  props: [
    { name: "items", type: "readonly GlassToastItem[]", description: {
      zh: "受控列表，最新在前。每项含唯一 id、title，可选 variant 和 action（label、onClick）。",
      en: "Newest first. Each item needs a unique id and title, with optional variant and action (label, onClick).",
    } },
    { name: "defaultItems", type: "readonly GlassToastItem[]", defaultValue: "[]", description: {
      zh: "非受控初始通知列表", en: "Initial uncontrolled notifications",
    } },
    { name: "onDismiss", type: "(id: string) => void", description: {
      zh: "点击关闭或完成操作时触发，受控模式需同步删除该项", en: "Remove the item in controlled mode after dismissal or action.",
    } },
    { name: "labels", type: "Partial<GlassToastLabels>", description: {
      zh: "覆盖区域名、展开/收起、关闭与状态播报等无障碍文案，默认中文", en: "Override region, expand/collapse, dismiss and status announcement strings (Chinese by default).",
    } },
    { name: "className", type: "string", description: { zh: "外层容器样式", en: "Classes for the outer region" } },
  ],
  discovery: {
    category: "feedback",
    useCases: ["保存成功后提示", "归档后撤销", "Background sync feedback", "Undo a recent action"],
    searchTerms: ["toast", "notification stack", "snackbar", "frosted glass", "undo", "success", "warning", "error", "loading", "堆叠通知", "消息提示", "磨砂玻璃", "操作反馈", "撤销", "加载中", "失败提醒"],
    visualTags: ["neutral", "glass", "stack", "dark-light"],
    interactions: ["hover", "focus", "expand", "dismiss", "action", "reduced-motion"],
    caveat: "只展示前四条单行通知，长标题会截断。定位、自动过期和业务撤销逻辑由宿主负责。",
  },
  stageHeight: 440,
};
