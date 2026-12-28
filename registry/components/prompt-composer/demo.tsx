import * as React from "react";
import { PromptComposer } from "./index";

export default function PromptComposerDemo({ compact = false }: { compact?: boolean }) {
  const [generating, setGenerating] = React.useState(false);
  const [lastLog, setLastLog] = React.useState<string>("点左下角回形针可试玩附件弹入，输入后回车体验生成与打断");

  React.useEffect(() => {
    if (!generating) return;
    const timer = window.setTimeout(() => {
      setGenerating(false);
      setLastLog("生成已完成，可继续输入下一条指令");
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [generating]);

  if (compact) {
    return (
      <div className="w-full max-w-[420px]">
        <PromptComposer
          placeholder="描述你想做的界面或微交互..."
          initialAttachments={[{ id: "init-1", name: "design-tokens.css", size: "4.2 KB" }]}
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-4 px-4">
      <PromptComposer
        isGenerating={generating}
        initialAttachments={[{ id: "init-1", name: "design-tokens.css", size: "4.2 KB" }]}
        onSubmit={({ prompt, mode, attachments }) => {
          setGenerating(true);
          setLastLog(`已发送 [${mode}] · ${attachments.length} 个附件：“${prompt}”`);
        }}
        onStop={() => {
          setGenerating(false);
          setLastLog("已手动停止生成");
        }}
      />
      <p className="max-w-lg text-center text-[13px] text-muted-foreground">{lastLog}</p>
    </div>
  );
}
