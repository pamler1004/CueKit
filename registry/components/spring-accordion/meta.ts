import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "spring-accordion",
  componentName: "SpringAccordion",
  category: "surfaces",
  name: {
    zh: "实测快阻尼手风琴",
    en: "Spring Accordion",
  },
  description: {
    zh: "基于 ResizeObserver 实测内容高度的触感折叠面板组：展开时按快阻尼曲线平滑撑开并让相邻卡片自然让位，收起更利落且零文字缩放畸变；支持单选/多选模式、等宽步骤序号徽标与完整 WAI-ARIA 标题键盘导航。",
    en: "A tactile multi-item accordion driven by ResizeObserver-measured panel height so expanding cards lift cleanly while siblings shift with zero text distortion. Supports single and multiple modes, tabular-nums step badges, and full Arrow/Home/End header navigation.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { SpringAccordion } from "@/components/cuekit/spring-accordion";

export function Example() {
  return (
    <SpringAccordion
      type="single"
      collapsible
      defaultValue="context"
      items={[
        { id: "context", title: "Context Retrieval", badge: "32ms", content: "Pulls high-signal symbols inside the token budget." },
        { id: "verify", title: "Sandboxed Verification", badge: "140ms", content: "Runs type checks and returns concise diagnostics." },
      ]}
    />
  );
}`,
  recreationPrompt: `Create a standalone React 19 + Tailwind CSS v4 + Motion + Lucide component named SpringAccordion following CueKit's Design Constitution.
Requirements:
- Multi-item accordion supporting type="single" | "multiple", collapsible (default true), controlled (value + onValueChange) and uncontrolled (defaultValue) state, optional monospace index telemetry badges (01, 02, 03), and per-item subtitle/badge/disabled fields.
- Measure each panel's inner content height via ResizeObserver and animate height + opacity directly (expand 280ms [0.22, 1, 0.36, 1]; collapse 180ms [0.4, 0, 1, 1]) so sibling cards shift cleanly with ZERO text distortion (never use layout scale transforms).
- Collapsed panels set aria-hidden and inert so hidden interactive children cannot receive Tab focus.
- Full WAI-ARIA accordion semantics: h3 > button with aria-expanded & aria-controls, panel with role="region" & aria-labelledby, and ArrowDown/ArrowUp/Home/End keyboard focus movement across non-disabled headers.
- Pure CueKit neutral surface tokens (subtle elevation lift when open), dynamic prefers-reduced-motion support, and full ResizeObserver cleanup.`,
  props: [
    {
      name: "items",
      type: "readonly SpringAccordionItem[]",
      description: {
        zh: "折叠项数组（含 id、title、可选 subtitle/badge、content 与 disabled）",
        en: "Accordion items containing id, title, optional subtitle/badge, content, and disabled",
      },
    },
    {
      name: "type",
      type: '"single" | "multiple"',
      defaultValue: '"single"',
      description: {
        zh: "单选折叠或允许同时展开多项",
        en: "Single-item or multi-item expansion mode",
      },
    },
    {
      name: "collapsible",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "单选模式下是否允许收起当前唯一展开项",
        en: "Whether the active item can be collapsed in single mode",
      },
    },
    {
      name: "value / defaultValue",
      type: "string | string[]",
      description: {
        zh: "受控或非受控展开项 id（单选传字符串，多选传数组）",
        en: "Controlled or initial open item id(s)",
      },
    },
    {
      name: "onValueChange",
      type: "(value: string | string[]) => void",
      description: {
        zh: "展开状态变更回调",
        en: "Callback invoked when expanded items change",
      },
    },
    {
      name: "showIndex",
      type: "boolean",
      defaultValue: "true",
      description: {
        zh: "是否在标题左侧显示等宽 01 / 02 步骤编号",
        en: "Whether to render tabular-nums 01 / 02 index telemetry badges",
      },
    },
    {
      name: "ariaLabel",
      type: "string",
      defaultValue: '"Accordion"',
      description: {
        zh: "手风琴区域无障碍名称",
        en: "Accessible label for the accordion region",
      },
    },
  ],
  discovery: {
    category: "cards",
    useCases: [
      "AI 工作流步骤说明、推理过程折叠详情与工具配置面板",
      "FAQ 问答列表、参数分组设置与文档折叠目录",
      "Measured-height tactile accordion with smooth sibling shift and zero text distortion",
      "Accessible single/multiple collapsible cards with Arrow/Home/End keyboard navigation",
    ],
    searchTerms: [
      "accordion",
      "collapsible",
      "disclosure",
      "faq",
      "expandable card",
      "spring accordion",
      "measured height",
      "手风琴",
      "折叠面板",
      "展开收起",
      "问答列表",
      "卡片折叠",
    ],
    visualTags: ["minimal", "tactile", "cards", "neutral", "spring", "dark-light"],
    interactions: ["click", "expand-collapse", "measured-height", "keyboard", "reduced-motion"],
    caveat:
      "折叠内容始终保留在 DOM 中以便 ResizeObserver 精确测量高度（收起态自动附加 inert 与 aria-hidden）；若单个面板内含极重型异步图表，建议在展开后再挂载重型子节点。",
  },
  stageHeight: 320,
};
