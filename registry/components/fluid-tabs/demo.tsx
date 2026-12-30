import * as React from "react";
import { Activity, ArrowLeft, ArrowRight, LayoutGrid, Settings, Users } from "lucide-react";
import { FluidTabs, type FluidTab } from "./index";

const COPY = {
  zh: {
    a11y: "项目标签页",
    tabs: { overview: "概览", activity: "动态", members: "成员", settings: "设置" },
    overview: {
      title: "cuekit / navigation",
      rows: [
        ["开放 Issue", "12"],
        ["合并请求", "4"],
        ["本周提交", "38"],
      ],
    },
    activity: {
      items: [
        ["合并", "fluid-tabs 滑动指示器", "2 分钟前"],
        ["评论", "breadcrumb-morph 弹层", "26 分钟前"],
        ["推送", "6 个提交到 master", "1 小时前"],
      ],
    },
    members: {
      title: "4 位协作者",
      people: [
        ["LX", "Lexin", "维护者"],
        ["MO", "Mora", "设计"],
        ["RH", "Rui", "工程"],
      ],
    },
    settings: {
      rows: [
        ["合并前需要评审", "开"],
        ["自动关闭陈旧 Issue", "开"],
        ["公开部署预览", "关"],
      ],
      on: "开",
      off: "关",
    },
    controls: { previous: "上一个", next: "下一个" },
    readout: "当前",
    hint: "方向键切换，鼠标划过看指示器延展",
  },
  en: {
    a11y: "Project tabs",
    tabs: { overview: "Overview", activity: "Activity", members: "Members", settings: "Settings" },
    overview: {
      title: "cuekit / navigation",
      rows: [
        ["Open issues", "12"],
        ["Pull requests", "4"],
        ["Commits this week", "38"],
      ],
    },
    activity: {
      items: [
        ["Merged", "fluid-tabs sliding indicator", "2m ago"],
        ["Commented", "breadcrumb-morph popover", "26m ago"],
        ["Pushed", "6 commits to master", "1h ago"],
      ],
    },
    members: {
      title: "4 collaborators",
      people: [
        ["LX", "Lexin", "Maintainer"],
        ["MO", "Mora", "Design"],
        ["RH", "Rui", "Engineering"],
      ],
    },
    settings: {
      rows: [
        ["Require reviews before merge", "On"],
        ["Auto-close stale issues", "On"],
        ["Public deploy previews", "Off"],
      ],
      on: "On",
      off: "Off",
    },
    controls: { previous: "Previous", next: "Next" },
    readout: "Active",
    hint: "Use arrow keys to switch; hover to see the indicator stretch",
  },
} as const;

type Locale = keyof typeof COPY;
type TabKey = keyof (typeof COPY)["zh"]["tabs"];

const ORDER: TabKey[] = ["overview", "activity", "members", "settings"];

