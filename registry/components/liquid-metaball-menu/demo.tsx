import * as React from "react";
import { Code2, Image, Mic, Share2, Sparkles } from "lucide-react";
import {
  LiquidMetaballMenu,
  type LiquidMenuLayout,
  type LiquidMetaballItem,
  type LiquidViscosity,
} from "./index";

type Locale = "zh" | "en";

const copy = {
  zh: {
    ariaLabel: "展开或收起液态融合菜单",
    open: "展开液滴",
    close: "融合收起",
    layouts: {
      radial: "环状",
      arc: "扇弧",
      line: "横排",
    },
    viscosity: {
      subtle: "轻粘",
      medium: "标准",
      liquid: "高粘",
    },
    items: {
      generate: "智能生成",
      canvas: "画布生图",
      voice: "语音输入",
      snippet: "代码片段",
      export: "分享导出",
    },
    lastAction: "最近触发",
    idleHint: "点击中心主球观察液滴拉丝分裂与回吸融合",
  },
  en: {
    ariaLabel: "Toggle liquid metaball menu",
    open: "Bloom",
    close: "Merge",
    layouts: {
      radial: "Radial",
      arc: "Arc",
      line: "Line",
    },
    viscosity: {
      subtle: "Subtle",
      medium: "Medium",
      liquid: "Liquid",
    },
    items: {
      generate: "Generate",
      canvas: "Canvas",
      voice: "Voice",
      snippet: "Snippet",
      export: "Export",
    },
    lastAction: "Selected",
    idleHint: "Click the central orb to watch droplets stretch, pinch off, and fuse back.",
  },
} satisfies Record<Locale, unknown>;

const controlBtn =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";
const activeBtn =
  "aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground";

export default function LiquidMetaballMenuDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: Locale;
}) {
  const t = copy[locale];
  const [open, setOpen] = React.useState(true);
  const [layout, setLayout] = React.useState<LiquidMenuLayout>("radial");
  const [viscosity, setViscosity] = React.useState<LiquidViscosity>("medium");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const items: LiquidMetaballItem[] = React.useMemo(
    () => [
      { id: "generate", label: t.items.generate, icon: <Sparkles /> },
      { id: "canvas", label: t.items.canvas, icon: <Image /> },
      { id: "voice", label: t.items.voice, icon: <Mic /> },
      { id: "snippet", label: t.items.snippet, icon: <Code2 /> },
      { id: "export", label: t.items.export, icon: <Share2 /> },
    ],
    [t],
  );

  const activeLabel = items.find((item) => item.id === selectedId)?.label ?? null;

  if (compact) {
    return (
      <div className="flex w-full items-center justify-center">
        <LiquidMetaballMenu
          items={items}
          defaultOpen
          layout="radial"
          radius={78}
          viscosity="medium"
          closeOnSelect={false}
          ariaLabel={t.ariaLabel}
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex min-h-[268px] w-full items-center justify-center">
        <LiquidMetaballMenu
          items={items}
          open={open}
          onOpenChange={setOpen}
          onSelect={(id) => setSelectedId(id)}
          layout={layout}
          radius={layout === "arc" ? 90 : 84}
          viscosity={viscosity}
          closeOnSelect={false}
          ariaLabel={t.ariaLabel}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          className={controlBtn}
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? t.close : t.open}
        </button>

        <span className="mx-1 h-4 w-px bg-border" aria-hidden />

        {(["radial", "arc", "line"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={layout === option}
            className={`${controlBtn} ${activeBtn}`}
            onClick={() => {
              setLayout(option);
              setOpen(true);
            }}
          >
            {t.layouts[option]}
          </button>
        ))}

        <span className="mx-1 h-4 w-px bg-border" aria-hidden />

        {(["subtle", "medium", "liquid"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={viscosity === option}
            className={`${controlBtn} ${activeBtn}`}
            onClick={() => setViscosity(option)}
          >
            {t.viscosity[option]}
          </button>
        ))}
      </div>

      <p className="text-center text-[12px] text-muted-foreground">
        {activeLabel ? (
          <>
            <span className="font-medium text-foreground">
              {t.lastAction}: {activeLabel}
            </span>
            <span aria-hidden> · </span>
          </>
        ) : null}
        {t.idleHint}
      </p>
    </div>
  );
}
