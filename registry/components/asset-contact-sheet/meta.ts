import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "asset-contact-sheet",
  componentName: "AssetContactSheet",
  category: "surfaces",
  name: { zh: "素材选片接触表", en: "Asset Contact Sheet" },
  description: { zh: "保留相片编号、预览与当前选择说明，支持键盘选片。", en: "Select one real thumbnail in a labelled photography contact sheet with a stable index." },
  dependencies: ["lucide-react"],
  usage: `import { AssetContactSheet } from "@/components/cuekit/asset-contact-sheet";

<AssetContactSheet assets={[
  { id: "north", title: "North facade", image: "/images/north.webp", detail: "Morning light" },
]} onValueChange={selectPhoto} />`,
  recreationPrompt: "Build an accessible React and Tailwind asset contact sheet. Select one real thumbnail in a labelled photography contact sheet with a stable index. Use neutral CueKit surface tokens and token-based focus rings in both themes. Supply thumbnail URLs and meaningful titles. This component selects one asset. It does not upload, crop, or edit images.",
  props: [
    { name: "assets", type: "readonly ContactSheetAsset[]", description: { zh: "唯一 ID、图像地址、名称和可选说明", en: "Unique ID, image URL, name, and optional description" } },
    { name: "value / defaultValue", type: "string", description: { zh: "受控或初始选中素材 ID", en: "Controlled or initial asset ID" } },
    { name: "onValueChange", type: "(asset: ContactSheetAsset) => void", description: { zh: "返回完整的已选素材", en: "Receive the selected asset object" } },
    { name: "label", type: "string", description: { zh: "图片组选项名称", en: "Thumbnail group label" } },
  ],
  discovery: {
    category: "cards",
    useCases: ["为画廊挑选主图", "Select a gallery image"],
    searchTerms: ["选片", "联系印样", "图像素材选择", "缩略图编号", "photo contact sheet", "asset selection", "thumbnail grid", "image proofing"],
    visualTags: ["neutral", "dark-light", "gallery"],
    interactions: ["select", "preview", "arrow-keys"],
    caveat: "Supply thumbnail URLs and meaningful titles. This component selects one asset. It does not upload, crop, or edit images.",
  },
  stageHeight: 310,
};
