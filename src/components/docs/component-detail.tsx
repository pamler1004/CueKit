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
import { catalogDetailHref, catalogHref, readCatalogState } from "@/lib/catalog-location";
import { SiteLink } from "@/components/shell/site-link";
import { cn } from "@/lib/utils";

type PackageManager = "shadcn" | "npm" | "pnpm" | "yarn" | "bun";

export function ComponentDetail({ slug }: { slug: string }) {
  const { t, locale, theme, routeSearch } = useApp();
  const catalogState = readCatalogState(routeSearch);
  const backHref = catalogHref(catalogState);
  const entry = COMPONENT_BY_SLUG.get(slug);
  const { data: codeData, error: codeError, retry } = useComponentCode(slug);
  const docs = codeData?.docs;
  const [demoSeed, setDemoSeed] = React.useState(0);
  const [stageInverted, setStageInverted] = React.useState(false);
  const [pm, setPm] = React.useState<PackageManager>("shadcn");
  const [fileIndex, setFileIndex] = React.useState(0);
  const [activeSection, setActiveSection] = React.useState("preview");

  React.useEffect(() => {
    if (!entry) return;
    const ids = docs
      ? ["preview", "install", "code", "usage", "prompt", "api"]
      : ["preview", "install", "code"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (!elements.length || typeof IntersectionObserver === "undefined") return;

    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const item of entries) {
          if (item.isIntersecting) visible.add(item.target.id);
          else visible.delete(item.target.id);
        }
        const first = ids.find((id) => visible.has(id));
        if (first) setActiveSection(first);
      },
      { rootMargin: "-88px 0px -65% 0px", threshold: 0 },
    );
    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [entry, docs]);

  if (!entry) {
    return (
      <div className="mx-auto max-w-2xl py-20 text-center">
        <h1 className="text-xl font-semibold">{t("未找到该组件", "Component not found")}</h1>
        <SiteLink
          href={backHref}
          className="mt-4 inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ChevronLeft className="size-4" />
          {t("返回组件库", "Back to Components")}
        </SiteLink>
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
    ...(docs ? [
      { id: "usage", label: t("使用示例", "Usage") },
      { id: "prompt", label: t("复现提示词", "AI Prompt") },
      { id: "api", label: t("API 参考", "API Reference") },
    ] : []),
  ];

  return (
    <div className="flex w-full items-start justify-center gap-7 xl:gap-10">
      <article className="min-w-0 flex-1 max-w-3xl pb-24">
        <SiteLink
          href={backHref}
          className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-full pr-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ChevronLeft className="size-3.5" />
          <span>{t("返回组件库", "Back to Components")}</span>
        </SiteLink>

        {/* Header: Title + Copy for AI + Prev/Next arrows (LeiBox layout) */}
        <header className="mt-4 flex flex-col items-start justify-between gap-3 sm:flex-row sm:gap-4">
          <div className="min-w-0 sm:flex-1">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              {meta.name[locale]}
            </h1>
            <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
              {meta.description[locale]}
            </p>

          </div>

          <div className="flex items-center gap-2">
            <CopyForAiMenu entry={entry} />
            <div className="hidden items-center gap-1 sm:flex">
              {prevEntry ? (
                <SiteLink
                  href={catalogDetailHref(prevEntry.meta.slug, catalogState)}
                  aria-label={t(`上一个组件：${prevEntry.meta.name.zh}`, `Previous component: ${prevEntry.meta.name.en}`)}
                  title={prevEntry.meta.name[locale]}
                  className="inline-flex size-8 items-center justify-center rounded-full bg-muted/55 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <ArrowLeft aria-hidden="true" className="size-3.5" />
                </SiteLink>
              ) : (
                <span
                  aria-disabled="true"
                  className="inline-flex size-8 items-center justify-center rounded-full bg-muted/55 text-muted-foreground opacity-35"
                >
                  <ArrowLeft aria-hidden="true" className="size-3.5" />
                </span>
              )}
              {nextEntry ? (
                <SiteLink
                  href={catalogDetailHref(nextEntry.meta.slug, catalogState)}
                  aria-label={t(`下一个组件：${nextEntry.meta.name.zh}`, `Next component: ${nextEntry.meta.name.en}`)}
                  title={nextEntry.meta.name[locale]}
                  className="inline-flex size-8 items-center justify-center rounded-full bg-muted/55 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </SiteLink>
              ) : (
                <span
                  aria-disabled="true"
                  className="inline-flex size-8 items-center justify-center rounded-full bg-muted/55 text-muted-foreground opacity-35"
                >
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </span>
              )}
            </div>
          </div>
        </header>

        {/* Interactive Stage */}
        <section id="preview" className="mt-7 scroll-mt-24">
          <div
            data-stage-light={stageInverted && theme === "dark" ? "" : undefined}
            className={cn(
              "cuekit-exhibit-frame relative flex flex-col gap-1 rounded-[27px] p-2 text-foreground",
              stageInverted && theme === "light" && "dark",
            )}
          >
            <header className="flex items-center justify-between gap-2 px-2 pb-1 sm:px-3">
              <h2 className="py-1.5 text-[13px] font-medium">{t("交互预览", "Interactive preview")}</h2>
              <span className="cuekit-telemetry text-[11px] text-muted-foreground">
                {stageInverted
                  ? theme === "dark" ? t("日光", "Light") : t("暗房", "Dark")
                  : t("跟随站点主题", "Follows site theme")}
              </span>
            </header>
            <div
              style={{ minHeight: meta.stageHeight ?? 340 }}
              className="cuekit-exhibit-stage cuekit-stage-grid flex w-full flex-1 items-center justify-center overflow-x-clip rounded-2xl p-2.5 sm:p-8"
            >
              <React.Fragment key={demoSeed}>
                <LazyDemoStage entry={entry} locale={locale} eager />
              </React.Fragment>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 px-2 pt-1 sm:px-3">
              <span className="cuekit-telemetry text-[11px] text-muted-foreground">
                React 19 · Tailwind v4 · MIT
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setDemoSeed((s) => s + 1)}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring motion-safe:active:scale-[0.96] motion-reduce:transition-none"
                >
                  <RotateCcw className="size-3" />
                  <span className="cuekit-optical-label">{t("重置演示", "Reset")}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStageInverted((v) => !v)}
                  aria-pressed={stageInverted}
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring motion-safe:active:scale-[0.96] motion-reduce:transition-none"
                >
                  {stageInverted ? (
                    theme === "dark" ? <Moon className="size-3" /> : <Sun className="size-3" />
                  ) : theme === "dark" ? (
                    <Sun className="size-3" />
                  ) : (
                    <Moon className="size-3" />
                  )}
                  <span className="cuekit-optical-label">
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
          <div role="group" aria-label={t("安装工具", "Installation tool")} className="cuekit-exhibit-slot mt-3 flex w-fit flex-wrap gap-1 rounded-xl p-1">
            {(["shadcn", "npm", "pnpm", "yarn", "bun"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setPm(item)}
                aria-pressed={pm === item}
                className={cn(
                  "h-8 cursor-pointer rounded-lg px-3.5 font-mono text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-ring motion-safe:active:scale-[0.96] motion-reduce:transition-none",
                  pm === item
                    ? "cuekit-exhibit-control font-medium text-foreground"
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold tracking-tight">{t("源码", "Code")}</h2>
            {files.length > 1 && (
              <div role="group" aria-label={t("源码文件", "Source files")} className="cuekit-exhibit-slot flex flex-wrap gap-1 rounded-xl p-1">
                {files.map((file, idx) => (
                  <button
                    key={file.fileName}
                    type="button"
                    onClick={() => setFileIndex(idx)}
                    aria-pressed={idx === fileIndex}
                    className={cn(
                      "h-8 rounded-lg px-3.5 font-mono text-[13px] focus-visible:outline-2 focus-visible:outline-ring",
                      idx === fileIndex
                        ? "cuekit-exhibit-control font-medium text-foreground"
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
          {codeError ? (
            <div className="mt-3 rounded-2xl bg-muted/45 p-4 text-sm text-muted-foreground">
              <p role="status">{t("源码与用法加载失败。", "Source and usage could not be loaded.")}</p>
              <button type="button" onClick={retry} className="mt-2 min-h-8 rounded-full bg-background px-3.5 text-xs text-foreground">
                {t("重试", "Retry")}
              </button>
            </div>
          ) : !activeFile ? (
            <div role="status" className="mt-3 rounded-2xl bg-muted/45 p-4 text-sm text-muted-foreground">
              {t("正在加载源码…", "Loading source…")}
            </div>
          ) : (
            <CodeBlock
              code={activeFile.content}
              highlightedHtml={activeFile.highlightedHtml}
              label={activeFile.fileName}
              className="mt-3"
            />
          )}
        </section>

        {docs && <>
          {/* Usage Section */}
          <section id="usage" className="mt-10 scroll-mt-24">
            <h2 className="text-lg font-semibold tracking-tight">{t("使用示例", "Usage")}</h2>
            <CodeBlock
              code={docs.usage}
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
            <CodeBlock code={docs.recreationPrompt} label="prompt.md" className="mt-3" />
          </section>

          {/* API Reference */}
          <section id="api" className="mt-10 scroll-mt-24">
            <h2 className="text-lg font-semibold tracking-tight">
              {t("API 参考", "API Reference")}
            </h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border/50 text-xs text-muted-foreground">
                  <tr>
                    <th className="py-2.5 pr-4 font-medium">Prop</th>
                    <th className="px-4 py-2.5 font-medium">{t("类型", "Type")}</th>
                    <th className="px-4 py-2.5 font-medium">{t("默认值", "Default")}</th>
                    <th className="py-2.5 pl-4 font-medium">{t("说明", "Description")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/35">
                  {docs.props.map((prop) => (
                    <tr key={prop.name}>
                      <td className="py-3 pr-4 font-mono text-xs font-medium text-foreground">
                        {prop.name}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                        {prop.type}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                        {prop.defaultValue ?? "—"}
                      </td>
                      <td className="py-3 pl-4 text-xs leading-relaxed text-muted-foreground">
                        {prop.description[locale]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex items-start gap-2.5 rounded-2xl bg-muted/45 p-4 text-xs leading-relaxed text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-foreground/70" />
              <div>
                <span className="font-medium text-foreground">{t("接入注意事项：", "Caveat: ")}</span>
                {docs.caveat}
              </div>
            </div>
          </section>

        </>}

        {/* Prev / Next Footer */}
        <nav aria-label={t("组件翻页", "Component pagination")} className="mt-14 grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
          {prevEntry ? (
            <SiteLink
              href={catalogDetailHref(prevEntry.meta.slug, catalogState)}
              className="flex min-w-0 flex-col items-start cuekit-exhibit-frame rounded-2xl p-4 text-left transition-colors hover:border-foreground/25 focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none"
            >
              <span className="text-[11px] text-muted-foreground">{t("上一个", "Previous")}</span>
              <span className="mt-1 w-full truncate text-sm font-medium text-foreground">
                {prevEntry.meta.name[locale]}
              </span>
            </SiteLink>
          ) : (
            <div className="hidden sm:block" />
          )}
          {nextEntry ? (
            <SiteLink
              href={catalogDetailHref(nextEntry.meta.slug, catalogState)}
              className="flex min-w-0 flex-col items-end cuekit-exhibit-frame rounded-2xl p-4 text-right transition-colors hover:border-foreground/25 focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none"
            >
              <span className="text-[11px] text-muted-foreground">{t("下一个", "Next")}</span>
              <span className="mt-1 w-full truncate text-sm font-medium text-foreground">
                {nextEntry.meta.name[locale]}
              </span>
            </SiteLink>
          ) : (
            <div className="hidden sm:block" />
          )}
        </nav>
      </article>

      {/* Right sticky TOC */}
      <aside aria-label={t("本页目录", "On This Page")} className="sticky top-[88px] hidden w-[172px] shrink-0 xl:block">
        <div className="text-xs font-medium text-foreground">{t("本页目录", "On This Page")}</div>
        <ul className="mt-3 space-y-1 border-l border-border/60 text-[13px]">
          {toc.map((item) => {
            const isCurrent = activeSection === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={isCurrent ? "location" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    setActiveSection(item.id);
                    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                    document.getElementById(item.id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
                  }}
                  className={cn(
                    "-ml-px block border-l-2 py-1 pl-3 transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                    isCurrent
                      ? "border-foreground font-medium text-foreground"
                      : "border-transparent text-muted-foreground hover:border-border hover:text-foreground",
                  )}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </aside>
    </div>
  );
}
