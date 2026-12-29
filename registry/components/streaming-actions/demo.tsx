import * as React from "react";
import { StreamingActions, type FeedbackVote, type StreamingActionsLabels } from "./index";

interface DemoCopy {
  answer: string;
  labels: StreamingActionsLabels;
  voteUp: string;
  voteDown: string;
  /** Characters revealed per tick (CJK is denser than Latin). */
  charsPerTick: number;
}

const COPY: Record<"zh" | "en", DemoCopy> = {
  zh: {
    answer:
      "已为你从 CueKit 静态目录拉取 ThinkingPill 组件，并自动复用当前项目的 OKLCH 语义色板与暗色主题令牌。",
    labels: {
      streaming: "正在输出",
      stop: "停止",
      copy: "复制",
      copied: "已复制",
      regenerate: "重试",
      helpful: "有帮助",
      notHelpful: "没帮助",
    },
    voteUp: "已记录正向反馈",
    voteDown: "已记录改进反馈",
    charsPerTick: 3,
  },
  en: {
    answer:
      "Pulled the ThinkingPill component from the CueKit registry and reused your project's OKLCH semantic palette and dark-mode tokens.",
    labels: {
      streaming: "Generating",
      stop: "Stop",
      copy: "Copy",
      copied: "Copied",
      regenerate: "Retry",
      helpful: "Helpful",
      notHelpful: "Not helpful",
    },
    voteUp: "Thanks for the feedback",
    voteDown: "Noted — we'll use this to improve",
    charsPerTick: 4,
  },
};

export default function StreamingActionsDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const copy = COPY[locale];
  const total = copy.answer.length;

  // The cursor is tagged with its locale so a language switch restarts from a settled answer
  // instead of resuming an old stream position inside the new text.
  const [stream, setStream] = React.useState({ locale, cursor: total });
  const cursor = stream.locale === locale ? stream.cursor : total;
  const setCursor = React.useCallback(
    (next: number) => setStream({ locale, cursor: next }),
    [locale],
  );
  const [voteNote, setVoteNote] = React.useState("");

  const streaming = cursor < total;

  React.useEffect(() => {
    if (!streaming) return;
    const timer = window.setTimeout(() => {
      setCursor(Math.min(total, cursor + copy.charsPerTick));
    }, 55);
    return () => window.clearTimeout(timer);
  }, [streaming, cursor, total, copy.charsPerTick, setCursor]);

  const handleVote = (vote: FeedbackVote) => {
    setVoteNote(vote === "up" ? copy.voteUp : vote === "down" ? copy.voteDown : "");
  };

  if (compact) {
    return (
      <div className="flex w-full max-w-[400px] flex-col items-start gap-3">
        <div className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm leading-relaxed text-foreground">
          {copy.answer}
        </div>
        <StreamingActions streaming={false} content={copy.answer} labels={copy.labels} />
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3 px-4">
      <div className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm leading-relaxed text-foreground">
        {copy.answer.slice(0, cursor)}
        {streaming && (
          <span className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse bg-foreground align-middle" />
        )}
      </div>

      <div className="flex min-h-9 flex-wrap items-center gap-3">
        <StreamingActions
          streaming={streaming}
          content={copy.answer.slice(0, cursor)}
          labels={copy.labels}
          onStop={() => setCursor(total)}
          onRegenerate={() => {
            setVoteNote("");
            setCursor(0);
          }}
          onFeedback={handleVote}
        />
        {voteNote && (
          <span role="status" className="text-[13px] text-muted-foreground">
            {voteNote}
          </span>
        )}
      </div>
    </div>
  );
}
