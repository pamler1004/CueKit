import { Crosshair } from "lucide-react";
import { useState } from "react";
import { InteractiveDotGrid } from "./index";

const copy = {
  zh: { title: "感应点阵", hint: "移过点阵，点击激起涟漪", ripple: "在点阵中心激起涟漪", fine: "密集", wide: "疏朗", freeze: "暂停", resume: "恢复" },
  en: { title: "Responsive dot field", hint: "Move across the field. Click to send a ripple.", ripple: "Send a ripple through the dot field", fine: "Dense", wide: "Open", freeze: "Pause", resume: "Resume" },
};

const control = "h-8 cursor-pointer rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[0.96]";

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const text = copy[locale];
  const [dense, setDense] = useState(false);
  const [paused, setPaused] = useState(false);

  return (
    <div className="flex w-full max-w-[540px] flex-col items-center gap-4">
      <InteractiveDotGrid spacing={dense ? 12 : 19} paused={paused} rippleLabel={text.ripple} className="h-[236px] w-full">
        <div className="flex h-full items-end p-4">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
            <Crosshair aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-sm font-semibold">{text.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{text.hint}</p>
            </div>
          </div>
        </div>
      </InteractiveDotGrid>
      {!compact && (
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" className={control} aria-pressed={!dense} onClick={() => setDense(false)}>{text.wide}</button>
          <button type="button" className={control} aria-pressed={dense} onClick={() => setDense(true)}>{text.fine}</button>
          <button type="button" className={control} onClick={() => setPaused(!paused)}>{paused ? text.resume : text.freeze}</button>
        </div>
      )}
    </div>
  );
}
