import * as React from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  Info,
  Moon,
  RotateCcw,
  Sun,
} from "lucide-react";
import {
  COMPONENT_BY_SLUG,
  REGISTERED_COMPONENTS,
  SITE_ORIGIN,
} from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { useComponentCode } from "@/hooks/use-component-code";
import { LazyDemoStage } from "@/components/docs/lazy-demo-stage";
import { CopyForAiMenu } from "@/components/docs/copy-for-ai-menu";
import { CodeBlock } from "@/components/docs/code-block";
import { cn } from "@/lib/utils";

type PackageManager = "shadcn" | "npm" | "pnpm" | "yarn" | "bun";

export function ComponentDetail({ slug }: { slug: string }) {
  const { t, locale, theme, navigate } = useApp();
  const entry = COMPONENT_BY_SLUG.get(slug);
  const { data: codeData, loading: codeLoading } = useComponentCode(slug);
  const [demoSeed, setDemoSeed] = React.useState(0);
  const [stageInverted, setStageInverted] = React.useState(false);
  const [pm, setPm] = React.useState<PackageManager>("shadcn");
  const [fileIndex, setFileIndex] = React.useState(0);

  React.useEffect(() => {
    setDemoSeed(0);
    setFileIndex(0);
    setStageInverted(false);
  }, [slug]);

  if (!entry) {
    return (
      <div className="mx-auto max-w-2xl py-20 text-center">
        <p className="text-lg font-medium">{t("未找到该组件", "Component not found")}</p>
        <button
          type="button"
          onClick={() => navigate("/components")}
          className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background"
        >
          <ChevronLeft className="size-4" />
          {t("返回组件库", "Back to Components")}
        </button>
      </div>
    );
  }

  const index = REGISTERED_COMPONENTS.findIndex((c) => c.meta.slug === slug);
  const prevEntry = index > 0 ? REGISTERED_COMPONENTS[index - 1] : null;
  const nextEntry =
    index >= 0 && index < REGISTERED_COMPONENTS.length - 1
      ? REGISTERED_COMPONENTS[index + 1]
      : null;

  const { meta } = entry;
  const files = codeData?.files ?? [];
  const depsList = meta.dependencies.join(" ");
  const installCommands: Record<PackageManager, string> = {
    shadcn: `npx shadcn@latest add ${SITE_ORIGIN}/r/${meta.slug}.json`,
    npm: depsList ? `npm install ${depsList}` : "# No extra packages required",
    pnpm: depsList ? `pnpm add ${depsList}` : "# No extra packages required",
    yarn: depsList ? `yarn add ${depsList}` : "# No extra packages required",
    bun: depsList ? `bun add ${depsList}` : "# No extra packages required",
  };

  const activeFile = files[fileIndex] ?? files[0];
  const activeFileName = activeFile?.fileName ?? entry.fileNames[fileIndex] ?? `${meta.slug}.tsx`;

  const toc = [
    { id: "preview", label: t("演示", "Preview") },
    { id: "install", label: t("安装", "Install") },
    { id: "code", label: t("源码", "Code") },
    { id: "usage", label: t("使用示例", "Usage") },
    { id: "prompt", label: t("复现提示词", "AI Prompt") },
    { id: "api", label: t("API 参考", "API Reference") },
  ];

  return (
    <div className="flex w-full items-start justify-center gap-10">
      <article className="min-w-0 flex-1 max-w-3xl pb-24">
        <button
          type="button"
          onClick={() => navigate("/components")}
          className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft className="size-3.5" />
          <span>{t("返回组件库", "Back to Components")}</span>
        </button>

        {/* Header: Title + Copy for AI + Prev/Next arrows (LeiBox layout) */}
        <header className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {meta.name[locale]}
            </h1>
            <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
              {meta.description[locale]}
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {meta.discovery.visualTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-border/70 bg-muted/50 px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <CopyForAiMenu entry={entry} />
            <div className="hidden items-center gap-1 sm:flex">
              <button
                type="button"
                disabled={!prevEntry}
                onClick={() => prevEntry && navigate(`/components/${prevEntry.meta.slug}`)}
                aria-label={t("上一个组件", "Previous component")}
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-border/80 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ArrowLeft className="size-3.5" />
              </button>
              <button
                type="button"
                disabled={!nextEntry}
                onClick={() => nextEntry && navigate(`/components/${nextEntry.meta.slug}`)}
                aria-label={t("下一个组件", "Next component")}
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-border/80 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-not-allowed disabled:opacity-35"
              >
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          </div>
        </header>

        {/* Interactive Stage */}
        <section id="preview" className="mt-7 scroll-mt-24">
          <div
            className={cn(
              "relative flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-stage",
              stageInverted &&
                (theme === "dark"
                  ? "bg-neutral-50 text-neutral-950 [--background:oklch(1_0_0)] [--foreground:oklch(0.145_0_0)] [--card:oklch(1_0_0)] [--card-foreground:oklch(0.145_0_0)] [--muted:oklch(0.962_0_0)] [--muted-foreground:oklch(0.52_0_0)] [--border:oklch(0.915_0_0)] [--stage:oklch(0.968_0_0)]"
                  : "dark bg-neutral-950 text-neutral-50"),
            )}
          >
            <div
              style={{ minHeight: meta.stageHeight ?? 340 }}
              className="cuekit-stage-grid flex w-full flex-1 items-center justify-center overflow-x-clip p-6 sm:p-10"
            >
              <React.Fragment key={demoSeed}>
                <LazyDemoStage entry={entry} locale={locale} eager />
              </React.Fragment>
            </div>

            <div className="flex items-center justify-between border-t border-border/60 bg-background/70 px-4 py-2 backdrop-blur-xs">
              <span className="font-mono text-[11px] text-muted-foreground">
                React 19 · Tailwind v4 · MIT
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDemoSeed((s) => s + 1)}
                  className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:scale-95"
                >
                  <RotateCcw className="size-3" />
                  <span>{t("重置演示", "Reset")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStageInverted((v) => !v)}
                  className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:scale-95"
                >
                  {stageInverted ? (
                    theme === "dark" ? <Moon className="size-3" /> : <Sun className="size-3" />
                  ) : theme === "dark" ? (
                    <Sun className="size-3" />
                  ) : (
                    <Moon className="size-3" />
                  )}
                  <span>
                    {stageInverted
                      ? t("恢复跟随", "Follow Theme")
                      : theme === "dark"
                        ? t("浅色舞台", "Light Stage")
                        : t("深色舞台", "Dark Stage")}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Install Section */}
        <section id="install" className="mt-10 scroll-mt-24">
          <h2 className="text-lg font-semibold tracking-tight">{t("安装", "Install")}</h2>
          <p className="mt-1.5 text-[13.5px] text-muted-foreground">
            {t(
              "支持通过 shadcn CLI 一键拉取，或直接安装依赖后复制下方完整源码文件。",
              "Install via shadcn CLI, or install peer dependencies and copy the standalone source below.",
            )}
          </p>
          <div className="mt-3 flex flex-wrap gap-1 rounded-xl border border-border/80 bg-muted/40 p-1 w-fit">
            {(["shadcn", "npm", "pnpm", "yarn", "bun"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setPm(item)}
                className={cn(
                  "cursor-pointer rounded-lg px-2.5 py-1 font-mono text-xs transition-colors",
                  pm === item
                    ? "bg-background font-medium text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {item === "shadcn" ? "shadcn CLI" : item}
              </button>
            ))}
          </div>
          <CodeBlock
            code={installCommands[pm]}
            label={pm === "shadcn" ? "cli" : pm}
            className="mt-3"
          />
        </section>

        {/* Source Code Section */}
        <section id="code" className="mt-10 scroll-mt-24">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold tracking-tight">{t("源码", "Code")}</h2>
            {files.length > 1 && (
              <div className="flex gap-1">
                {files.map((file, idx) => (
                  <button
                    key={file.fileName}
                    type="button"
                    onClick={() => setFileIndex(idx)}
                    className={cn(
                      "rounded-lg px-2.5 py-1 font-mono text-xs",
                      idx === fileIndex
                        ? "bg-muted font-medium text-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {file.fileName}
                  </button>
                ))}
              </div>
            )}
          </div>
          <p className="mt-1.5 text-[13.5px] text-muted-foreground">
            {t(
              `独立单文件组件，无隐藏站点依赖。建议保存至 src/components/cuekit/${activeFileName}`,
              `Standalone component with zero host coupling. Save to src/components/cuekit/${activeFileName}.`,
            )}
          </p>
          {codeLoading || !activeFile ? (
            <div className="mt-3 h-48 animate-pulse rounded-xl border border-border/80 bg-muted/40" />
          ) : (
            <CodeBlock
              code={activeFile.content}
              highlightedHtml={activeFile.highlightedHtml}
              label={activeFile.fileName}
              className="mt-3"
            />
          )}
        </section>

        {/* Usage Section */}
        <section id="usage" className="mt-10 scroll-mt-24">
          <h2 className="text-lg font-semibold tracking-tight">{t("使用示例", "Usage")}</h2>
          <CodeBlock
            code={meta.usage}
            highlightedHtml={codeData?.usageHighlightedHtml}
            label="example.tsx"
            className="mt-3"
          />
        </section>

        {/* AI Recreation Prompt */}
        <section id="prompt" className="mt-10 scroll-mt-24">
          <h2 className="text-lg font-semibold tracking-tight">
            {t("AI 复现与接入提示词", "AI Prompt")}
          </h2>
          <p className="mt-1.5 text-[13.5px] text-muted-foreground">
            {t(
              "如果你想让 AI 按你的业务定制变体，直接复制下面这段规范说明发给它即可。",
              "Paste this specification into your coding agent when adapting this component to your own design system.",
            )}
          </p>
          <CodeBlock code={meta.recreationPrompt} label="prompt.md" className="mt-3" />
        </section>

        {/* API Reference */}
        <section id="api" className="mt-10 scroll-mt-24">
          <h2 className="text-lg font-semibold tracking-tight">
            {t("API 参考", "API Reference")}
          </h2>
          <div className="mt-3 overflow-x-auto rounded-xl border border-border/80">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border/80 bg-muted/40 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Prop</th>
                  <th className="px-4 py-2.5 font-medium">{t("类型", "Type")}</th>
                  <th className="px-4 py-2.5 font-medium">{t("默认值", "Default")}</th>
                  <th className="px-4 py-2.5 font-medium">{t("说明", "Description")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {meta.props.map((prop) => (
                  <tr key={prop.name}>
                    <td className="px-4 py-3 font-mono text-xs font-medium text-foreground">
                      {prop.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {prop.type}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                      {prop.defaultValue ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-xs leading-relaxed text-muted-foreground">
                      {prop.description[locale]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-border/80 bg-muted/35 p-3.5 text-xs leading-relaxed text-muted-foreground">
            <Info className="mt-0.5 size-4 shrink-0 text-foreground/70" />
            <div>
              <span className="font-medium text-foreground">{t("接入注意事项：", "Caveat: ")}</span>
              {meta.discovery.caveat}
            </div>
          </div>
        </section>

        {/* Prev / Next Footer */}
        <nav className="mt-14 grid grid-cols-2 gap-3 border-t border-border/70 pt-6">
          {prevEntry ? (
            <button
              type="button"
              onClick={() => navigate(`/components/${prevEntry.meta.slug}`)}
              className="flex cursor-pointer flex-col items-start rounded-xl border border-border/80 p-3.5 text-left transition-colors hover:bg-muted/50"
            >
              <span className="text-[11px] text-muted-foreground">{t("上一个", "Previous")}</span>
              <span className="mt-1 text-sm font-medium text-foreground">
                {prevEntry.meta.name[locale]}
              </span>
            </button>
          ) : (
            <div />
          )}
          {nextEntry ? (
            <button
              type="button"
              onClick={() => navigate(`/components/${nextEntry.meta.slug}`)}
              className="flex cursor-pointer flex-col items-end rounded-xl border border-border/80 p-3.5 text-right transition-colors hover:bg-muted/50"
            >
              <span className="text-[11px] text-muted-foreground">{t("下一个", "Next")}</span>
              <span className="mt-1 text-sm font-medium text-foreground">
                {nextEntry.meta.name[locale]}
              </span>
            </button>
          ) : (
            <div />
          )}
        </nav>
      </article>

      {/* Right sticky TOC (LeiBox 3-column doc layout) */}
      <aside className="sticky top-[88px] hidden w-[172px] shrink-0 xl:block">
        <div className="text-xs font-medium text-foreground">{t("本页目录", "On This Page")}</div>
        <ul className="mt-3 space-y-2 border-l border-border/70 pl-3 text-[13px] text-muted-foreground">
          {toc.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth" });
                }}
                className="transition-colors hover:text-foreground"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
