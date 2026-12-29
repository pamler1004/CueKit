import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { AgentClarificationCard, type ClarificationAnswers } from "./index";

export default function Demo({ compact = false, locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  const [result, setResult] = React.useState<ClarificationAnswers>();
  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-2">
      <AgentClarificationCard
        title={zh ? "这份简报给谁看？" : "Who is the brief for?"}
        description={zh ? "确认受众后，继续整理摄影展简报。" : "Choose an audience before drafting the exhibition brief."}
        fields={[
          { id: "audience", type: "choice", label: zh ? "受众" : "Audience", required: true, options: [
            { value: "curators", label: zh ? "策展团队" : "Curators" },
            { value: "visitors", label: zh ? "公众" : "Visitors" },
          ] },
          { id: "notes", type: "text", label: zh ? "补充要求" : "Notes", placeholder: zh ? "例如，优先说明场地限制" : "Example: include venue constraints" },
        ]}
        defaultValue={compact ? { audience: "curators" } : undefined}
        labels={zh ? { submit: "继续任务", pending: "正在继续…", required: "必填", missing: "请回答后继续。" } : undefined}
        onValueChange={() => setResult(undefined)}
        onSubmit={setResult}
      />
      {!compact && <p role="status" className="min-h-5 text-xs text-muted-foreground">{result && (
        zh ? `已提交 · ${result.audience === "curators" ? "策展团队" : "公众"}`
          : `Submitted · ${result.audience === "curators" ? "Curators" : "Visitors"}`
      )}</p>}
    </div>
  );
}
