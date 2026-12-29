import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "artifact-tray",
  componentName: "ArtifactTray",
  category: "ai-workflow",
  name: { zh: "任务产物托盘", en: "Artifact Tray" },
  description: {
    zh: "在一处列出 Agent 交付的文档、图片和代码，选中文件后直接打开或下载。",
    en: "Collect an agent’s documents, images, and code in one place, with keyboard selection and open or download actions.",
  },
  dependencies: ["lucide-react"],
  usage: `import { ArtifactTray } from "@/components/cuekit/artifact-tray";

<ArtifactTray
  title="Run artifacts"
  items={[{ id: "report", name: "report.md", kind: "document", detail: "8 KB" }]}
  onOpen={(item) => openArtifact(item.id)}
  onDownload={(item) => downloadArtifact(item.id)}
/>`,
  recreationPrompt: "Build a compact React artifact tray with a native radio group for keyboard selection. Identify document, image, and code outputs with restrained icons and delegate Open and Download to the host. Keep neutral surfaces and support a controlled or default selection.",
  props: [
    { name: "title", type: "string", description: { zh: "托盘标题", en: "Tray title" } },
    { name: "items", type: "readonly Artifact[]", description: { zh: "文件标识、名称、类型及可选说明", en: "Artifact IDs, filenames, kinds, and optional details" } },
    { name: "value / defaultValue", type: "string | null", description: { zh: "受控或初始文件标识，null 表示未选中", en: "Controlled or initial artifact ID. Null means no selection" } },
    { name: "onValueChange", type: "(id: string) => void", description: { zh: "选中文件时触发", en: "Called when a file is selected" } },
    { name: "onOpen / onDownload", type: "(item: Artifact) => void", description: { zh: "打开或下载文件的可选回调", en: "Optional open and download callbacks" } },
    { name: "labels", type: "Partial<ArtifactTrayLabels>", description: { zh: "覆盖英文默认操作与空态文案", en: "Override default English actions and empty state" } },
  ],
  discovery: {
    category: "workflow",
    useCases: ["Agent 任务结束后的文件交付", "Select and download a generated report, image, or code file"],
    searchTerms: ["任务产物", "生成文件", "文件交付", "下载", "成果", "artifact", "deliverables", "generated files", "agent output", "download"],
    visualTags: ["neutral", "card", "list", "dark-light"],
    interactions: ["click", "keyboard-select", "open", "download"],
    caveat: "The host supplies file access and download logic. The tray displays metadata and emits the selected record.",
  },
  stageHeight: 330,
};
