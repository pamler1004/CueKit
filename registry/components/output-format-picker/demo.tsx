import type { CueDemoProps } from "../../schema";
import { OutputFormatPicker } from "./index";

export default function Demo({ locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  const title = zh ? "北厅照明" : "North Gallery Lighting";
  const status = zh ? "待校对" : "In review";
  const description = zh ? "校对照明参数与作品说明。" : "Review the lighting parameters and captions.";
  return (
    <div className="w-full max-w-md">
      <OutputFormatPicker label={zh ? "导出格式" : "Export format"} previewLabel={zh ? "格式示例" : "Format example"} formats={[
        { id: "markdown", label: "Markdown", extension: ".md", sample: `# ${title}\n\n**${status}**\n\n${description}` },
        { id: "json", label: "JSON", extension: ".json", sample: JSON.stringify({ title, status, description }, null, 2) },
        { id: "text", label: zh ? "纯文本" : "Plain text", extension: ".txt", sample: `${title}\n${status}\n${description}` },
      ]} />
    </div>
  );
}
