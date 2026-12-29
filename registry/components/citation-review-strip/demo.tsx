import type { CueDemoProps } from "../../schema";
import { CitationReviewStrip } from "./index";

export default function Demo({ locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  return (
    <CitationReviewStrip
      title={zh ? "校对简报引用" : "Verify the brief’s sources"}
      claims={[
        { id: "hours", claim: zh ? "周六展馆延长开放至 19:00。" : "The gallery stays open until 19:00 on Saturdays.",
          source: { title: zh ? "场地手册 · 开放时段" : "Venue handbook · Hours", quote: zh ? "周六 10:00–19:00，闭馆前 30 分钟停止入场。" : "Saturday hours are 10:00–19:00. Last admission is 30 minutes before close." } },
        { id: "booking", claim: zh ? "团体参观无需预约。" : "Groups can visit without a booking." },
      ]}
      labels={zh ? {
        supported: "有依据", review: "待核实", invalid: "无效", previous: "上一条断言", next: "下一条断言",
        source: "打开来源", noSource: "暂无可核实的原文。", empty: "没有待校对的引用。", reviewed: "已校对",
      } : undefined}
    />
  );
}
