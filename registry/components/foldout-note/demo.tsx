import type { CueDemoProps } from "../../schema";
import { FoldoutNote } from "./index";

export default function Demo({ locale = "zh", compact = false }: CueDemoProps) {
  const zh = locale === "zh";
  return (
    <div className="w-full max-w-md">
      <FoldoutNote defaultOpen={compact} title={zh ? "布展交接便笺" : "Installation handoff note"} excerpt={zh ? "北厅 · 灯光轨道" : "North gallery · Lighting rail"}>
        <p>{zh ? "先试照明，等印刷版签字确认后再锁定光束角度。" : "Test the lighting first. Lock the beam angle after the print proof is signed."}</p>
        <p className="mt-1.5 font-mono text-[11px] tabular-nums text-muted-foreground">{zh ? "下次复核 14:30" : "NEXT REVIEW 14:30"}</p>
      </FoldoutNote>
    </div>
  );
}
