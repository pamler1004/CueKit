import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { PromptVariableForm } from "./index";

export default function Demo({ locale = "zh", compact = false }: CueDemoProps) {
  const zh = locale === "zh";
  const t = (cn: string, en: string) => zh ? cn : en;
  const [draft, setDraft] = React.useState<Record<string, string>>();
  const [applied, setApplied] = React.useState<Record<string, string>>();
  return (
    <div className="w-full max-w-md space-y-2.5">
      <PromptVariableForm value={draft ?? { subject: t("北厅夜间展览", "North Gallery after dark"), audience: t("首次参观者", "First-time visitors") }} onValueChange={setDraft} onApply={setApplied}
        fields={[{ key: "subject", label: t("主题", "Subject"), required: true }, { key: "audience", label: t("目标读者", "Audience"), required: true }]}
        labels={zh ? { title: "简报模板", apply: "生成提示词" } : { title: "Brief template", apply: "Build prompt" }} />
      {!compact && <p role="status" className="min-h-8 break-words rounded-lg bg-muted/45 px-2.5 py-2 text-xs text-muted-foreground">{applied ? t(`为${applied.audience}撰写一段关于「${applied.subject}」的展览导览。`, `Write an exhibition introduction for ${applied.audience} about “${applied.subject}”.`) : t("应用变量后在这里预览提示词。", "Apply the variables to preview the prompt here.")}</p>}
    </div>
  );
}
