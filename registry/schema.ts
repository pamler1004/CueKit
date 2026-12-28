export type CueCategoryId =
  | "ai-feedback"
  | "ai-composer"
  | "ai-workflow"
  | "controls"
  | "surfaces";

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
      zh: "Agent 状态胶囊、推理轨迹与生成进度提示",
      en: "Agent status pills, reasoning traces, and generation feedback",
    },
  },
  {
    id: "ai-composer",
    label: { zh: "AI 输入与操作", en: "AI Composer & Actions" },
    description: {
      zh: "智能提示词输入框、流式输出操作栏与快捷指令",
      en: "Prompt composers, streaming action bars, and quick commands",
    },
  },
  {
    id: "ai-workflow",
    label: { zh: "AI 工具与轨迹", en: "AI Tools & Traces" },
    description: {
      zh: "工具调用卡片、步骤执行流与结果折叠检查器",
      en: "Tool-call cards, step execution traces, and inspectable results",
    },
  },
  {
    id: "controls",
    label: { zh: "通用交互控件", en: "General Controls" },
    description: {
      zh: "高质感按钮、开关、分段选择等日常基础控件",
      en: "Tactile buttons, toggles, and segmented controls",
    },
  },
  {
    id: "surfaces",
    label: { zh: "卡片与材质", en: "Cards & Surfaces" },
    description: {
      zh: "带细腻光影与微交互的展示容器与表面材质",
      en: "Tactile cards, glass layers, and interactive containers",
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
  category: "feedback" | "input" | "workflow" | "controls" | "cards";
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
