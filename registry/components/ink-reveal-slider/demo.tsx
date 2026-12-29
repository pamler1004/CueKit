import * as React from "react";
import { Droplets, SplitSquareHorizontal } from "lucide-react";
import { InkRevealSlider, type InkRevealMode } from "./index";

type Locale = "zh" | "en";

const copy = {
  zh: {
    ariaLabel: "日光画廊与夜色书房对比滑块",
    beforeLabel: "日光画廊",
    afterLabel: "夜色书房",
    modes: {
      ink: "墨韵羽化",
      curtain: "利落分幕",
    },
    hint: "拖动滑块、点击画面或使用 ← / → 方向键对比昼夜光影",
    position: "幕布位置",
  },
  en: {
    ariaLabel: "Daylight Gallery vs Nocturne Study comparison slider",
    beforeLabel: "Daylight Gallery",
    afterLabel: "Nocturne Study",
    modes: {
      ink: "Ink Wave",
      curtain: "Crisp Curtain",
    },
    hint: "Drag the handle, click anywhere on the canvas, or press Left / Right keys.",
    position: "Split",
  },
} satisfies Record<Locale, unknown>;

/** Procedural architectural gallery rendered in warm daylight limestone tones. */
function DaylightGalleryScene({ caption }: { caption: string }) {
  const uid = React.useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 640 360"
      preserveAspectRatio="xMidYMid slice"
      className="size-full"
      aria-hidden
    >
      <defs>
        <linearGradient id={`${uid}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#efe9df" />
          <stop offset="68%" stopColor="#e2d9cb" />
          <stop offset="100%" stopColor="#cfc4b3" />
        </linearGradient>
        <linearGradient id={`${uid}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d8cebe" />
          <stop offset="100%" stopColor="#bcae9b" />
        </linearGradient>
        <linearGradient id={`${uid}-beam`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#fffaf0" stopOpacity="0.82" />
          <stop offset="60%" stopColor="#fff6e5" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#fff6e5" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}-sphere`} cx="35%" cy="32%" r="65%">
          <stop offset="0%" stopColor="#fffdf9" />
          <stop offset="55%" stopColor="#d9cec0" />
          <stop offset="100%" stopColor="#948878" />
        </radialGradient>
        <linearGradient id={`${uid}-plinth`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#f3ede3" />
          <stop offset="72%" stopColor="#dfd5c7" />
          <stop offset="100%" stopColor="#c4b8a6" />
        </linearGradient>
      </defs>

      {/* Back wall & recessed skylight */}
      <rect width="640" height="248" fill={`url(#${uid}-wall)`} />
      <rect x="0" y="248" width="640" height="112" fill={`url(#${uid}-floor)`} />

      {/* Left architectural colonnade */}
      <rect x="34" y="0" width="56" height="252" fill="#d9cfc0" />
      <rect x="90" y="0" width="14" height="252" fill="#bfb4a3" />
      <rect x="148" y="48" width="128" height="174" rx="64" fill="#d3c8b7" />
      <rect x="158" y="58" width="108" height="164" rx="54" fill="#ebe4d8" />

      {/* Framed architectural gallery relief on back wall */}
      <rect x="336" y="64" width="136" height="148" rx="4" fill="#e6ded1" stroke="#c7bcaa" strokeWidth="1.5" />
      <rect x="352" y="80" width="104" height="116" fill="#f7f3eb" />
      <circle cx="404" cy="134" r="30" fill="#c7b9a5" />
      <path d="M 374 166 L 434 166" stroke="#7d7265" strokeWidth="1.5" />

      {/* Right gallery wall & tall window aperture */}
      <rect x="526" y="0" width="114" height="252" fill="#d8cebe" />
      <rect x="546" y="34" width="62" height="196" rx="31" fill="#fcf7ee" />
      <line x1="577" y1="34" x2="577" y2="230" stroke="#dfd5c6" strokeWidth="2" />
      <line x1="546" y1="132" x2="608" y2="132" stroke="#dfd5c6" strokeWidth="2" />

      {/* Perspective floor lines */}
      <g stroke="#9b8f7e" strokeOpacity="0.24" strokeWidth="1">
        <line x1="0" y1="248" x2="640" y2="248" />
        <line x1="0" y1="276" x2="640" y2="276" />
        <line x1="0" y1="312" x2="640" y2="312" />
        <line x1="320" y1="248" x2="40" y2="360" />
        <line x1="320" y1="248" x2="180" y2="360" />
        <line x1="320" y1="248" x2="320" y2="360" />
        <line x1="320" y1="248" x2="460" y2="360" />
        <line x1="320" y1="248" x2="600" y2="360" />
      </g>

      {/* Diagonal sunbeams streaming from skylight & window */}
      <polygon points="158,0 296,0 198,360 36,360" fill={`url(#${uid}-beam)`} />
      <polygon points="546,34 608,34 452,360 368,360" fill={`url(#${uid}-beam)`} />

      {/* Soft ground shadow under plinth */}
      <polygon points="244,284 316,284 260,318 186,318" fill="#7a6f60" fillOpacity="0.22" />

      {/* Fluted museum plinth & sculptural sphere */}
      <rect x="244" y="196" width="72" height="88" fill={`url(#${uid}-plinth)`} />
      <line x1="262" y1="196" x2="262" y2="284" stroke="#c3b7a5" strokeWidth="1" />
      <line x1="280" y1="196" x2="280" y2="284" stroke="#c3b7a5" strokeWidth="1" />
      <line x1="298" y1="196" x2="298" y2="284" stroke="#c3b7a5" strokeWidth="1" />
      <ellipse cx="280" cy="196" rx="36" ry="5" fill="#f7f2ea" />
      <ellipse cx="272" cy="195" rx="18" ry="3.5" fill="#8b7f70" fillOpacity="0.25" />
      <circle cx="280" cy="166" r="30" fill={`url(#${uid}-sphere)`} />

      {/* Subtle architectural catalog stamp */}
      <text
        x="24"
        y="338"
        fill="#5c5348"
        fontSize="10"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        letterSpacing="1.6"
        opacity="0.72"
      >
        {caption}
      </text>
    </svg>
  );
}

/** Matching architectural geometry transformed into an atmospheric nocturnal gallery study. */
function NocturneStudyScene({ caption }: { caption: string }) {
  const uid = React.useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 640 360"
      preserveAspectRatio="xMidYMid slice"
      className="size-full"
      aria-hidden
    >
      <defs>
        <linearGradient id={`${uid}-wall`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#12141b" />
          <stop offset="70%" stopColor="#191d28" />
          <stop offset="100%" stopColor="#212633" />
        </linearGradient>
        <linearGradient id={`${uid}-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#161922" />
          <stop offset="100%" stopColor="#0d0f15" />
        </linearGradient>
        <radialGradient id={`${uid}-spot`} cx="50%" cy="28%" r="60%">
          <stop offset="0%" stopColor="#f5d59c" stopOpacity="0.34" />
          <stop offset="55%" stopColor="#c7a069" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#191d28" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-moon`} x1="0.8" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#9db8e0" stopOpacity="0.32" />
          <stop offset="65%" stopColor="#7290bd" stopOpacity="0.09" />
          <stop offset="100%" stopColor="#7290bd" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`${uid}-sphere`} cx="56%" cy="22%" r="72%">
          <stop offset="0%" stopColor="#f7e2bc" />
          <stop offset="35%" stopColor="#867867" />
          <stop offset="78%" stopColor="#2b303f" />
          <stop offset="100%" stopColor="#151821" />
        </radialGradient>
        <linearGradient id={`${uid}-plinth`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2e3342" />
          <stop offset="55%" stopColor="#232734" />
          <stop offset="100%" stopColor="#151822" />
        </linearGradient>
      </defs>

      {/* Back wall & dark honed slate floor */}
      <rect width="640" height="248" fill={`url(#${uid}-wall)`} />
      <rect x="0" y="248" width="640" height="112" fill={`url(#${uid}-floor)`} />

      {/* Warm museum ceiling spotlight cone on center sculpture */}
      <ellipse cx="280" cy="184" rx="170" ry="150" fill={`url(#${uid}-spot)`} />

      {/* Matching left colonnade & recessed arch */}
      <rect x="34" y="0" width="56" height="252" fill="#171b24" />
      <rect x="90" y="0" width="14" height="252" fill="#0f1218" />
      <rect x="148" y="48" width="128" height="174" rx="64" fill="#131620" />
      <rect x="158" y="58" width="108" height="164" rx="54" fill="#1b202d" />

      {/* Framed architectural relief with warm museum gallery wash */}
      <rect x="336" y="64" width="136" height="148" rx="4" fill="#1e222e" stroke="#363d50" strokeWidth="1.5" />
      <rect x="352" y="80" width="104" height="116" fill="#252a38" />
      <circle cx="404" cy="134" r="30" fill="#d9b984" fillOpacity="0.22" stroke="#e4c694" strokeOpacity="0.45" strokeWidth="1" />
      <path d="M 374 166 L 434 166" stroke="#c2a77b" strokeOpacity="0.55" strokeWidth="1.5" />

      {/* Right gallery wall & nocturnal moonlit window */}
      <rect x="526" y="0" width="114" height="252" fill="#161a23" />
      <rect x="546" y="34" width="62" height="196" rx="31" fill="#24314a" />
      <circle cx="585" cy="76" r="10" fill="#dbe8fa" fillOpacity="0.88" />
      <line x1="577" y1="34" x2="577" y2="230" stroke="#182031" strokeWidth="2" />
      <line x1="546" y1="132" x2="608" y2="132" stroke="#182031" strokeWidth="2" />

      {/* Subtle perspective floor seams */}
      <g stroke="#9db2d6" strokeOpacity="0.12" strokeWidth="1">
        <line x1="0" y1="248" x2="640" y2="248" />
        <line x1="0" y1="276" x2="640" y2="276" />
        <line x1="0" y1="312" x2="640" y2="312" />
        <line x1="320" y1="248" x2="40" y2="360" />
        <line x1="320" y1="248" x2="180" y2="360" />
        <line x1="320" y1="248" x2="320" y2="360" />
        <line x1="320" y1="248" x2="460" y2="360" />
        <line x1="320" y1="248" x2="600" y2="360" />
      </g>

      {/* Cool moonlight casting across dark floor */}
      <polygon points="546,34 608,34 452,360 368,360" fill={`url(#${uid}-moon)`} />

      {/* Ground shadow under plinth */}
      <polygon points="244,284 316,284 334,314 226,314" fill="#050609" fillOpacity="0.58" />

      {/* Matching fluted plinth & rim-lit sphere */}
      <rect x="244" y="196" width="72" height="88" fill={`url(#${uid}-plinth)`} />
      <line x1="262" y1="196" x2="262" y2="284" stroke="#363c4f" strokeWidth="1" />
      <line x1="280" y1="196" x2="280" y2="284" stroke="#363c4f" strokeWidth="1" />
      <line x1="298" y1="196" x2="298" y2="284" stroke="#363c4f" strokeWidth="1" />
      <ellipse cx="280" cy="196" rx="36" ry="5" fill="#464b5c" />
      <ellipse cx="280" cy="195" rx="20" ry="3.5" fill="#090b10" fillOpacity="0.55" />
      <circle cx="280" cy="166" r="30" fill={`url(#${uid}-sphere)`} />

      {/* Subtle architectural catalog stamp */}
      <text
        x="616"
        y="338"
        textAnchor="end"
        fill="#a7b4cc"
        fontSize="10"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        letterSpacing="1.6"
        opacity="0.72"
      >
        {caption}
      </text>
    </svg>
  );
}

const controlBtn =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";
const activeBtn =
  "aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background aria-pressed:hover:bg-foreground";

export default function InkRevealSliderDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: Locale;
}) {
  const t = copy[locale];
  const [value, setValue] = React.useState(52);
  const [mode, setMode] = React.useState<InkRevealMode>("ink");

  const slider = (
    <InkRevealSlider
      value={value}
      onValueChange={setValue}
      mode={mode}
      before={<DaylightGalleryScene caption="01 · DAYLIGHT" />}
      after={<NocturneStudyScene caption="02 · NOCTURNE" />}
      beforeLabel={t.beforeLabel}
      afterLabel={t.afterLabel}
      ariaLabel={t.ariaLabel}
      className={compact ? "h-[248px] w-full max-w-[440px]" : "h-[300px] w-full max-w-[540px]"}
    />
  );

  if (compact) {
    return <div className="flex w-full items-center justify-center px-2">{slider}</div>;
  }

  return (
    <div className="flex w-full flex-col items-center gap-5">
      {slider}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          aria-pressed={mode === "ink"}
          className={`${controlBtn} ${activeBtn}`}
          onClick={() => setMode("ink")}
        >
          <Droplets className="size-3.5" aria-hidden />
          {t.modes.ink}
        </button>
        <button
          type="button"
          aria-pressed={mode === "curtain"}
          className={`${controlBtn} ${activeBtn}`}
          onClick={() => setMode("curtain")}
        >
          <SplitSquareHorizontal className="size-3.5" aria-hidden />
          {t.modes.curtain}
        </button>
        <span className="mx-1 h-4 w-px bg-border" aria-hidden />
        {[20, 50, 80].map((preset) => (
          <button
            key={preset}
            type="button"
            aria-pressed={Math.round(value) === preset}
            className={`${controlBtn} ${activeBtn} font-mono tabular-nums`}
            onClick={() => setValue(preset)}
          >
            {preset}%
          </button>
        ))}
      </div>
      <p className="text-center text-[12px] text-muted-foreground">
        <span className="font-mono font-medium tabular-nums text-foreground">
          {t.position} {Math.round(value)}%
        </span>
        <span aria-hidden> · </span>
        {t.hint}
      </p>
    </div>
  );
}
