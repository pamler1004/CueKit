import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { FrameScrubber } from "./index";

export default function Demo({ locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  const [frame, setFrame] = React.useState(24);
  return (
    <div className="w-full max-w-md space-y-2.5">
      <div aria-hidden="true" className="relative h-28 overflow-hidden rounded-xl bg-muted">
        <img src="/demo-art/reveal-monolith.webp" alt="" draggable={false} className="size-full object-cover" style={{ objectPosition: `50% ${25 + (frame - 1) / 59 * 50}%` }} />
        <div className="pointer-events-none absolute inset-2 flex items-end justify-between rounded-lg ring-1 ring-inset ring-background/50">
          <span className="m-1.5 rounded-md bg-background/90 px-1.5 py-0.5 font-mono text-[10px] tabular-nums">{String(frame).padStart(2, "0")} / 60</span>
          <span className="m-2 size-1.5 rounded-full bg-background/90" />
        </div>
      </div>
      <FrameScrubber count={60} value={frame} markers={[12, 24, 48]} onValueChange={setFrame} labels={zh ? { frame: "关键帧浏览", previous: "上一帧", next: "下一帧" } : { frame: "Keyframe review" }} />
    </div>
  );
}
