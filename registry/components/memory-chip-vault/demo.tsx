import * as React from "react";
import { MemoryChipVault, type MemoryChipVaultLabels, type MemoryItem } from "./index";

interface DemoCopy {
  labels: MemoryChipVaultLabels;
  compact: MemoryItem[];
  full: MemoryItem[];
  restore: string;
}

const COPY: Record<"zh" | "en", DemoCopy> = {
  zh: {
    labels: {
      title: "长期记忆",
      activeCount: (active, total) => `${active}/${total} 生效`,
      all: "全部",
      pause: "暂停这条记忆",
      resume: "恢复这条记忆",
      forget: "遗忘这条记忆",
      forgotten: (text) => `已遗忘「${text}」`,
      undo: "撤销",
      addMemory: "添加记忆",
      addPlaceholder: "记一条新记忆，回车保存",
      empty: "这个分类下还没有记忆",
      vault: "长期记忆库",
    },
    compact: [
      { id: "pref-palette", category: "偏好", text: "偏好 OKLCH 中性色板" },
      { id: "flow-stack", category: "工作流", text: "主力技术栈 React 19 + Tailwind v4" },
      { id: "pref-tone", category: "偏好", text: "回复保持简洁克制" },
    ],
    full: [
      { id: "pref-palette", category: "偏好", text: "偏好 OKLCH 中性色板" },
      { id: "flow-stack", category: "工作流", text: "主力技术栈 React 19 + Tailwind v4" },
      { id: "pref-tone", category: "偏好", text: "回复保持简洁克制" },
      { id: "project-release", category: "项目", text: "CueKit 发布走 Cloudflare Pages", state: "paused" },
    ],
    restore: "恢复示例数据",
  },
  en: {
    labels: {
      title: "Long-term memory",
      activeCount: (active, total) => `${active}/${total} active`,
      all: "All",
      pause: "Pause this memory",
      resume: "Resume this memory",
      forget: "Forget this memory",
      forgotten: (text) => `Forgot “${text}”`,
      undo: "Undo",
      addMemory: "Add memory",
      addPlaceholder: "Add a memory, press Enter",
      empty: "No memories in this group yet",
      vault: "Memory vault",
    },
    compact: [
      { id: "pref-palette", category: "Prefs", text: "Prefers OKLCH neutral palettes" },
      { id: "flow-stack", category: "Flow", text: "Stack: React 19 + Tailwind v4" },
      { id: "pref-tone", category: "Prefs", text: "Keep replies short and restrained" },
    ],
    full: [
      { id: "pref-palette", category: "Prefs", text: "Prefers OKLCH neutral palettes" },
      { id: "flow-stack", category: "Flow", text: "Stack: React 19 + Tailwind v4" },
      { id: "pref-tone", category: "Prefs", text: "Keep replies short and restrained" },
      { id: "project-release", category: "Project", text: "CueKit ships via Cloudflare Pages", state: "paused" },
    ],
    restore: "Restore sample",
  },
};

export default function MemoryChipVaultDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const copy = COPY[locale];
  // Remounting the vault is the simplest honest way to reset an uncontrolled list.
  const [resetKey, setResetKey] = React.useState(0);

  if (compact) {
    return (
      <div className="w-full max-w-[400px]">
        <MemoryChipVault defaultMemories={copy.compact} labels={copy.labels} />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-5 px-4">
      <div key={resetKey} className="flex w-full max-w-md justify-center">
        <MemoryChipVault defaultMemories={copy.full} labels={copy.labels} />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setResetKey((value) => value + 1)}
          className="inline-flex h-8 cursor-pointer items-center rounded-full border border-border bg-card px-3.5 text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
        >
          {copy.restore}
        </button>
      </div>
    </div>
  );
}
