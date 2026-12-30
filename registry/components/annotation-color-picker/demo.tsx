import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { AnnotationColorPicker, type AnnotationColor } from "./index";

const highlights = { none: "bg-transparent", amber: "bg-amber-300/45", sky: "bg-sky-300/45", emerald: "bg-emerald-300/45", rose: "bg-rose-300/45" };

export default function Demo({ locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  const t = (cn: string, en: string) => zh ? cn : en;
  const [line, setLine] = React.useState("caption");
  const [marks, setMarks] = React.useState<Record<string, AnnotationColor>>({ caption: "amber", print: "none" });
  const notes = [{ id: "caption", label: t("校对馆方提供的作品说明。", "Verify the caption supplied by the gallery.") }, { id: "print", label: t("确认印刷样与上墙尺寸。", "Approve the print proof and wall dimensions.") }];

  return (
    <div className="w-full max-w-md space-y-2.5 rounded-2xl bg-card p-3.5 ring-1 ring-inset ring-foreground/[0.06]">
      <p className="text-xs font-medium text-muted-foreground">{t("策展审阅", "Curatorial review")}</p>
      <div className="grid gap-1.5">
        {notes.map(note => <button key={note.id} type="button" aria-pressed={line === note.id} onClick={() => setLine(note.id)} className="min-h-8 rounded-lg px-2.5 py-1.5 text-left text-[13px] leading-relaxed hover:bg-muted/65 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-muted/65"><mark className={`box-decoration-clone rounded-sm px-0.5 text-foreground transition-colors motion-reduce:transition-none ${highlights[marks[note.id]]}`}>{note.label}</mark></button>)}
      </div>
      <AnnotationColorPicker value={marks[line]} onValueChange={color => setMarks(current => ({ ...current, [line]: color }))} labels={zh ? { group: "批注颜色", none: "移除高亮", amber: "琥珀色", sky: "蓝色", emerald: "绿色", rose: "玫瑰色" } : undefined} />
    </div>
  );
}
