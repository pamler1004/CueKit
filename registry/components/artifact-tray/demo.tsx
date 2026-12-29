import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { ArtifactTray, type Artifact } from "./index";

const samples = {
  notes: "# Review notes\n\n- Validate focus after closing the dialog.\n- Confirm labels in both locales.\n",
  export: JSON.stringify({ review: "catalog", suggestions: 3, status: "ready" }, null, 2),
  tokens: ":root {\n  --stage: oklch(0.968 0 0);\n  --stage-radius: 16px;\n}\n",
};

const artifacts = [
  { id: "notes", name: "review-notes.md", kind: "document", detail: "MD" },
  { id: "export", name: "review-items.json", kind: "code", detail: "JSON" },
  { id: "tokens", name: "gallery-tokens.css", kind: "code", detail: "CSS" },
] satisfies Artifact[];

function sampleFor(item: Artifact) {
  return samples[item.id as keyof typeof samples];
}

export default function Demo({ compact = false, locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  const [preview, setPreview] = React.useState<Artifact>();

  function download(item: Artifact) {
    const url = URL.createObjectURL(new Blob([sampleFor(item)], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = item.name;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-3">
      <ArtifactTray
        title={zh ? "审阅产物" : "Review artifacts"}
        items={artifacts}
        labels={zh ? { empty: "暂无产物", open: "打开", download: "下载" } : undefined}
        onValueChange={() => setPreview(undefined)}
        onOpen={setPreview}
        onDownload={download}
      />
      {!compact && preview && (
        <div className="w-full max-w-[390px] min-w-0 rounded-xl bg-card px-3 py-2.5">
          <p role="status" className="break-all font-mono text-[11px] text-muted-foreground">{preview.name}</p>
          <pre className="mt-1 max-h-28 overflow-auto whitespace-pre-wrap break-words font-mono text-xs text-foreground">{sampleFor(preview)}</pre>
        </div>
      )}
    </div>
  );
}
