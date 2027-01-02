import * as React from "react";
import type { CueDemoProps } from "../../schema";
import { TearStripReveal } from "./index";

export default function Demo({ compact = false, locale = "zh" }: CueDemoProps) {
  const zh = locale === "zh";
  const [revealed, setRevealed] = React.useState(false);

  const labels = zh
    ? {
        pullHint: "向右撕开封条",
        pullAriaLabel: "向右拖动或按回车键撕开封条",
        sealedBadge: "已密封",
        revealedBadge: "已启封",
        sealedPlaceholder: "ck_live_•••• •••• ••••",
        copy: "复制密钥",
        copied: "已复制",
        reseal: "重新密封",
        revealedAnnouncement: "封条已撕开，访问令牌已显示",
      }
    : {
        pullHint: "Drag right to tear open",
        pullAriaLabel: "Drag right or press Enter to tear open strip",
        sealedBadge: "Sealed",
        revealedBadge: "Opened",
        sealedPlaceholder: "ck_live_•••• •••• ••••",
        copy: "Copy key",
        copied: "Copied",
        reseal: "Reseal",
        revealedAnnouncement: "Strip torn open, payload revealed",
      };

  const card = (
    <TearStripReveal
      title={zh ? "预览环境访问令牌" : "Preview Access Token"}
      subtitle={zh ? "仅展示一次 · 撕开封条后可复制使用" : "Single-reveal credential · tear strip to unlock"}
      payload="ck_live_94f2_88e1_a03c"
      revealed={revealed}
      onRevealedChange={setRevealed}
      labels={labels}
      className="max-w-sm"
    >
      <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-muted-foreground">
        <span>{zh ? "权限：read:inference" : "Scope: read:inference"}</span>
        <span>{zh ? "有效期 24h" : "Expires in 24h"}</span>
      </div>
    </TearStripReveal>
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
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setRevealed((prev) => !prev)}
          className="inline-flex h-8 cursor-pointer items-center rounded-full bg-foreground px-3.5 text-[13px] font-medium text-background transition-colors hover:bg-foreground/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
        >
          {revealed ? (zh ? "重新封存" : "Reseal card") : zh ? "直接撕开" : "Tear open"}
        </button>
        <span className="inline-flex h-8 items-center rounded-full border border-border bg-muted/50 px-3.5 font-mono text-[12px] text-muted-foreground">
          {revealed ? (zh ? "状态：已启封" : "State: Opened") : zh ? "提示：拖动或按 → 键" : "Tip: Drag or press →"}
        </span>
      </div>
    </div>
  );
}
