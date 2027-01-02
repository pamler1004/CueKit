import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { HoldToBurnCard } from "./index";

export default function Demo({ compact = false, locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  const [confirmed, setConfirmed] = React.useState(false);
  const [durationMs, setDurationMs] = React.useState(1600);
  const [burnCount, setBurnCount] = React.useState(0);

  const labels = zh
    ? {
        holdButton: "长按吊销密钥",
        holdingButton: "正在熔断吊销…",
        confirmedTitle: "密钥已吊销",
        confirmedDescription: "生产推理密钥已从网关节点同步移除，现有连接将在 5 秒内断开。",
        reset: "恢复演练状态",
        holdHint: "支持长按鼠标或按住 Space / Enter",
        progressAnnouncement: (p: number) => `吊销进度 ${p}%`,
        confirmedAnnouncement: "密钥已成功吊销",
      }
    : {
        holdButton: "Hold to revoke key",
        holdingButton: "Dissolving credential…",
        confirmedTitle: "Key revoked",
        confirmedDescription: "The production inference key has been purged across all gateway nodes.",
        reset: "Restore demo",
        holdHint: "Hold pointer or press & hold Space / Enter",
        progressAnnouncement: (p: number) => `Revocation progress ${p}%`,
        confirmedAnnouncement: "Key has been revoked",
      };

  const card = (
    <HoldToBurnCard
      title={zh ? "吊销生产环境 API 密钥" : "Revoke production API key"}
      description={
        zh
          ? "吊销后所有使用此凭证的客户端将立即收到 401 响应，操作不可撤销。"
          : "All active clients using this credential will immediately receive 401 responses. This action cannot be undone."
      }
      targetId="sk-prod-94f2••••8a3c"
      durationMs={durationMs}
      confirmed={confirmed}
      onConfirmedChange={setConfirmed}
      onConfirm={() => setBurnCount((c) => c + 1)}
      labels={labels}
      className="max-w-sm"
    />
  );

  if (compact) {
    return (
      <div className="flex w-full max-w-full min-w-0 items-center justify-center px-1">
        {card}
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-full min-w-0 flex-col items-center gap-4">
      {card}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {[1200, 1600, 2200].map((ms) => (
          <button
            key={ms}
            type="button"
            onClick={() => setDurationMs(ms)}
            className={[
              "inline-flex h-8 cursor-pointer items-center rounded-full px-3.5 font-mono text-[12px] tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]",
              durationMs === ms
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            ].join(" ")}
          >
            {(ms / 1000).toFixed(1)}s
          </button>
        ))}
        <span className="inline-flex h-8 items-center rounded-full border border-border bg-muted/50 px-3.5 font-mono text-[12px] tabular-nums text-muted-foreground">
          {zh ? `完成次数：${burnCount}` : `Confirmed: ${burnCount}`}
        </span>
      </div>
    </div>
  );
}
