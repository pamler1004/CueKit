import * as React from "react";
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  Moon,
  RotateCcw,
  Sun,
} from "lucide-react";
import type { RegisteredComponent } from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { fetchComponentCode, type ComponentCodePayload } from "@/hooks/use-component-code";
import { LazyDemoStage } from "@/components/docs/lazy-demo-stage";
import { SiteLink } from "@/components/shell/site-link";
import { cn } from "@/lib/utils";

interface FeedStageCardProps {
  entry: RegisteredComponent;
  href: string;
}

export function FeedStageCard({ entry, href }: FeedStageCardProps) {
  const { t, locale, theme } = useApp();
  const { meta } = entry;

  const [tab, setTab] = React.useState<"preview" | "code">("preview");
  const [seed, setSeed] = React.useState(0);
  const [stageInverted, setStageInverted] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [codePayload, setCodePayload] = React.useState<ComponentCodePayload | null>(null);
  const [codeLoading, setCodeLoading] = React.useState(false);
  const [codeFailed, setCodeFailed] = React.useState(false);
  const [actionError, setActionError] = React.useState<"copy" | "download" | null>(null);

  React.useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1400);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const loadCode = React.useCallback(async () => {
    if (codePayload) return codePayload;
    setCodeLoading(true);
    setCodeFailed(false);
    try {
      const payload = await fetchComponentCode(meta.slug);
      setCodePayload(payload);
      return payload;
    } catch (error) {
      setCodeFailed(true);
      throw error;
    } finally {
      setCodeLoading(false);
    }
  }, [codePayload, meta.slug]);

  const handleTabChange = (next: "preview" | "code") => {
    setTab(next);
    if (next === "code" && !codePayload) {
      void loadCode().catch(() => undefined);
    }
  };

  const handleCopy = async () => {
    setActionError(null);
    try {
      const payload = await loadCode();
      const bundle = payload.files.map((f) => f.content).join("\n\n");
      await navigator.clipboard.writeText(bundle);
      setCopied(true);
    } catch {
      setActionError("copy");
    }
  };

  const handleDownloadZip = async () => {
    setActionError(null);
    try {
      const [payload, { strToU8, zipSync }] = await Promise.all([loadCode(), import("fflate")]);
      const zipInput: Record<string, Uint8Array> = {};
      for (const file of payload.files) {
        zipInput[file.fileName] = strToU8(file.content);
      }
      zipInput["README.md"] = strToU8(
        `# ${meta.name.en}\n\nDependencies: ${meta.dependencies.join(", ") || "none"}\n\n## Usage\n\n\`\`\`tsx\n${payload.docs.usage}\n\`\`\`\n`,
      );
      const archive = zipSync(zipInput, { level: 6 });
      const bytes = new Uint8Array(archive.byteLength);
      bytes.set(archive);
      const blob = new Blob([bytes.buffer], { type: "application/zip" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `cuekit-${meta.slug}.zip`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setActionError("download");
    }
  };

  const activeFile = codePayload?.files[0];

  return (
    <article className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-0.5">
        <h3 className="text-[16px] font-medium tracking-tight">{meta.name[locale]}</h3>
        <SiteLink
          href={href}
          className="inline-flex min-h-8 items-center gap-1 rounded-full px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <span className="cuekit-optical-label">{t("文档与 API", "Docs & API")}</span>
          <ArrowUpRight aria-hidden="true" className="size-3.5" />
        </SiteLink>
      </div>

      {/* Interactive Unified Stage */}
      <div
        data-component-demo-panel
        data-stage-light={tab === "preview" && stageInverted && theme === "dark" ? "" : undefined}
        className={cn(
          "cuekit-exhibit-frame relative flex flex-col gap-1 rounded-[27px] p-2 text-foreground",
          tab === "preview" && stageInverted && theme === "light" && "dark",
        )}
      >
        {/* Stage controls */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-1 px-1 pb-1 sm:gap-2 sm:px-2">
          <div className="cuekit-exhibit-slot inline-flex rounded-full p-0.5">
            <button
              type="button"
              onClick={() => handleTabChange("preview")}
              aria-pressed={tab === "preview"}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-2 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none sm:gap-1.5 sm:px-3.5",
                tab === "preview"
                  ? "cuekit-exhibit-control font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Eye className="size-3.5" />
              <span className="cuekit-optical-label">{t("预览", "Preview")}</span>
            </button>
            <button
              type="button"
              onClick={() => handleTabChange("code")}
              aria-pressed={tab === "code"}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1 rounded-full px-2 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none sm:gap-1.5 sm:px-3.5",
                tab === "code"
                  ? "cuekit-exhibit-control font-medium text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Code2 className="size-3.5" />
              <span className="cuekit-optical-label">{t("源码", "Code")}</span>
            </button>
          </div>

          <div className="flex items-center gap-1">
            {tab === "preview" && (
              <>
                <button
                  type="button"
                  onClick={() => setSeed((s) => s + 1)}
                  title={t("重置演示", "Reset demo")}
                  aria-label={t("重置演示", "Reset demo")}
                  className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,transform] duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring motion-safe:active:scale-[0.96] motion-reduce:transition-none"
                >
                  <RotateCcw className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setStageInverted((v) => !v)}
                  aria-pressed={stageInverted}
                  title={t("反转舞台明暗", "Invert stage theme")}
                  aria-label={t("反转舞台明暗", "Invert stage theme")}
                  className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,transform] duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring motion-safe:active:scale-[0.96] motion-reduce:transition-none"
                >
                  {stageInverted ? (
                    theme === "dark" ? (
                      <Moon className="size-3.5" />
                    ) : (
                      <Sun className="size-3.5" />
                    )
                  ) : theme === "dark" ? (
                    <Sun className="size-3.5" />
                  ) : (
                    <Moon className="size-3.5" />
                  )}
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => void handleCopy()}
              title={t("复制组件源码", "Copy component source")}
              aria-label={t("复制组件源码", "Copy component source")}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,transform] duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring motion-safe:active:scale-[0.96] motion-reduce:transition-none"
            >
              {copied ? (
                <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Copy className="size-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => void handleDownloadZip()}
              title={t("下载 ZIP 代码包", "Download ZIP")}
              aria-label={t("下载 ZIP 代码包", "Download ZIP")}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,transform] duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring motion-safe:active:scale-[0.96] motion-reduce:transition-none"
            >
              <Download className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Stage Content */}
        {tab === "preview" ? (
          <div
            style={{ minHeight: Math.max(320, meta.stageHeight ?? 340) }}
            className="cuekit-exhibit-stage cuekit-stage-grid flex w-full items-center justify-center overflow-x-clip rounded-2xl p-2.5 sm:p-8"
          >
            <React.Fragment key={seed}>
              <LazyDemoStage entry={entry} locale={locale} eager={false} />
            </React.Fragment>
          </div>
        ) : (
          <div>
            <div className="cuekit-exhibit-slot overflow-hidden rounded-2xl">
              <div className="flex items-center justify-between border-b border-border/65 px-3.5 py-2 font-mono text-[11px] text-muted-foreground">
                <span>{activeFile?.fileName ?? entry.fileNames[0] ?? `${meta.slug}.tsx`}</span>
              </div>
              {codeFailed ? (
                <div className="px-4 py-6 text-sm text-muted-foreground">
                  <p role="status">{t("源码加载失败。", "Source could not be loaded.")}</p>
                  <button
                    type="button"
                    onClick={() => void loadCode().catch(() => undefined)}
                    className="mt-2 min-h-8 rounded-full bg-muted px-3.5 text-xs text-foreground"
                  >
                    {t("重试", "Retry")}
                  </button>
                </div>
              ) : codeLoading || !activeFile ? (
                <div role="status" className="grid h-48 place-items-center text-sm text-muted-foreground">
                  {t("正在加载源码…", "Loading source…")}
                </div>
              ) : activeFile.highlightedHtml ? (
                <div
                  className="cuekit-shiki max-h-[380px] overflow-auto p-4"
                  dangerouslySetInnerHTML={{ __html: activeFile.highlightedHtml }}
                />
              ) : (
                <pre className="max-h-[380px] overflow-auto p-4 font-mono text-[12.5px] leading-6 text-foreground/85">
                  <code>{activeFile.content}</code>
                </pre>
              )}
            </div>
          </div>
        )}
      </div>

      {actionError && (
        <p role="status" className="px-0.5 text-xs text-muted-foreground">
          {actionError === "copy" ? t("复制失败，请重试。", "Could not copy. Try again.") : t("下载失败，请重试。", "Could not download. Try again.")}
        </p>
      )}
      <span role="status" className="sr-only">
        {copied ? t("已复制组件源码", "Component source copied") : ""}
      </span>
      <p className="px-0.5 text-[13.5px] leading-relaxed text-muted-foreground">
        {meta.description[locale]}
      </p>
    </article>
  );
}
