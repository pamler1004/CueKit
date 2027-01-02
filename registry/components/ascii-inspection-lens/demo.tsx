import * as React from "react";
import { Contrast, Terminal } from "lucide-react";
import type { CueDemoProps } from "../../schema";
import { AsciiInspectionLens } from "./index";

type CharsetKey = "ascii" | "blocks" | "binary";

const CHARSETS: Record<CharsetKey, string> = {
  ascii: " .:-=+*#%@",
  blocks: " ░▒▓█",
  binary: " ·01",
};

const copy = {
  zh: {
    ariaLabel: "建筑廊柱 ASCII 字符光学透镜",
    alt: "对称建筑柱廊光影实景",
    charsets: {
      ascii: "经典 ASCII",
      blocks: "密度方块",
      binary: "二进制点阵",
    },
    invert: "反相映射",
    hint: "移动指针、拖拽或聚焦后使用方向键巡检像素明度与字符密度",
  },
  en: {
    ariaLabel: "Architectural colonnade ASCII optical inspection lens",
    alt: "Architectural colonnade light and shadow study",
    charsets: {
      ascii: "Classic ASCII",
      blocks: "Density Blocks",
      binary: "Binary Matrix",
    },
    invert: "Invert Ramp",
    hint: "Move pointer, drag, or focus and use arrow keys to inspect live luminance glyphs.",
  },
} as const;

const controlBtn =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";
const activeBtn =
  "aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground";

export default function AsciiInspectionLensDemo({ compact = false, locale = "zh" }: CueDemoProps) {
  const t = copy[locale];
  const [charsetKey, setCharsetKey] = React.useState<CharsetKey>("ascii");
  const [invert, setInvert] = React.useState(false);

  const lens = (
    <AsciiInspectionLens
      src="/demo-art/gallery-colonnade.webp"
      alt={t.alt}
      ariaLabel={t.ariaLabel}
      charset={CHARSETS[charsetKey]}
      lensRadius={compact ? 66 : 80}
      cellSize={charsetKey === "blocks" ? 8 : 7}
      invert={invert}
      className={compact ? "h-[248px] w-full max-w-[440px]" : "h-[304px] w-full max-w-[540px]"}
    />
  );

  if (compact) {
    return <div className="flex w-full min-w-0 items-center justify-center px-2">{lens}</div>;
  }

  return (
    <div className="flex w-full min-w-0 flex-col items-center gap-4">
      {lens}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {(["ascii", "blocks", "binary"] as const).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={charsetKey === key}
            className={`${controlBtn} ${activeBtn}`}
            onClick={() => setCharsetKey(key)}
          >
            <Terminal className="size-3.5" aria-hidden="true" />
            {t.charsets[key]}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={invert}
          className={`${controlBtn} ${activeBtn}`}
          onClick={() => setInvert((prev) => !prev)}
        >
          <Contrast className="size-3.5" aria-hidden="true" />
          {t.invert}
        </button>
      </div>
      <p className="text-center text-[12px] text-muted-foreground">{t.hint}</p>
    </div>
  );
}
