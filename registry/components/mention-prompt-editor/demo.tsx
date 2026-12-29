import * as React from "react";
import { MentionPromptEditor, type MentionItem, type MentionPayload } from "./index";

const files: MentionItem[] = [
  { id: "1", name: "Header.tsx", tokens: 3180 },
  { id: "2", name: "Design.md", kind: "doc", tokens: 5200 },
  { id: "3", name: "tokens.css", tokens: 1140 },
  { id: "4", name: "Navigation.tsx", tokens: 2410 },
  { id: "5", name: "Roadmap.md", kind: "doc", tokens: 960 },
];
const copy = {
  zh: {
    sample: "对照 @Design.md 检查 @Header.tsx 的键盘导航，列出缺失的焦点状态。",
    reset: "恢复示例", clear: "清空输入", sent: "已发送", hint: "输入 @ 选择文件，按 Shift + Enter 换行。",
  },
  en: {
    sample: "Check keyboard navigation in @Header.tsx against @Design.md and list missing focus states.",
    reset: "Restore sample", clear: "Clear prompt", sent: "Sent", hint: "Type @ to pick a file. Shift + Enter adds a line.",
  },
};
const control = "h-8 cursor-pointer rounded-full bg-muted/60 px-3.5 text-[13px] transition duration-150 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  return <Playground key={locale} compact={compact} locale={locale} />;
}

function Playground({ compact, locale }: { compact: boolean; locale: "zh" | "en" }) {
  const labels = copy[locale];
  const [sent, setSent] = React.useState<MentionPayload>();
  const [value, setValue] = React.useState(labels.sample);
  const [context, setContext] = React.useState(files.slice(0, 2));
  const [model, setModel] = React.useState("Opus 5.5");
  const editor = <MentionPromptEditor items={files} locale={locale} value={value} onValueChange={setValue}
    context={context} onContextChange={setContext} model={model} onModelChange={setModel} onSubmit={setSent} />;
  if (compact) return <div inert className="flex w-full min-w-0 justify-center">{editor}</div>;

  return <div className="flex w-full min-w-0 max-w-xl flex-col items-center gap-4">
    {editor}
    <div className="flex flex-wrap justify-center gap-2">
      <button type="button" className={control} onClick={() => {
        setValue(labels.sample); setContext(files.slice(0, 2)); setModel("Opus 5.5"); setSent(undefined);
      }}>{labels.reset}</button>
      <button type="button" className={control} onClick={() => { setValue(""); setSent(undefined); }}>{labels.clear}</button>
    </div>
    <p role="status" className="max-w-full text-center text-[13px] text-muted-foreground [overflow-wrap:anywhere]">
      {sent ? <>{labels.sent} · <span className="font-mono tabular-nums">{sent.model}</span> · {sent.prompt}</> : labels.hint}
    </p>
  </div>;
}
