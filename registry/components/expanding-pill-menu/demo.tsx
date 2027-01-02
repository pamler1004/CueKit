import * as React from "react";
import { Compass, Cpu, FileCode2, Layers, Sparkles, Terminal } from "lucide-react";
import type { CueDemoProps } from "../../schema";
import { ExpandingPillMenu, type PillMenuGroup, type PillMenuTab } from "./index";

export default function Demo({ compact = false, locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  const [activeTab, setActiveTab] = React.useState("studio");
  const [open, setOpen] = React.useState(false);
  const [lastPicked, setLastPicked] = React.useState<string | null>(null);

  const tabs: PillMenuTab[] = React.useMemo(
    () =>
      zh
        ? [
            { value: "studio", label: "工作台" },
            { value: "models", label: "模型" },
            { value: "docs", label: "文档" },
          ]
        : [
            { value: "studio", label: "Studio" },
            { value: "models", label: "Models" },
            { value: "docs", label: "Docs" },
          ],
    [zh],
  );

  const groups: PillMenuGroup[] = React.useMemo(
    () =>
      zh
        ? [
            {
              id: "build",
              heading: "构建",
              items: [
                { id: "canvas", label: "提示词画布", description: "多步节点编排", icon: <Layers /> },
                { id: "evals", label: "评测基准", description: "回归与延迟对比", badge: "12", icon: <Cpu /> },
                { id: "prompts", label: "推理模板", description: "版本化片段库", icon: <Sparkles /> },
              ],
            },
            {
              id: "reference",
              heading: "参考",
              items: [
                { id: "sdk", label: "TypeScript SDK", description: "流式响应客户端", icon: <FileCode2 /> },
                { id: "cli", label: "CLI 工具链", description: "本地同步与拉取", icon: <Terminal /> },
                { id: "guide", label: "架构指南", description: "最佳实践清单", icon: <Compass /> },
              ],
            },
          ]
        : [
            {
              id: "build",
              heading: "Build",
              items: [
                { id: "canvas", label: "Prompt Canvas", description: "Multi-step graph", icon: <Layers /> },
                { id: "evals", label: "Eval Benchmarks", description: "Latency & drift", badge: "12", icon: <Cpu /> },
                { id: "prompts", label: "Reasoning Kit", description: "Versioned blocks", icon: <Sparkles /> },
              ],
            },
            {
              id: "reference",
              heading: "Reference",
              items: [
                { id: "sdk", label: "TypeScript SDK", description: "Streaming client", icon: <FileCode2 /> },
                { id: "cli", label: "CLI Workflow", description: "Local sync & pull", icon: <Terminal /> },
                { id: "guide", label: "Architecture", description: "System patterns", icon: <Compass /> },
              ],
            },
          ],
    [zh],
  );

  const labels = zh
    ? {
        nav: "胶囊展开导航",
        openMenu: "展开分组导航",
        closeMenu: "收起分组导航",
        menuPanel: "导航分组面板",
      }
    : {
        nav: "Expanding pill navigation",
        openMenu: "Expand navigation menu",
        closeMenu: "Collapse navigation menu",
        menuPanel: "Navigation groups panel",
      };

  const brand = (
    <span className="inline-flex size-5 items-center justify-center rounded-full bg-foreground font-mono text-[10px] font-semibold text-background">
      C
    </span>
  );

  const footer = (
    <>
      <span className="font-mono">{zh ? "按 Esc 收起" : "Press Esc to close"}</span>
      <span className="font-mono tabular-nums">v2.4</span>
    </>
  );

  if (compact) {
    return (
      <div className="flex h-full w-full max-w-full min-w-0 flex-col items-center justify-start pt-4">
        <ExpandingPillMenu
          tabs={tabs}
          groups={groups}
          brand={brand}
          activeTab={activeTab}
          onActiveTabChange={setActiveTab}
          open={open}
          onOpenChange={setOpen}
          labels={labels}
        />
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-full min-w-0 flex-col items-center gap-5">
      <div className="flex min-h-[256px] w-full max-w-full min-w-0 flex-col items-center justify-start pt-2">
        <ExpandingPillMenu
          tabs={tabs}
          groups={groups}
          brand={brand}
          footer={footer}
          activeTab={activeTab}
          onActiveTabChange={setActiveTab}
          open={open}
          onOpenChange={setOpen}
          onSelectItem={(item) => setLastPicked(item.label)}
          labels={labels}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="inline-flex h-8 cursor-pointer items-center rounded-full bg-foreground px-3.5 text-[13px] font-medium text-background transition-colors hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
        >
          {open ? (zh ? "收起面板" : "Collapse panel") : zh ? "展开分组面板" : "Expand panel"}
        </button>
        <span className="inline-flex h-8 items-center rounded-full border border-border bg-muted/50 px-3.5 font-mono text-[12px] text-muted-foreground">
          {lastPicked
            ? zh
              ? `已跳转：${lastPicked}`
              : `Selected: ${lastPicked}`
            : zh
              ? `当前页签：${tabs.find((t) => t.value === activeTab)?.label ?? activeTab}`
              : `Active tab: ${tabs.find((t) => t.value === activeTab)?.label ?? activeTab}`}
        </span>
      </div>
    </div>
  );
}