function useTabs(locale: Locale, withContent: boolean, narrow = false): FluidTab[] {
  const t = COPY[locale];
  return React.useMemo(() => {
    const tabs: FluidTab[] = [
      { value: "overview", label: t.tabs.overview, icon: <LayoutGrid /> },
      { value: "activity", label: t.tabs.activity, icon: <Activity />, badge: 3 },
      { value: "members", label: t.tabs.members, icon: <Users /> },
      { value: "settings", label: t.tabs.settings, icon: <Settings /> },
    ];
    if (!withContent) {
      // Narrow cards drop the icons and the last tab so the pill never has to scroll.
      return narrow ? tabs.slice(0, 3).map(({ icon: _icon, ...tab }) => tab) : tabs;
    }
    const rowClass = "flex h-8 items-center justify-between gap-6 border-b border-border/60 last:border-b-0";
    const muted = "text-muted-foreground";
    return tabs.map((tab) => {
      if (tab.value === "overview") {
        return {
          ...tab,
          content: (
            <div className="flex flex-col">
              <p className="mb-1 font-mono text-xs text-muted-foreground">{t.overview.title}</p>
              {t.overview.rows.map(([label, value]) => (
                <div key={label} className={rowClass}>
                  <span className={muted}>{label}</span>
                  <span className="font-mono tabular-nums">{value}</span>
                </div>
              ))}
            </div>
          ),
        };
      }
      if (tab.value === "activity") {
        return {
          ...tab,
          content: (
            <ul className="flex flex-col">
              {t.activity.items.map(([kind, text, time]) => (
                <li key={text} className="flex h-8 items-center gap-2">
                  <span className="w-10 shrink-0 text-xs text-muted-foreground">{kind}</span>
                  <span className="min-w-0 flex-1 truncate">{text}</span>
                  <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">{time}</span>
                </li>
              ))}
            </ul>
          ),
        };
      }
      if (tab.value === "members") {
        return {
          ...tab,
          content: (
            <div className="flex flex-col">
              <p className="mb-1 text-xs text-muted-foreground">{t.members.title}</p>
              {t.members.people.map(([initials, name, role]) => (
                <div key={name} className={rowClass}>
                  <span className="flex items-center gap-2">
                    <span className="flex size-5 items-center justify-center rounded-full bg-muted font-mono text-[10px] text-foreground">
                      {initials}
                    </span>
                    {name}
                  </span>
                  <span className={muted}>{role}</span>
                </div>
              ))}
            </div>
          ),
        };
      }
      return {
        ...tab,
        content: (
          <div className="flex flex-col">
            {t.settings.rows.map(([label, state]) => {
              const on = state === t.settings.on;
              return (
                <div key={label} className={rowClass}>
                  <span className={muted}>{label}</span>
                  <span className="flex items-center gap-2">
                    <span
                      className={[
                        "relative h-4 w-7 rounded-full transition-colors",
                        on ? "bg-foreground" : "bg-border",
                      ].join(" ")}
                    >
                      <span
                        className={[
                          "absolute top-0.5 size-3 rounded-full bg-background transition-transform",
                          on ? "translate-x-3.5" : "translate-x-0.5",
                        ].join(" ")}
                      />
                    </span>
                    <span className="w-5 text-right">{state}</span>
                  </span>
                </div>
              );
            })}
          </div>
        ),
      };
    });
  }, [t, withContent]);
}

export default function FluidTabsDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const tabs = useTabs(locale, !compact);
  const [value, setValue] = React.useState<TabKey>("overview");

  if (compact) {
    return (
      <div className="w-full max-w-[380px]">
        <FluidTabs tabs={tabs} value={value} onValueChange={(next) => setValue(next as TabKey)} ariaLabel={t.a11y} />
      </div>
    );
  }

  const index = ORDER.indexOf(value);
  const step = (delta: number) => setValue(ORDER[(index + delta + ORDER.length) % ORDER.length]);
  const buttonClass =
    "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]";

  return (
    <div className="flex w-full min-w-0 max-w-[440px] flex-col items-center gap-4">
      <FluidTabs tabs={tabs} value={value} onValueChange={(next) => setValue(next as TabKey)} ariaLabel={t.a11y} className="w-full" />
      <div className="flex flex-wrap items-center justify-center gap-2">
        <button type="button" onClick={() => step(-1)} className={buttonClass}>
          <ArrowLeft className="size-3.5" />
          {t.controls.previous}
        </button>
        <button type="button" onClick={() => step(1)} className={buttonClass}>
          {t.controls.next}
          <ArrowRight className="size-3.5" />
        </button>
        <span className="inline-flex h-8 items-center rounded-full bg-muted px-3.5 font-mono text-xs text-muted-foreground">
          {t.readout}
          <span className="ml-1.5 text-foreground">{t.tabs[value]}</span>
        </span>
      </div>
      <p className="text-xs text-muted-foreground/80">{t.hint}</p>
    </div>
  );
}
