import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { SpringAccordion, type SpringAccordionItem } from "./index";

const ITEMS_ZH: readonly SpringAccordionItem[] = [
  {
    id: "context",
    title: "上下文检索与裁剪",
    badge: "32ms",
    content: "按语义相似度抽取高相关代码片段并压缩冗余注释，确保提示词控制在窗口预算内。",
  },
  {
    id: "verify",
    title: "工具调用与沙盒校验",
    badge: "140ms",
    content: "在隔离目录内运行类型检查与单元测试，仅将关键失败摘要回传给推理主链。",
  },
  {
    id: "patch",
    title: "最小差异补丁落盘",
    badge: "18ms",
    content: "对比目标文件生成可审阅的逐行变更，跳过无关格式化抖动并保留本地未提交改动。",
  },
];

const ITEMS_EN: readonly SpringAccordionItem[] = [
  {
    id: "context",
    title: "Context Retrieval & Pruning",
    badge: "32ms",
    content: "Pulls the highest-signal symbols and trims verbose boilerplate to stay inside the prompt token budget.",
  },
  {
    id: "verify",
    title: "Sandboxed Tool Verification",
    badge: "140ms",
    content: "Runs type checks and targeted tests inside an isolated workspace, returning concise failure diagnostics.",
  },
  {
    id: "patch",
    title: "Minimal Patch Application",
    badge: "18ms",
    content: "Applies focused line-level edits while skipping unrelated formatting churn and preserving local state.",
  },
];

const COPY = {
  zh: {
    ariaLabel: "流水线阶段说明",
    single: "单选折叠",
    multiple: "多项展开",
    expandAll: "全部展开",
    collapseAll: "全部收起",
    openCount: "已展开",
    hint: "展开时通过实测高度快阻尼顺滑让位，收起节奏更利落；支持方向键、Home 与 End 在标题间快速切换",
  },
  en: {
    ariaLabel: "Pipeline stage details",
    single: "Single mode",
    multiple: "Multiple mode",
    expandAll: "Expand all",
    collapseAll: "Collapse all",
    openCount: "Open",
    hint: "Measured panel height transitions smoothly with fast-damped physics while siblings shift cleanly; navigate headers with Arrow, Home, and End keys",
  },
} as const;

export default function SpringAccordionDemo({
  compact = false,
  locale = "zh",
}: CueDemoProps) {
  const t = COPY[locale];
  const items = locale === "zh" ? ITEMS_ZH : ITEMS_EN;

  const [mode, setMode] = React.useState<"single" | "multiple">("single");
  const [singleVal, setSingleVal] = React.useState<string>("context");
  const [multiVal, setMultiVal] = React.useState<string[]>(["context"]);

  if (compact) {
    return (
      <div className="flex w-full max-w-[340px] min-w-0 items-center justify-center px-3">
        <SpringAccordion
          items={items}
          type="single"
          collapsible
          defaultValue="context"
          ariaLabel={t.ariaLabel}
        />
      </div>
    );
  }

  const openCount = mode === "single" ? (singleVal ? 1 : 0) : multiVal.length;

  return (
    <div className="flex w-full max-w-md min-w-0 flex-col items-center gap-5 px-4">
      <SpringAccordion
        items={items}
        type={mode}
        collapsible
        value={mode === "single" ? singleVal : multiVal}
        onValueChange={(next) => {
          if (mode === "single") {
            setSingleVal(typeof next === "string" ? next : (next[0] ?? ""));
          } else {
            setMultiVal(Array.isArray(next) ? next : next ? [next] : []);
          }
        }}
        ariaLabel={t.ariaLabel}
      />

      <p className="text-center text-[12.5px] leading-relaxed text-muted-foreground">
        {t.hint}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {(["single", "multiple"] as const).map((m) => {
          const active = mode === m;
          return (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={[
                "h-8 cursor-pointer rounded-full px-3.5 text-[13px] transition-colors active:scale-[0.96]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "bg-foreground text-background"
                  : "bg-card text-foreground ring-1 ring-inset ring-border hover:bg-muted",
              ].join(" ")}
            >
              {m === "single" ? t.single : t.multiple}
            </button>
          );
        })}

        {mode === "multiple" && (
          <>
            <button
              type="button"
              onClick={() => setMultiVal(items.map((i) => i.id))}
              className="h-8 cursor-pointer rounded-full bg-card px-3.5 text-[13px] text-foreground ring-1 ring-inset ring-border transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
            >
              {t.expandAll}
            </button>
            <button
              type="button"
              onClick={() => setMultiVal([])}
              className="h-8 cursor-pointer rounded-full bg-card px-3.5 text-[13px] text-foreground ring-1 ring-inset ring-border transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
            >
              {t.collapseAll}
            </button>
          </>
        )}

        <span className="inline-flex h-8 items-center rounded-full bg-muted px-3 font-mono text-[12px] tabular-nums text-muted-foreground">
          {t.openCount} {openCount}/{items.length}
        </span>
      </div>
    </div>
  );
}
