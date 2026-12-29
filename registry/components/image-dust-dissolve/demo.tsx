import * as React from "react";
import { RotateCcw, Wind } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { ImageDustDissolve } from "./index";

type Locale = "zh" | "en";
type SceneId = "courtyard" | "sculpture";

const copy = {
  zh: {
    label: "点击让画作随风消散",
    restore: "画作已随风散去 · 点击重聚",
    dissolve: "随风消散",
    reassemble: "粒子重聚",
    fine: "细砂",
    coarse: "粗砾",
    scenes: { courtyard: "日光拱廊", sculpture: "石钛雕塑" },
    hint: "点击画作或按 Enter 切换，动画中途可随时反向",
    status: { idle: "完整", gone: "已消散" },
  },
  en: {
    label: "Click to blow the artwork away",
    restore: "Blown away · click to reassemble",
    dissolve: "Dissolve",
    reassemble: "Reassemble",
    fine: "Fine",
    coarse: "Coarse",
    scenes: { courtyard: "Travertine Court", sculpture: "Titanium Monolith" },
    hint: "Click the artwork or press Enter. Reverse it at any point mid-flight.",
    status: { idle: "Intact", gone: "Dissolved" },
  },
} satisfies Record<Locale, unknown>;

const SCENE_SRC: Record<SceneId, string> = {
  courtyard: "/demo-art/dust-courtyard.webp",
  sculpture: "/demo-art/dust-sculpture.webp",
};

const button =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";
const pressed =
  "aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground";

export default function ImageDustDissolveDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: Locale;
}) {
  const t = copy[locale];
  const reduced = useReducedMotion();
  const [dissolved, setDissolved] = React.useState(false);
  const [scene, setScene] = React.useState<SceneId>("courtyard");
  const [grain, setGrain] = React.useState(2);
  const [auto, setAuto] = React.useState(compact);

  React.useEffect(() => {
    if (!compact || !auto || reduced) return;
    const timer = window.setTimeout(
      () => setDissolved((value) => !value),
      dissolved ? 2200 : 3200,
    );
    return () => window.clearTimeout(timer);
  }, [compact, auto, reduced, dissolved]);

  const artwork = (
    <ImageDustDissolve
      dissolved={dissolved}
      onDissolvedChange={(next) => {
        setAuto(false);
        setDissolved(next);
      }}
      src={SCENE_SRC[scene]}
      grain={grain}
      label={t.label}
      placeholder={t.restore}
      className={compact ? "w-[310px]" : "w-[410px]"}
    />
  );

  if (compact) {
    return <div className="flex w-full items-center justify-center py-2">{artwork}</div>;
  }

  return (
    <div className="flex w-full flex-col items-center gap-5">
      {artwork}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          className={button}
          onClick={() => {
            setAuto(false);
            setDissolved((value) => !value);
          }}
        >
          {dissolved ? (
            <RotateCcw className="size-3.5" aria-hidden />
          ) : (
            <Wind className="size-3.5" aria-hidden />
          )}
          {dissolved ? t.reassemble : t.dissolve}
        </button>
        <span className="mx-0.5 h-4 w-px bg-border" aria-hidden />
        {(["courtyard", "sculpture"] as const).map((id) => (
          <button
            key={id}
            type="button"
            aria-pressed={scene === id}
            className={`${button} ${pressed}`}
            onClick={() => setScene(id)}
          >
            {t.scenes[id]}
          </button>
        ))}
        <span className="mx-0.5 h-4 w-px bg-border" aria-hidden />
        {([
          [2, t.fine],
          [4, t.coarse],
        ] as const).map(([value, text]) => (
          <button
            key={value}
            type="button"
            aria-pressed={grain === value}
            className={`${button} ${pressed}`}
            onClick={() => setGrain(value)}
          >
            {text}
          </button>
        ))}
      </div>
      <p className="text-center text-[12px] text-muted-foreground">
        <span className="font-medium text-foreground">
          {dissolved ? t.status.gone : t.status.idle}
        </span>
        <span aria-hidden> · </span>
        {t.hint}
      </p>
    </div>
  );
}
