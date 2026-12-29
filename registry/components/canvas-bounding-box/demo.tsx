import { useState } from "react";
import { CanvasBoundingBox, type BoundingBoxValue } from "./index";

const copy = {
  zh: {
    title: "形状研究",
    reset: "重置选框",
    rotate: "旋转 15°",
    instructions: "拖动边框或控制点。按住 Shift 等比缩放，双击选框重置。",
    labels: {
      selection: "画布选框",
      move: "移动选区，按回车重置",
      rotate: "旋转选区",
      nw: "调整左上角",
      n: "调整上边",
      ne: "调整右上角",
      e: "调整右边",
      se: "调整右下角",
      s: "调整下边",
      sw: "调整左下角",
      w: "调整左边",
    },
  },
  en: {
    title: "Shape study",
    reset: "Reset",
    rotate: "Rotate 15°",
    instructions: "Drag the frame or handles. Hold Shift to keep proportions. Double-click the frame to reset.",
    labels: {
      selection: "Canvas selection",
      move: "Move selection or reset with Enter",
      rotate: "Rotate selection",
      nw: "Resize top left",
      n: "Resize top",
      ne: "Resize top right",
      e: "Resize right",
      se: "Resize bottom right",
      s: "Resize bottom",
      sw: "Resize bottom left",
      w: "Resize left",
    },
  },
};

const startingBox: BoundingBoxValue = { x: 0, y: 0, width: 144, height: 96, angle: -8 };
const control = "h-8 cursor-pointer rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[0.96]";

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const text = copy[locale];
  const [value, setValue] = useState(startingBox);

  return (
    <div className="flex w-full max-w-[540px] flex-col items-center gap-3">
      <CanvasBoundingBox value={value} defaultValue={startingBox} onValueChange={setValue} labels={text.labels} className="h-[254px]">
        <div className="flex flex-col items-center gap-1.5 p-2">
          <svg viewBox="0 0 48 28" aria-hidden="true" fill="none" className="h-8 w-14 text-muted-foreground">
            <path d="M5 22 16 6l10 15 7-9 10 10H5Z" stroke="currentColor" strokeWidth="1.15" strokeLinejoin="round" />
            <circle cx="32" cy="6" r="2.25" stroke="currentColor" strokeWidth="1.1" />
          </svg>
          <p className="text-[11px] font-medium">{text.title}</p>
        </div>
      </CanvasBoundingBox>
      {!compact && (
        <>
          <p className="text-center text-xs text-muted-foreground">{text.instructions}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" className={control} onClick={() => setValue(startingBox)}>{text.reset}</button>
            <button type="button" className={`${control} font-mono tabular-nums`} onClick={() => setValue((box) => ({ ...box, angle: (box.angle + 195) % 360 - 180 }))}>{text.rotate}</button>
          </div>
        </>
      )}
    </div>
  );
}
