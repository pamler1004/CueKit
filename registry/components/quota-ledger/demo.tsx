import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { QuotaLedger } from "./index";

export default function Demo({ locale = "zh", compact = false }: CueDemoProps) {
  const zh = locale === "zh";
  const t = (cn: string, en: string) => zh ? cn : en;
  const [full, setFull] = React.useState(false);
  return (
    <div className="w-full max-w-md space-y-2.5">
      <QuotaLedger limit={12000} title={t("本次任务预算", "Run budget")} remainingLabel={t("余量", "Remaining")} overLabel={t("超出预算", "Over budget")} formatValue={value => new Intl.NumberFormat(zh ? "zh-CN" : "en-US").format(value)} lines={[
        { id: "scan", label: t("资料索引", "Source indexing"), amount: 3400 },
        { id: "brief", label: t("简报草稿", "Brief draft"), amount: 2100 },
        { id: "review", label: t("复核", "Review"), amount: full ? 7400 : 1800 },
      ]} />
      {!compact && <button type="button" aria-pressed={full} onClick={() => setFull(current => !current)} className="min-h-8 rounded-full bg-muted px-3.5 text-[13px] focus-visible:ring-2 focus-visible:ring-ring">{full ? t("恢复预算内状态", "Restore nominal usage") : t("模拟超出预算", "Simulate overage")}</button>}
    </div>
  );
}
