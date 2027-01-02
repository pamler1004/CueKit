import * as React from "react";
import { RotateCcw } from "lucide-react";
import type { CueDemoProps } from "../../schema";
import {
  InertialDateReel,
  type ReelColumn,
  type ReelOption,
  type ReelValue,
} from "./index";

const DAYS: readonly ReelOption[] = Array.from({ length: 31 }, (_, i) => {
  const s = String(i + 1).padStart(2, "0");
  return { value: s, label: s };
});

const HOURS: readonly ReelOption[] = Array.from({ length: 24 }, (_, i) => {
  const s = String(i).padStart(2, "0");
  return { value: `${s}:00`, label: `${s}:00` };
});

const MONTHS_ZH: readonly ReelOption[] = [
  "01月", "02月", "03月", "04月", "05月", "06月",
  "07月", "08月", "09月", "10月", "11月", "12月",
].map((label, i) => ({ value: String(i + 1).padStart(2, "0"), label }));

const MONTHS_EN: readonly ReelOption[] = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
].map((label, i) => ({ value: String(i + 1).padStart(2, "0"), label }));

const COPY = {
  zh: {
    ariaLabel: "排期日期与时间滚轮",
    monthCol: "月份",
    dayCol: "日期",
    timeCol: "时刻",
    hint: "上下拖动轻扫可惯性滑行，滚轮与方向键逐格定位，点击任意行直接吸附到读数窗",
    presets: [
      { id: "morning", label: "早间构建", value: { month: "03", day: "18", hour: "09:00" } },
      { id: "noon", label: "午间发布", value: { month: "06", day: "24", hour: "14:00" } },
      { id: "night", label: "夜间快照", value: { month: "11", day: "05", hour: "22:00" } },
    ],
    reset: "重置",
    format: (v: ReelValue) => `${v.month} 月 ${v.day} 日 · ${v.hour}`,
  },
  en: {
    ariaLabel: "Schedule date and time reel",
    monthCol: "Month",
    dayCol: "Day",
    timeCol: "Time",
    hint: "Flick vertically for inertial coasting, scroll with wheel or arrow keys, or tap any row to snap into the reading window",
    presets: [
      { id: "morning", label: "Morning build", value: { month: "03", day: "18", hour: "09:00" } },
      { id: "noon", label: "Midday release", value: { month: "06", day: "24", hour: "14:00" } },
      { id: "night", label: "Nightly snapshot", value: { month: "11", day: "05", hour: "22:00" } },
    ],
    reset: "Reset",
    format: (v: ReelValue) => {
      const m = MONTHS_EN.find((o) => o.value === v.month)?.label ?? v.month;
      return `${m} ${v.day} · ${v.hour}`;
    },
  },
} as const;

const INITIAL_VALUE: ReelValue = { month: "03", day: "18", hour: "09:00" };

export default function InertialDateReelDemo({
  compact = false,
  locale = "zh",
}: CueDemoProps) {
  const t = COPY[locale];
  const [value, setValue] = React.useState<ReelValue>(INITIAL_VALUE);

  const columns = React.useMemo<readonly ReelColumn[]>(
    () => [
      { id: "month", label: t.monthCol, options: locale === "zh" ? MONTHS_ZH : MONTHS_EN, align: "center" },
      { id: "day", label: t.dayCol, options: DAYS, align: "center" },
      { id: "hour", label: t.timeCol, options: HOURS, align: "center" },
    ],
    [locale, t.dayCol, t.monthCol, t.timeCol]
  );

  if (compact) {
    return (
      <div className="flex w-full max-w-full min-w-0 items-center justify-center px-3">
        <InertialDateReel
          columns={columns}
          defaultValue={INITIAL_VALUE}
          visibleCount={5}
          itemHeight={34}
          ariaLabel={t.ariaLabel}
          className="max-w-[300px]"
        />
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-md min-w-0 flex-col items-center gap-5 px-4">
      <InertialDateReel
        columns={columns}
        value={value}
        onValueChange={(next) => setValue(next)}
        visibleCount={5}
        itemHeight={36}
        ariaLabel={t.ariaLabel}
        formatSummary={t.format}
      />

      <p className="text-center text-[12.5px] leading-relaxed text-muted-foreground">
        {t.hint}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {t.presets.map((preset) => {
          const active =
            value.month === preset.value.month &&
            value.day === preset.value.day &&
            value.hour === preset.value.hour;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => setValue(preset.value)}
              className={[
                "h-8 cursor-pointer rounded-full px-3.5 text-[13px] transition-colors active:scale-[0.96]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "bg-foreground text-background"
                  : "bg-card text-foreground ring-1 ring-inset ring-border hover:bg-muted",
              ].join(" ")}
            >
              {preset.label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setValue(INITIAL_VALUE)}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-card px-3.5 text-[13px] text-foreground ring-1 ring-inset ring-border transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
        >
          <RotateCcw className="size-3.5" />
          <span>{t.reset}</span>
        </button>
      </div>
    </div>
  );
}
