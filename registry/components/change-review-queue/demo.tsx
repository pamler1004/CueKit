import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { ChangeReviewQueue } from "./index";

const examples = [
  { id: "focus", path: "src/components/catalog-card.tsx", title: ["合并重复焦点", "Merge duplicate focus targets"], summary: ["把舞台和标题合并为一个链接，键盘只需停一次。", "Use one link for the stage and title so there is one tab stop."] },
  { id: "loading", path: "src/components/demo-stage.tsx", title: ["延迟加载演示", "Defer demo loading"], summary: ["展台进入视口前只保留占位，避免同时运行所有演示。", "Keep a placeholder until the stage approaches the viewport."] },
  { id: "filter", path: "src/pages/catalog.tsx", title: ["补齐筛选空态", "Add a filter empty state"], summary: ["在无匹配结果时提供清除操作，并保持搜索焦点。", "Offer a clear action for empty results and restore search focus."] },
];

export default function Demo({ compact = false, locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  const [applied, setApplied] = React.useState(0);
  return (
    <div className={`flex w-full flex-col items-center gap-3 ${compact
      ? "[&:not(:where(.dark,.dark_*))]:pb-2 [&:not(:where(.dark,.dark_*))>section>div]:mt-2"
      : ""}`}>
      <ChangeReviewQueue
        title={zh ? "审阅建议" : "Review suggestions"}
        changes={examples.map(({ id, path, title, summary }) => ({
          id, path, title: title[zh ? 0 : 1], summary: summary[zh ? 0 : 1],
        }))}
        labels={zh ? {
          empty: "没有待审阅的修改", previous: "上一条修改", next: "下一条修改",
          accept: "采纳", dismiss: "跳过", apply: "应用已采纳", reviewed: "已审阅",
        } : undefined}
        onValueChange={() => setApplied(0)}
        onApply={(ids) => setApplied(ids.length)}
      />
      {!compact && (
        <p role="status" className="min-h-5 text-xs text-muted-foreground">
          {applied ? (zh ? `本次示例应用 ${applied} 条修改` : `Applied in this demo: ${applied}`) : (zh ? "可以逐条审阅，再应用已采纳的修改。" : "Review each suggestion, then apply the ones you accepted.")}
        </p>
      )}
    </div>
  );
}
