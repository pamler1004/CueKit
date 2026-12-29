import * as React from "react";
import { BranchSwitcher, type ResponseBranch } from "./index";

const copy = {
  zh: {
    reset: "重置分支", first: "定位首版",
    samples: [
      ["保留输入", "发送时先保存本地草稿。服务端确认收到消息后，再清空输入框。"],
      ["失败后原地重试", "保留用户写下的内容，在消息旁显示「重试」。\n连接恢复后，沿用原消息标识再次发送，避免出现重复回复。"],
      ["离线队列", "离线时将消息存入本地队列，并标注「等待连接」。网络恢复后，按写入顺序逐条发送。"],
      ["允许撤销", "发送后留出短暂的撤销窗口。用户撤销时，将文本和附件一起放回输入框。"],
      ["同步状态", "将消息标记为待确认。收到服务端回执时更新状态，保留原有时间和滚动位置。"],
      ["弱网反馈", "连接不稳定时，先显示本地副本。若回执超时，再提供手动重试入口。"],
    ],
  },
  en: {
    reset: "Reset branches", first: "First version",
    samples: [
      ["Preserve the draft", "Save a local draft on send. Clear the editor once the server acknowledges the message."],
      ["Retry in place", "Keep the message visible and offer Retry beside it.\nReuse the message ID when the connection returns to prevent duplicate replies."],
      ["Offline queue", "Queue messages locally while offline. Mark them as waiting and send them in order when the network returns."],
      ["Offer undo", "Allow a brief undo window. Restore both the message and its attachments if the user cancels."],
      ["Sync delivery status", "Mark the message as pending. Update it in place on receipt, preserving the original timestamp and scroll position."],
      ["Slow connections", "Show a local copy immediately. Offer a manual retry only if the server takes too long to respond."],
    ],
  },
};
const control = "h-8 cursor-pointer rounded-full bg-muted/60 px-3.5 text-[13px] transition duration-150 hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-[0.96]";

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const [revision, setRevision] = React.useState(0);
  return <Playground key={`${locale}-${revision}`} compact={compact} locale={locale} reset={() => setRevision(revision + 1)} />;
}

function Playground({ compact, locale, reset }: { compact: boolean; locale: "zh" | "en"; reset: () => void }) {
  const labels = copy[locale];
  function variant(i: number): ResponseBranch {
    const [summary, text] = labels.samples[i % labels.samples.length];
    return {
      id: String(i), summary, text, model: ["Gemini 4", "Opus 5.5", "GPT-5"][i % 3],
      timestamp: i < 4 ? `09:${24 + i}` : new Date().toTimeString().slice(0, 5),
      tokens: Math.ceil(text.length / (locale === "en" ? 4 : 1.5)),
    };
  }
  const [branches, setBranches] = React.useState(() => [0, 1, 2, 3].map(variant));
  const [value, setValue] = React.useState("1");
  const card = <BranchSwitcher locale={locale} branches={branches} onBranchesChange={setBranches} value={value} onValueChange={setValue}
    onGenerate={(_, signal) => new Promise(resolve => {
      const timer = window.setTimeout(() => resolve(variant(branches.length)), 650);
      signal.addEventListener("abort", () => window.clearTimeout(timer), { once: true });
    })} />;
  if (compact) return <div inert className="flex w-full min-w-0 justify-center">{card}</div>;
  return <div className="flex w-full min-w-0 max-w-xl flex-col items-center gap-4">
    {card}
    <div className="flex flex-wrap justify-center gap-2">
      <button type="button" className={control} onClick={() => setValue("0")}>{labels.first}</button>
      <button type="button" className={control} onClick={reset}>{labels.reset}</button>
    </div>
  </div>;
}
