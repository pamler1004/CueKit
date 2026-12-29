import * as React from "react";
import { ElasticRangeSlider } from "./index";

const button = "h-8 cursor-pointer rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition duration-150 hover:bg-muted aria-pressed:bg-foreground aria-pressed:text-background focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const [value, setValue] = React.useState(65);
  const [ticks, setTicks] = React.useState(true);
  const zh = locale === "zh";
  const slider = (
    <ElasticRangeSlider
      value={value} onValueChange={setValue} ticks={ticks ? 11 : 0}
      ariaLabel={zh ? "音量" : "Volume"} formatValue={(n) => `${n}%`}
    />
  );
  if (compact) return <div inert className="flex w-full justify-center">{slider}</div>;
  return (
    <div className="flex w-full flex-col items-center gap-4">
      {slider}
      <p className="text-center text-[13px] text-muted-foreground">
        {zh ? "试着拖过轨道两端，松手后回弹" : "Drag past either end and release to feel the spring."}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        {[0, 50, 100].map((n) => (
          <button type="button" key={n} className={`${button} font-mono tabular-nums`} onClick={() => setValue(n)}>{n}%</button>
        ))}
        <button type="button" className={button} aria-pressed={ticks} onClick={() => setTicks(!ticks)}>{zh ? "显示刻度" : "Ticks"}</button>
      </div>
    </div>
  );
}
