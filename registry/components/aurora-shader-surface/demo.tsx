import { Waves } from "lucide-react";
import { useState } from "react";
import { AuroraShaderSurface, type AuroraPalette } from "./index";

const copy = {
  zh: { title: "流光", subtitle: "环境光研究", monochrome: "单色", glacier: "冰川", dusk: "暮色", pause: "暂停", play: "播放" },
  en: { title: "Lucent", subtitle: "Ambient light study", monochrome: "Monochrome", glacier: "Glacier", dusk: "Dusk", pause: "Pause", play: "Play" },
};

const control = "h-8 cursor-pointer rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[0.96]";

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const text = copy[locale];
  const [palette, setPalette] = useState<AuroraPalette>("monochrome");
  const [paused, setPaused] = useState(false);

  return (
    <div className="flex w-full max-w-[540px] flex-col items-center gap-4">
      <AuroraShaderSurface palette={palette} paused={paused} className="h-[236px] w-full">
        <div className="flex h-full items-end p-4">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-2.5">
            <Waves aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-sm font-semibold">{text.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{text.subtitle}</p>
            </div>
          </div>
        </div>
      </AuroraShaderSurface>
      {!compact && (
        <div className="flex flex-wrap justify-center gap-2">
          {(["monochrome", "glacier", "dusk"] as const).map((option) => (
            <button type="button" key={option} className={control} aria-pressed={palette === option} onClick={() => setPalette(option)}>{text[option]}</button>
          ))}
          <button type="button" className={control} onClick={() => setPaused(!paused)}>{paused ? text.play : text.pause}</button>
        </div>
      )}
    </div>
  );
}
