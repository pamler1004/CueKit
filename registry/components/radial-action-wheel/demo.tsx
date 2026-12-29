import { useState } from "react";
import { Braces, FileText, Languages, Lightbulb, PencilLine, Sparkles } from "lucide-react";
import { RadialActionWheel, type RadialAction } from "./index";

const OPTIONS = [
  { id: "rewrite", en: "Rewrite", zh: "改写", Icon: PencilLine },
  { id: "summarize", en: "Summarize", zh: "总结", Icon: FileText },
  { id: "translate", en: "Translate", zh: "翻译", Icon: Languages },
  { id: "explain", en: "Explain", zh: "解释", Icon: Lightbulb },
  { id: "fix", en: "Fix code", zh: "修复代码", Icon: Braces },
  { id: "spark", en: "Brainstorm", zh: "发散灵感", Icon: Sparkles },
] as const;

export default function RadialActionWheelDemo({
  compact = false,
  locale = "zh",
}: { compact?: boolean; locale?: "zh" | "en" }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const actions: RadialAction[] = OPTIONS.map(({ id, Icon, ...label }) => ({
    id, label: label[locale], icon: <Icon />,
  }));
  const label = locale === "zh" ? "AI 快捷指令" : "AI quick actions";

  if (compact) return <div key="compact" inert className="flex w-full justify-center"><RadialActionWheel actions={actions} label={label} defaultOpen /></div>;

  const current = actions.find((action) => action.id === selected);
  return (
    <div className="flex w-full flex-col items-center gap-3 px-3">
      <RadialActionWheel
        actions={actions} label={label} value={selected} onValueChange={setSelected}
        open={open} onOpenChange={setOpen}
      />
      <div className="flex flex-wrap justify-center gap-2">
        <button type="button" onClick={() => setOpen(true)} className="h-8 rounded-lg border border-border bg-card px-3.5 text-[13px] text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
          {locale === "zh" ? "展开转盘" : "Open wheel"}
        </button>
        <button type="button" onClick={() => { setSelected(null); setOpen(false); }} className="h-8 rounded-lg border border-border bg-card px-3.5 text-[13px] text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
          {locale === "zh" ? "重置" : "Reset"}
        </button>
      </div>
      <p className="min-h-5 text-center text-[13px] text-muted-foreground">
        {current
          ? (locale === "zh" ? `已选中「${current.label}」` : `Selected ${current.label}`)
          : (locale === "zh" ? "点击打开，或按住中央按钮并滑向指令。" : "Click to open, or hold the center and drag toward an action.")}
      </p>
    </div>
  );
}
