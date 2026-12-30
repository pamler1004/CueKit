import type { CueDemoProps } from "../../schema";
import { ResponseRatingScale } from "./index";

export default function Demo({ locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  const t = (cn: string, en: string) => zh ? cn : en;
  return (
    <div className="w-full max-w-md">
      <ResponseRatingScale label={t("简报交付评估", "Brief delivery assessment")} defaultValue="check" levels={[
        { id: "rewrite", title: t("需重写", "Rewrite"), criterion: t("核心事实有误，退回重写。", "Core facts are incorrect. Send back for a rewrite.") },
        { id: "check", title: t("需复核", "Review"), criterion: t("内容可用，仍需确认馆藏出处。", "Usable after the collection provenance is verified.") },
        { id: "approved", title: t("可交付", "Ready"), criterion: t("事实、出处及演示顺序均已确认。", "Facts, provenance, and sequence have been verified.") },
      ]} />
    </div>
  );
}
