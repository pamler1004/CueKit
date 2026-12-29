import * as React from "react";
import { SelectionAiToolbar, type RewriteAction } from "./index";

const copy = {
  zh: {
    original: "我们在清晨沿着河岸慢慢地走。雾气渐渐散开，露出了对岸的旧车站。第一班列车在晨光中驶过。",
    polish: ["清晨，我们漫步河畔。", "薄雾散尽，对岸的旧车站渐渐显出轮廓。", "晨光里，首班列车缓缓驶过。"],
    shorten: ["清晨，我们沿河走。", "雾散了，对岸露出旧车站。", "首班车驶过。"],
    translate: ["At dawn we strolled along the river. ", "As the mist lifted, the old station appeared across the river. ", "The first train passed in the morning light."],
    explain: ["我们一早就来到河边，步子很慢，像是在等什么。", "雾气变淡，原先看不清的车站终于映入眼帘。", "首班车打破了清晨的寂静。"],
    reset: "恢复原文", undo: "撤销采纳", custom: "这段描写记录了清晨河边的见闻。", excerpt: "清晨的河边",
  },
  en: {
    original: "We took a slow walk along the river at dawn. As the fog began to lift, the old station came into view. The first train passed in the morning light.",
    polish: ["At dawn, we strolled along the river.", "The mist thinned to reveal the old station.", "The first train slipped through the morning light."],
    shorten: ["We walked by the river at dawn.", "The fog lifted, revealing the station.", "The first train passed."],
    translate: ["Al amanecer, paseamos junto al río.", "Al disiparse la niebla, apareció la vieja estación.", "El primer tren pasó bajo la luz de la mañana."],
    explain: ["We walked without hurry beside the river as daylight broke.", "The station was already there, but the fog had hidden it.", "The passing train marks the start of the day."],
    reset: "Restore original", undo: "Undo edit", custom: "The passage evokes a quiet morning on the river.", excerpt: "la ribera al amanecer",
  },
};
const control = "h-8 rounded-full bg-muted/60 px-3.5 text-[13px] transition duration-150 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring enabled:cursor-pointer disabled:opacity-40 motion-safe:active:scale-[0.96]";

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  return <Playground key={locale} compact={compact} locale={locale} />;
}

function Playground({ compact, locale }: { compact: boolean; locale: "zh" | "en" }) {
  const sample = copy[locale];
  const [history, setHistory] = React.useState([sample.original]);
  const [revision, setRevision] = React.useState(0);
  const original = Array.from(new Intl.Segmenter(locale, { granularity: "sentence" }).segment(sample.original), part => part.segment.trim());
  function rewrite(action: RewriteAction, selected: string) {
    const clean = selected.trim();
    const matching = original.flatMap((sentence, index) => clean.includes(sentence) ? [index] : []);
    let result = matching.map(index => sample[action][index].trim()).join(locale === "en" || action === "translate" ? " " : "");
    if (!result || matching.map(i => original[i]).join(locale === "en" ? " " : "") !== clean) {
      if (action === "translate") result = sample.excerpt;
      else if (action === "explain") result = sample.custom;
      else if (action === "shorten") result = Array.from(clean).slice(0, Math.max(1, Math.ceil(Array.from(clean).length * 0.6))).join("") + "…";
      else result = locale === "zh" ? `「${clean}」` : `“${clean}”`;
    }
    return selected.replace(clean, () => result);
  }
  const surface = <SelectionAiToolbar key={revision} locale={locale} defaultSentence={compact ? 0 : undefined} value={history[history.length - 1]}
    onValueChange={next => setHistory([...history, next])} onRewrite={rewrite} />;
  if (compact) return <div inert className="flex w-full min-w-0 justify-center">{surface}</div>;
  return <div className="flex w-full min-w-0 max-w-xl flex-col items-center gap-4">
    {surface}
    <div className="flex flex-wrap justify-center gap-2">
      <button type="button" className={control} disabled={history.length < 2} onClick={() => setHistory(history.slice(0, -1))}>{sample.undo}</button>
      <button type="button" className={control} onClick={() => { setHistory([sample.original]); setRevision(revision + 1); }}>{sample.reset}</button>
    </div>
  </div>;
}
