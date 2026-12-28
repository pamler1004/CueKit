import * as React from "react";
import { StreamingActions, type FeedbackVote } from "./index";

const SAMPLE_TEXT =
  "已为你从 CueKit 静态目录拉取 ThinkingPill 组件，并自动复用当前项目的 OKLCH 语义色板与暗色主题令牌。";

export default function StreamingActionsDemo({ compact = false }: { compact?: boolean }) {
  const [cursor, setCursor] = React.useState(SAMPLE_TEXT.length);
  const [voteNote, setVoteNote] = React.useState("");

  const streaming = cursor < SAMPLE_TEXT.length;

  React.useEffect(() => {
    if (!streaming) return;
    const timer = window.setTimeout(() => {
      setCursor((c) => Math.min(SAMPLE_TEXT.length, c + 3));
    }, 55);
    return () => window.clearTimeout(timer);
  }, [cursor, streaming]);

  const handleVote = (vote: FeedbackVote) => {
    setVoteNote(vote === "up" ? "已记录正向反馈" : vote === "down" ? "已记录改进反馈" : "");
  };

  if (compact) {
    return (
      <div className="flex w-full max-w-[400px] flex-col items-start gap-3">
        <div className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm leading-relaxed text-foreground">
          {SAMPLE_TEXT}
        </div>
        <StreamingActions streaming={false} content={SAMPLE_TEXT} />
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3 px-4">
      <div className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-sm leading-relaxed text-foreground">
        {SAMPLE_TEXT.slice(0, cursor)}
        {streaming && (
          <span className="ml-0.5 inline-block h-3.5 w-[2px] animate-pulse bg-foreground align-middle" />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <StreamingActions
          streaming={streaming}
          content={SAMPLE_TEXT.slice(0, cursor)}
          onStop={() => setCursor(SAMPLE_TEXT.length)}
          onRegenerate={() => {
            setVoteNote("");
            setCursor(0);
          }}
          onFeedback={handleVote}
        />
        {voteNote && <span className="text-[13px] text-muted-foreground">{voteNote}</span>}
      </div>
    </div>
  );
}
