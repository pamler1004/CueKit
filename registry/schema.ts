export type CueCategoryId =
  | "ai-feedback"
  | "ai-composer"
  | "ai-workflow"
  | "creative-motion"
  | "navigation"
  | "surfaces"
  | "controls"
  | "feedback";

export type DemoLocale = "zh" | "en";

export interface CueDemoProps {
  compact?: boolean;
  locale?: DemoLocale;
}

export interface CueCategoryDefinition {
  id: CueCategoryId;
  label: {
    zh: string;
    en: string;
  };
  description: {
    zh: string;
    en: string;
  };
}

export const CUE_CATEGORIES: readonly CueCategoryDefinition[] = [
  {
    id: "ai-feedback",
    label: { zh: "AI 思考与反馈", en: "AI Feedback & Status" },
    description: {
      zh: "Agent 状态胶囊、推理轨迹、粒子场与生图显影",
      en: "Agent status pills, reasoning traces, particle fields, and generation reveals",
    },
  },
  {
    id: "ai-composer",
    label: { zh: "AI 输入与指令", en: "AI Composer & Commands" },
    description: {
      zh: "提示词输入框、语音声波、附件消散与径向指令盘",
      en: "Prompt composers, voice waveforms, attachment dissolves, and command menus",
    },
  },
  {
    id: "ai-workflow",
    label: { zh: "AI 工具与协作", en: "AI Tools & Workflow" },
    description: {
      zh: "工具调用卡片、代码 Diff、上下文仪与多人协作轨迹",
      en: "Tool-call cards, code diffs, context meters, and multi-agent traces",
    },
  },
  {
    id: "creative-motion",
    label: { zh: "创意物理与动效", en: "Creative Motion & Physics" },
    description: {
      zh: "粒子消散、弹性分栏、磁吸按钮、长按蓄力与液态菜单",
      en: "Dust disintegration, elastic panes, magnetic buttons, hold-to-confirm, and gooey menus",
    },
  },
  {
    id: "navigation",
    label: { zh: "导航与空间定位", en: "Navigation & Wayfinding" },
    description: {
      zh: "流体标签页、航迹目录、悬浮胶囊导航与动态岛操作栏",
      en: "Fluid tabs, sailing TOC, floating pill navbars, and morphing docks",
    },
  },
  {
    id: "surfaces",
    label: { zh: "卡片与画廊材质", en: "Cards & Surfaces" },
    description: {
      zh: "聚光卡片、叠牌滑动栈、全息微倾、风琴画廊与拟物票据",
      en: "Spotlight cards, swipeable decks, holographic tilt, accordions, and tactile surfaces",
    },
  },
  {
    id: "controls",
    label: { zh: "精密表单与控件", en: "Tactile Controls" },
    description: {
      zh: "触感开关、分段选择器、验证码框、机械滚轮与弹性滑块",
      en: "Tactile switches, segmented controls, OTP inputs, number tickers, and elastic sliders",
    },
  },
  {
    id: "feedback",
    label: { zh: "通知浮层与数据", en: "Overlays & Telemetry" },
    description: {
      zh: "毛玻璃通知栈、流体 Tooltip、形变弹窗与微折线指标卡",
      en: "Glass toasts, fluid tooltips, morphing dialogs, and interactive sparkline cards",
    },
  },
] as const;

export interface ComponentPropDoc {
  name: string;
  type: string;
  defaultValue?: string;
  description: {
    zh: string;
    en: string;
  };
}

export interface ComponentDiscoveryMeta {
  /** Task-oriented category used in AI search index */
  category:
    | "feedback"
    | "input"
    | "workflow"
    | "motion"
    | "navigation"
    | "controls"
    | "cards"
    | "overlays";
  /** Concrete scenarios (bilingual) */
  useCases: string[];
  /** Keywords & synonyms for deterministic AI recommend matching */
  searchTerms: string[];
  /** Visual style tags (supports --exclude-tag in Skill CLI) */
  visualTags: string[];
  /** Interaction primitives supported */
  interactions: string[];
  /** Honest limitations & integration caveats for AI agents */
  caveat: string;
}

export interface ComponentMeta {
  slug: string;
  componentName: string;
  category: CueCategoryId;
  name: {
    zh: string;
    en: string;
  };
  description: {
    zh: string;
    en: string;
  };
  dependencies: string[];
  registryDependencies?: string[];
  /** Optional extra files besides index.tsx inside the component folder */
  files?: string[];
  usage: string;
  recreationPrompt: string;
  props: ComponentPropDoc[];
  discovery: ComponentDiscoveryMeta;
  /** Showcase preview layout hint */
  stageHeight?: number;
  featured?: boolean;
}
