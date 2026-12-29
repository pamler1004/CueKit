import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { PromptComposer, type PromptAttachment, type PromptSubmitPayload } from "./index";

const copy = {
  zh: {
    sample: "设计变量.css", hint: "拖入文件或按 / 选择指令，回车发送，Shift + 回车换行。",
    stopped: "已停止生成", done: "生成完成，可以继续提问。",
    fast: "快速", reason: "思考", search: "联网搜索",
  },
  en: {
    sample: "design-tokens.css", hint: "Drop files or type / for commands. Enter to send, Shift + Enter for a new line.",
    stopped: "Generation stopped", done: "Complete. Ask a follow-up question.",
    fast: "Fast", reason: "Think", search: "Web search",
  },
};

export default function PromptComposerDemo({ compact = false, locale = "zh" }: CueDemoProps) {
  const [status, setStatus] = React.useState<"hint" | "done" | "stopped" | "sending">("hint");
  const [files, setFiles] = React.useState<PromptAttachment[]>([{ id: "sample", name: copy[locale].sample, size: "4.2 KB" }]);
  const [sent, setSent] = React.useState<Pick<PromptSubmitPayload, "mode" | "prompt"> & { count: number }>();
  const labels = copy[locale];

  React.useEffect(() => {
    if (status !== "sending") return;
    const timer = window.setTimeout(() => setStatus("done"), 2600);
    return () => window.clearTimeout(timer);
  }, [status]);

  return (
    <div inert={compact} className={`flex w-full min-w-0 flex-col items-center gap-4 ${compact ? "max-w-[420px]" : "max-w-lg"}`}>
      <PromptComposer locale={locale} isGenerating={status === "sending"}
        attachments={files.map(file => file.id === "sample" ? { ...file, name: labels.sample } : file)}
        onAttachmentsChange={setFiles}
        onSubmit={({ prompt, mode, attachments }) => {
          setSent({ prompt, mode, count: attachments.length });
          setStatus("sending");
        }}
        onStop={() => setStatus("stopped")}
      />
      {!compact && <p role="status" className="max-w-full text-center text-[13px] leading-5 text-muted-foreground [overflow-wrap:anywhere]">
        {status !== "sending" ? labels[status] : sent && <>
          {labels[sent.mode]} · <span className="font-mono tabular-nums">{sent.count}</span>
          {locale === "zh" ? " 个附件" : sent.count === 1 ? " attachment" : " attachments"} · “{sent.prompt}”
        </>}
      </p>}
    </div>
  );
}
