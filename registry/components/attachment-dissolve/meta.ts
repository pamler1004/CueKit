import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "attachment-dissolve",
  componentName: "AttachmentDissolve",
  category: "ai-composer",
  name: { zh: "附件聚散托盘", en: "Attachment Dissolve" },
  description: {
    zh: "上传时微粒向附件卡收拢，圆环显示进度。取消或移除时，文件原地散开，相邻卡片平滑补位。",
    en: "Particles gather around each upload as its progress ring fills. Removing a file scatters it into dust while neighboring cards slide into place.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { useState } from "react";
import { AttachmentDissolve, type Attachment } from "@/components/cuekit/attachment-dissolve";

export function Example() {
  // 用上传回调更新 progress / Update progress from your uploader.
  const [files, setFiles] = useState<Attachment[]>([
    { id: "brief", name: "Brief.pdf", kind: "pdf", size: "846 KB", progress: 100 },
    { id: "cover", name: "Cover.png", kind: "image", size: "2.4 MB", progress: 42 },
  ]);
  return <AttachmentDissolve files={files}
    onRemove={id => setFiles(items => items.filter(item => item.id !== id))} />;
}`,
  recreationPrompt: `构建受控的聊天附件托盘。上传时微粒汇聚，移除时保留原位画布约 520 毫秒，其他附件立即弹性补位。超限时轻晃并显示错误。
Build a standalone React and Tailwind attachment tray with stable file IDs, Lucide image, PDF and code icons, a 0–100 progress ring and a checkmark on completion. Use Canvas2D particles and Motion popLayout for independent exits. Stop animation frames and timers on cleanup. Keep error text and progress visible with reduced motion and use neutral light and dark tokens.`,
  props: [
    {
      name: "locale", type: '"zh" | "en"',
      description: { zh: "上传状态、取消及移除按钮的语言，默认中文", en: "Language for status and removal controls. Defaults to Chinese." },
    },
    {
      name: "files", type: "Attachment[]",
      description: {
        zh: "每项包含唯一 id、name、kind（image、pdf 或 code）、大小文案 size、进度 progress（0–100）和可选错误文案 error。",
        en: "Each item has a unique id, name, kind (image, pdf or code), size label, progress (0–100) and optional error message.",
      },
    },
    {
      name: "onRemove", type: "(id: string) => void",
      description: {
        zh: "点击取消或移除时触发。宿主应中止上传并从列表删除该项。省略时隐藏按钮。",
        en: "Abort the transfer and remove its ID from files here. Omit to hide the remove buttons.",
      },
    },
    {
      name: "className", type: "string",
      description: { zh: "托盘容器的附加样式，可限制行宽。", en: "Additional tray classes, e.g. for limiting row width." },
    },
  ],
  discovery: {
    category: "input",
    useCases: ["AI 对话的多文件附件预览", "提示词输入区取消上传", "Remove a document from a chat composer", "Show file size validation errors"],
    searchTerms: ["attachment", "file upload", "cancel", "progress ring", "particle dissolve", "附件", "上传", "取消", "移除", "超限", "粒子"],
    visualTags: ["neutral", "canvas", "particles", "spring", "dark-light"],
    interactions: ["upload-progress", "cancel", "remove", "layout-reflow", "error-shake", "reduced-motion"],
    caveat: "演示使用模拟进度。文件选择、大小校验、上传与中止均由宿主负责。 The demo simulates progress. The host handles picking, validation, upload and cancellation.",
  },
  stageHeight: 360,
  featured: true,
};
