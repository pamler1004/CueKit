import { Fingerprint } from "lucide-react";
import { useState } from "react";
import { BorderBeamCard, type BorderBeamFinish } from "./index";

const copy = {
  zh: { title: "访问密钥", subtitle: "用于生产环境的只读密钥", scope: "权限范围", ready: "只读", silver: "银色", champagne: "香槟色", hold: "暂停", play: "播放", length: "光束长度", short: "短光束", long: "长光束" },
  en: { title: "Access key", subtitle: "Read-only key for production", scope: "Permission", ready: "Read only", silver: "Silver", champagne: "Champagne", hold: "Pause", play: "Play", length: "Beam length", short: "Short beam", long: "Long beam" },
};

const control = "h-8 cursor-pointer rounded-full border border-border bg-card px-3.5 text-[13px] font-medium text-foreground hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-[0.96]";

export default function Demo({ compact = false, locale = "zh" }: { compact?: boolean; locale?: "zh" | "en" }) {
  const text = copy[locale];
  const [finish, setFinish] = useState<BorderBeamFinish>("silver");
  const [paused, setPaused] = useState(false);
  const [long, setLong] = useState(false);

  return (
    <div className="flex w-full max-w-[380px] flex-col items-center gap-4">
      <BorderBeamCard className="w-full p-5" finish={finish} paused={paused} beamSize={long ? 152 : 84} duration={5}>
        <div aria-hidden="true" className="grid size-9 place-items-center rounded-xl border border-border bg-muted text-foreground">
          <Fingerprint className="size-4" />
        </div>
        <p className="mt-4 text-base font-semibold tracking-tight">{text.title}</p>
        <p className="mt-1 text-xs text-muted-foreground">{text.subtitle}</p>
        <div className="my-4 rounded-lg border border-border bg-muted/55 px-3 py-2 font-mono text-xs tabular-nums">ck_live_••••••7B21</div>
        <div className="flex items-center justify-between gap-3 border-t border-border pt-3 text-xs">
          <span className="text-muted-foreground">{text.scope}</span>
          <span className="rounded-md border border-border px-2 py-1 font-medium">{text.ready}</span>
        </div>
      </BorderBeamCard>
      {!compact && (
        <div className="flex flex-wrap justify-center gap-2">
          {(["silver", "champagne"] as const).map((option) => (
            <button type="button" key={option} className={control} aria-pressed={finish === option} onClick={() => setFinish(option)}>{text[option]}</button>
          ))}
          <button type="button" className={control} aria-label={text.length} onClick={() => setLong(!long)}>{long ? text.short : text.long}</button>
          <button type="button" className={control} onClick={() => setPaused(!paused)}>{paused ? text.play : text.hold}</button>
        </div>
      )}
    </div>
  );
}
