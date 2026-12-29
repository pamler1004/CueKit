import { useState } from "react";
import { InfiniteMarqueeWall, type MarqueeWallItem } from "./index";

const studies = [
  { id: "orbit", zh: ["轨道", "旋转研究"], en: ["Orbit", "Rotation study"], path: "M54 13c14 0 31 7 31 14S68 41 54 41 23 34 23 27s17-14 31-14Zm-7 2c9-4 15 6 17 9 5 10 5 16-3 18-8 2-16-9-18-13-4-7-2-11 4-14Z" },
  { id: "fold", zh: ["折面", "纸张研究"], en: ["Fold", "Paper study"], path: "M30 39 49 14h31L61 39Zm13-1 19-23m-9 23 19-23M49 14l12 25" },
  { id: "drift", zh: ["漂流", "波形研究"], en: ["Drift", "Wave study"], path: "M24 21c13 0 15-8 26-8s19 14 34 12M24 27c13 0 15-8 26-8s19 14 34 12M24 33c13 0 15-8 26-8s19 14 34 12" },
  { id: "stack", zh: ["叠层", "层次研究"], en: ["Stack", "Layer study"], path: "m54 11 26 12-26 12-26-12Zm-26 18 26 12 26-12m-52 6 26 12 26-12" },
  { id: "aperture", zh: ["光圈", "光学研究"], en: ["Aperture", "Optics study"], path: "M54 10a17 17 0 1 0 0 34 17 17 0 0 0 0-34Zm-2 0 13 23M39 19h29M41 36l14-25m4 32L45 19m25 16H40m26-21L52 43" },
  { id: "weave", zh: ["交织", "网格研究"], en: ["Weave", "Grid study"], path: "M32 15h44v24H32Zm11 0v24m11-24v24m11-24v24M32 23h44m-44 8h44m-42 7 40-22" },
];

const copy = {
  zh: { label: "形态研究图集", reverse: "反向", play: "播放", pause: "暂停", speed: "速度" },
  en: { label: "Form studies gallery", reverse: "Reverse", play: "Play", pause: "Pause", speed: "Speed" },
};

const control = "h-8 cursor-pointer rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[0.96]";

function showcase(locale: "zh" | "en"): MarqueeWallItem[] {
  return studies.map((study, index) => ({
    id: study.id,
    title: study[locale][0],
    subtitle: study[locale][1],
    badge: String(index + 1).padStart(2, "0"),
    graphic: (
      <svg viewBox="0 0 108 54" fill="none" className="h-full w-auto">
        <path d="M15 27h78M54 5v44" stroke="currentColor" strokeDasharray="1 3" strokeOpacity="0.32" />
        <path d={study.path} stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
      </svg>
    ),
  }));
}

const gallery = { zh: showcase("zh"), en: showcase("en") };

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const text = copy[locale];
  const [paused, setPaused] = useState(false);
  const [reverse, setReverse] = useState(false);
  const [fast, setFast] = useState(false);

  return (
    <div className="flex w-full min-w-0 max-w-[640px] flex-col items-center gap-4">
      <InfiniteMarqueeWall
        label={text.label}
        items={gallery[locale].slice(0, 3)}
        secondRow={gallery[locale].slice(3)}
        direction={reverse ? "right" : "left"}
        speed={fast ? 68 : 28}
        paused={paused}
      />
      {!compact && (
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" className={control} onClick={() => setPaused(!paused)}>{paused ? text.play : text.pause}</button>
          <button type="button" className={control} aria-pressed={reverse} onClick={() => setReverse(!reverse)}>{text.reverse}</button>
          <button type="button" className={`${control} font-mono tabular-nums`} aria-pressed={fast} onClick={() => setFast(!fast)}>{text.speed} {fast ? "2.4×" : "1×"}</button>
        </div>
      )}
    </div>
  );
}
