import * as React from "react";
import { Code2, Globe, Mic, Share, Sparkles, Wand2 } from "lucide-react";
import { MagneticCommandDock, type DockCommandItem } from "./index";

interface DemoCopy {
  ariaLabel: string;
  items: DockCommandItem[];
  hint: string;
  ran: (label: string, shortcut?: string) => string;
}

const COPY: Record<"zh" | "en", DemoCopy> = {
  zh: {
    ariaLabel: "AI 快捷指令坞",
    items: [
      { id: "reason", label: "深度推理", shortcut: "R", icon: Sparkles },
      { id: "search", label: "联网检索", shortcut: "S", icon: Globe },
      { id: "code", label: "生成代码", shortcut: "C", icon: Code2 },
      { id: "rewrite", label: "润色文本", shortcut: "W", icon: Wand2 },
      { id: "voice", label: "语音对话", shortcut: "V", icon: Mic },
      { id: "share", label: "导出分享", shortcut: "E", icon: Share },
    ],
    hint: "将鼠标在图标间缓缓划过，体验连续高斯磁性放大",
    ran: (label, shortcut) => `已触发指令：${label}${shortcut ? ` (${shortcut})` : ""}`,
  },
  en: {
    ariaLabel: "AI quick commands",
    items: [
      { id: "reason", label: "Deep reasoning", shortcut: "R", icon: Sparkles },
      { id: "search", label: "Web search", shortcut: "S", icon: Globe },
      { id: "code", label: "Generate code", shortcut: "C", icon: Code2 },
      { id: "rewrite", label: "Polish text", shortcut: "W", icon: Wand2 },
      { id: "voice", label: "Voice chat", shortcut: "V", icon: Mic },
      { id: "share", label: "Export & share", shortcut: "E", icon: Share },
    ],
    hint: "Glide the pointer across the icons to feel the magnetic magnification",
    ran: (label, shortcut) => `Ran “${label}”${shortcut ? ` (${shortcut})` : ""}`,
  },
};

export default function MagneticCommandDockDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const copy = COPY[locale];
  const [activeId, setActiveId] = React.useState("reason");
  // The last trigger is tagged with its locale so a language switch falls back to the localized hint.
  const [lastRun, setLastRun] = React.useState<{ locale: "zh" | "en"; text: string } | null>(null);
  const notice = lastRun?.locale === locale ? lastRun.text : copy.hint;

  if (compact) {
    return (
      <div className="flex w-full min-w-0 items-center justify-center pt-5">
        <MagneticCommandDock items={copy.items} ariaLabel={copy.ariaLabel} activeId="reason" />
      </div>
    );
  }

  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-6 pt-6">
      <MagneticCommandDock
        items={copy.items}
        ariaLabel={copy.ariaLabel}
        activeId={activeId}
        onSelect={(item) => {
          setActiveId(item.id);
          setLastRun({ locale, text: copy.ran(item.label, item.shortcut) });
        }}
      />
      <p role="status" className="min-h-5 max-w-sm text-center text-[13px] leading-5 text-muted-foreground">
        {notice}
      </p>
    </div>
  );
}
