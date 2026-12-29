import { ArrowUpRight } from "lucide-react";
import { REGISTERED_COMPONENTS } from "@/generated/registry";
import { CUE_CATEGORIES } from "@registry/schema";
import { useApp } from "@/context/app-context";
import { CueKitMark } from "@/components/shell/site-header";

export function SiteFooter() {
  const { t, navigate } = useApp();

  return (
    <footer className="border-t border-border/70 bg-background">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-sm">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold tracking-tight text-foreground"
          >
            <CueKitMark className="size-6" />
            <span>CueKit</span>
            <span className="rounded-full border border-border px-2 py-0.5 font-mono text-[10px] font-normal text-muted-foreground">
              MIT
            </span>
          </button>
          <p className="mt-3 text-[13px] leading-relaxed text-muted-foreground">
            {t(
              `开源的 React 19 + Tailwind v4 微交互组件画廊，共收录 ${REGISTERED_COMPONENTS.length} 个原创组件、覆盖 ${CUE_CATEGORIES.length} 大场景，一套源码同步服务人工复制、shadcn CLI 与 AI Skill。`,
              `Open-source React 19 + Tailwind v4 micro-interaction gallery featuring ${REGISTERED_COMPONENTS.length} original components across ${CUE_CATEGORIES.length} categories. Copy source, install via shadcn CLI, or pull with an AI skill.`,
            )}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-10 text-[13px] sm:grid-cols-3">
          <div>
            <div className="font-medium text-foreground">{t("探索", "Explore")}</div>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              <li>
                <button
                  type="button"
                  onClick={() => navigate("/components")}
                  className="cursor-pointer transition-colors hover:text-foreground"
                >
                  {t("全部组件", "All Components")}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("/docs/install")}
                  className="cursor-pointer transition-colors hover:text-foreground"
                >
                  {t("安装指南", "Installation")}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate("/docs/ai")}
                  className="cursor-pointer transition-colors hover:text-foreground"
                >
                  {t("AI Skill 接入", "AI Skill Setup")}
                </button>
              </li>
            </ul>
          </div>

          <div>
            <div className="font-medium text-foreground">{t("机器接口", "Machine Endpoints")}</div>
            <ul className="mt-3 space-y-2 font-mono text-xs text-muted-foreground">
              <li>
                <a
                  href="/ai/search-index.json"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                >
                  /ai/search-index.json
                  <ArrowUpRight className="size-3 opacity-60" />
                </a>
              </li>
              <li>
                <a
                  href="/r/registry.json"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                >
                  /r/registry.json
                  <ArrowUpRight className="size-3 opacity-60" />
                </a>
              </li>
              <li>
                <a
                  href="/llms.txt"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                >
                  /llms.txt
                  <ArrowUpRight className="size-3 opacity-60" />
                </a>
              </li>
            </ul>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <div className="font-medium text-foreground">{t("快捷键", "Shortcuts")}</div>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              <li className="flex items-center justify-between gap-4">
                <span>{t("全局搜索", "Quick Search")}</span>
                <kbd className="rounded-md border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                  ⌘K
                </kbd>
              </li>
              <li className="flex items-center justify-between gap-4">
                <span>{t("光圈昼夜切换", "Cue Iris Theme")}</span>
                <kbd className="rounded-md border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[11px] text-foreground">
                  D
                </kbd>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-border/50">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:px-6">
          <span>
            © {new Date().getFullYear()} CueKit · {t("纯代码原创 · MIT 开源协议", "100% Original Code · MIT License")}
          </span>
          <span className="font-mono tabular-nums">
            React 19 · Tailwind CSS v4 · Motion
          </span>
        </div>
      </div>
    </footer>
  );
}
