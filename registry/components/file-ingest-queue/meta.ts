import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "file-ingest-queue",
  componentName: "FileIngestQueue",
  category: "ai-workflow",
  name: { zh: "文件入库队列", en: "File Ingest Queue" },
  description: { zh: "逐项展示文件上传进度、失败原因、重试和移除。", en: "Present per-file progress with independent retry and remove actions." },
  dependencies: ["lucide-react"],
  usage: `import { FileIngestQueue } from "@/components/cuekit/file-ingest-queue";

<FileIngestQueue
  files={[{ id: "brief", name: "brief.pdf", progress: 42, status: "uploading" }]}
  onRetry={retryUpload}
  onRemove={removeUpload}
/>`,
  recreationPrompt: "Build an accessible React and Tailwind file ingest queue. Present per-file progress with independent retry and remove actions. Use neutral CueKit surface tokens and token-based focus rings in both themes. The host owns file selection, upload, cancellation, and error details. Feed it actual per-file states.",
  props: [
    { name: "files", type: "readonly IngestFile[]", description: { zh: "进度、状态及可选失败说明，ID 唯一", en: "Progress, state, optional failure detail, and unique IDs" } },
    { name: "onRetry / onRemove", type: "(id: string) => void", description: { zh: "仅传入时显示对应操作，重试只对失败项开放", en: "Optional actions. Retry is available only on failed rows" } },
    { name: "labels", type: "Partial<FileIngestLabels>", description: { zh: "标题、空态、状态和操作文案", en: "Override the title, empty state, statuses, and action labels" } },
  ],
  discovery: {
    category: "workflow",
    useCases: ["批量导入文件", "Bulk file uploads"],
    searchTerms: ["文件入库", "上传队列", "多文件进度", "上传重试", "upload queue", "file ingestion", "batch upload", "retry attachment"],
    visualTags: ["neutral", "dark-light", "meter"],
    interactions: ["progress", "retry", "remove"],
    caveat: "The host owns file selection, upload, cancellation, and error details. Feed it actual per-file states.",
  },
  stageHeight: 340,
};
