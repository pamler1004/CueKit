import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { WaveformTrimmer, type WaveformRegion } from "./index";

const samples = Array.from({ length: 280 }, (_, i) => Math.abs(Math.sin(i * 0.39) * Math.cos(i * 0.066)) * (0.35 + 0.65 * Math.sin(i / 280 * Math.PI)));

export default function Demo({ locale = "zh", compact = false }: CueDemoProps) {
  const zh = locale === "zh";
  const [range, setRange] = React.useState<WaveformRegion>([2.6, 11.8]);
  return (
    <div className="w-full max-w-md space-y-2.5">
      <WaveformTrimmer samples={samples} duration={16} value={range} onValueChange={setRange} labels={zh ? { title: "导览语音截取", start: "入点", end: "出点" } : { title: "Trim the audio guide" }} />
      {!compact && <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setRange([0, 16])} className="min-h-8 rounded-full bg-muted px-3.5 text-[13px] focus-visible:ring-2 focus-visible:ring-ring">{zh ? "选中全段" : "Select full clip"}</button>
        <button type="button" onClick={() => setRange([2.6, 11.8])} className="min-h-8 rounded-full px-3.5 text-[13px] hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">{zh ? "恢复选区" : "Restore selection"}</button>
      </div>}
    </div>
  );
}
