import { Check, CircleDot, Radio, ArrowUp, ScanLine, type LucideIcon } from "lucide-react";
import { useApp } from "@/context/app-context";
import { warmThemeSweep } from "@/lib/motion/theme-transitions";

type Option = {
  id: string;
  icon: LucideIcon;
  name: string;
  description: string;
  timing: string;
  active: boolean;
  action: string;
  play: (button: HTMLButtonElement) => void;
  warm?: () => void;
};

function MotionCard({ id, icon: Icon, name, description, timing, active, action, play, warm }: Option) {
  const { t } = useApp();
  return (
    <article className={`flex flex-col rounded-2xl border bg-card p-5 sm:p-6 ${active ? "border-foreground/50" : "border-border"}`}>
      <div className="flex min-h-6 items-center gap-2">
        <Icon className="size-5" strokeWidth={1.6} aria-hidden />
        <span className="font-mono text-xs text-muted-foreground">{id}</span>
        {active && (
          <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-xs">
            <Check className="size-3" aria-hidden />{t("当前使用", "Active")}
          </span>
        )}
      </div>
      <h3 className="mt-4 text-lg font-semibold tracking-tight">{name}</h3>
      <p className="mb-5 mt-1 flex-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="font-mono text-xs text-muted-foreground">{timing}</span>
        <button
          type="button"
          aria-label={`${name} · ${action}`}
          onFocus={warm}
          onPointerEnter={warm}
          onClick={(event) => play(event.currentTarget)}
          className="h-9 cursor-pointer rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/85"
        >
          <span className="block">{action}</span>
        </button>
      </div>
    </article>
  );
}

export function LabPage() {
  const { t, theme, themeMotion, setThemeMotion, toggleTheme, langMotion, setLangMotion, toggleLocale } = useApp();
  const themeAction = theme === "dark" ? t("切到浅色", "Switch to light") : t("切到深色", "Switch to dark");
  const langAction = t("切到英文", "Switch to Chinese");

  return (
    <main className="mx-auto max-w-5xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14">
      <h1 className="text-3xl font-semibold tracking-tight">{t("动效实验", "Motion lab")}</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        {t("点击按钮即可体验全站切换。此浏览器会记住每组最后使用的动效。", "Try each transition across CueKit. This browser remembers your last choice in each pair.")}
      </p>
      <section className="mt-10">
        <h2 className="mb-4 text-xl font-semibold tracking-tight">{t("昼夜切换", "Theme transitions")}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <MotionCard id="1A" icon={CircleDot} name={t("光圈脉冲 Cue Iris", "Cue Iris")}
            description={t("一圈细线从按钮向外扩展，沿圆弧揭开新主题。", "A fine ring opens from the button, revealing the new theme along its edge.")}
            timing="520 ms" active={themeMotion === "iris"} action={themeAction}
            play={(button) => { setThemeMotion("iris"); toggleTheme(button, "iris"); }} />
          <MotionCard id="1B" icon={Radio} name={t("中心单色折射波 Center Ripple", "Center Ripple")}
            description={t("短暂蓄力后，冰银色波纹从按钮向四周折射。", "After a short pause, a silver wave ripples outward from the button.")}
            timing="220 + 1100 ms" active={themeMotion === "ripple"} action={themeAction} warm={warmThemeSweep}
            play={(button) => { setThemeMotion("ripple"); toggleTheme(button, "ripple"); }} />
        </div>
      </section>
      <section className="mt-10">
        <h2 className="mb-4 text-xl font-semibold tracking-tight">{t("中英切换", "Language transitions")}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <MotionCard id="2A" icon={ArrowUp} name={t("机械微距纵滑 Vertical Slot", "Vertical Slot")}
            description={t("旧文字向上滑出，新文字从下方依次接入。", "Each line slides up as its translation rises into place.")}
            timing="8 px · 220 / 300 ms" active={langMotion === "slot"} action={langAction}
            play={() => { setLangMotion("slot"); toggleLocale("slot"); }} />
          <MotionCard id="2B" icon={ScanLine} name={t("流式水平扫换 Stream Wipe", "Stream Wipe")}
            description={t("译文从左向右逐行展开，像在阅读流式回复。", "The translation sweeps in from the left, like a streaming reply.")}
            timing="300 / 360 ms" active={langMotion === "wipe"} action={langAction}
            play={() => { setLangMotion("wipe"); toggleLocale("wipe"); }} />
        </div>
      </section>
      <section className="mt-4 rounded-2xl bg-stage p-6 sm:p-8">
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-full border bg-card px-3 py-1">{t("实时预览", "Live preview")}</span>
          <span className="rounded-full border bg-card px-3 py-1">{t("对话界面", "Chat UI")}</span>
        </div>
        <h2 className="mt-5 text-xl font-semibold tracking-tight">{t("让等待有迹可循", "Show what happens while people wait")}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {t("从发出问题到收到回答，细微的状态变化让用户知道助手正在做什么。", "From the first question to the final answer, subtle changes show what the assistant is doing.")}
        </p>
        <ul className="mt-4 list-inside list-disc space-y-1.5 text-sm">
          <li>{t("检索时显示正在查阅的来源", "Show the sources being searched")}</li>
          <li>{t("回答完成后提供复制和重试操作", "Offer copy and retry actions when the reply is complete")}</li>
        </ul>
      </section>
    </main>
  );
}
