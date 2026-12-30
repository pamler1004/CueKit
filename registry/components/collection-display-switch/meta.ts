import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "collection-display-switch",
  componentName: "CollectionDisplaySwitch",
  category: "navigation",
  name: { zh: "集合视图切换器", en: "Collection Display Switch" },
  description: { zh: "在网格、列表和紧凑三种布局间切换，条目随布局原位移动。", en: "Switch between grid, list, and compact layouts while the same items move into their new positions." },
  dependencies: ["lucide-react", "motion"],
  usage: `import { CollectionDisplaySwitch } from "@/components/cuekit/collection-display-switch";

<CollectionDisplaySwitch value={view} onValueChange={setView} items={collectionItems} />`,
  recreationPrompt: "Build an accessible React and Tailwind collection display switch. Switch between grid, list, and compact layouts while the same items move into their new positions. Use neutral CueKit surface tokens and token-based focus rings in both themes. Pass lightweight items for the built-in layout, or apply the selected layout to your own collection.",
  props: [
    { name: "items", type: "readonly DisplayItem[]", description: { zh: "可选集合条目，包含唯一 ID、名称、附注和装饰图标", en: "Optional collection items with a unique ID, label, detail, and decorative icon" } },
    { name: "value / defaultValue", type: "\"grid\" | \"list\" | \"compact\"", description: { zh: "受控视图或初始视图，默认网格", en: "Controlled or initial layout, defaults to grid" } },
    { name: "onValueChange", type: "(value: DisplayLayout) => void", description: { zh: "视图偏好回调", en: "Receive the selected view" } },
    { name: "labels", type: "Partial<CollectionDisplayLabels>", description: { zh: "组名和各视图文案", en: "Override group and layout labels" } },
  ],
  discovery: {
    category: "navigation",
    useCases: ["浏览素材集合", "Browse asset collections"],
    searchTerms: ["集合布局", "视图切换", "紧凑列表", "列表网格", "collection layout", "grid list toggle", "density switch", "view preference"],
    visualTags: ["neutral", "dark-light", "spring"],
    interactions: ["select", "arrow-keys", "tap"],
    caveat: "Pass lightweight items for the built-in layout, or apply the selected layout to your own collection.",
  },
  stageHeight: 280,
};
