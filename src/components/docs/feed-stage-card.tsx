import * as React from "react";
import { strToU8, zipSync } from "fflate";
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
import { cn } from "@/lib/utils";

interface FeedStageCardProps {
  entry: RegisteredComponent;
}

export function FeedStageCard({ entry }: FeedStageCardProps) {
  const { t, locale, theme, navigate } = useApp();
  const { meta } = entry;

  const [tab, setTab] = React.useState<"preview" | "code">("preview");
  const [seed, setSeed] = React.useState(0);
  const [stageInverted, setStageInverted] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [codePayload, setCodePayload] = React.useState<ComponentCodePayload | null>(null);
  const [codeLoading, setCodeLoading] = React.useState(false);

  const loadCode = React.useCallback(async () => {
    if (codePayload) return codePayload;
    setCodeLoading(true);
    try {
      const payload = await fetchComponentCode(meta.slug);
      setCodePayload(payload);
      return payload;
    } finally {
      setCodeLoading(false);
    }
  }, [codePayload, meta.slug]);

  const handleTabChange = (next: "preview" | "code") => {
    setTab(next);
    if (next === "code" && !codePayload) {
      void loadCode();
    }
  };

  const handleCopy = async () => {
    try {
      const payload = await loadCode();
      const bundle = payload.files.map((f) => f.content).join("\n\n");
      await navigator.clipboard.writeText(bundle);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1400);
    } catch {
      // Ignore clipboard/fetch errors
    }
  };

  const handleDownloadZip = async () => {
    try {
      const payload = await loadCode();
      const zipInput: Record<string, Uint8Array> = {};
      for (const file of payload.files) {
        zipInput[file.fileName] = strToU8(file.content);
      }
      zipInput["README.md"] = strToU8(
        `# ${meta.name.en}\n\nDependencies: ${meta.dependencies.join(", ") || "none"}\n\n## Usage\n\n\`\`\`tsx\n${meta.usage}\n\`\`\`\n`,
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
      // Ignore zip errors
    }
  };

  const activeFile = codePayload?.files[0];

  return (
    <article className="flex flex-col gap-3">
      {/* Header Row */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 px-0.5">
        <div className="flex flex-wrap items-baseline gap-2.5">
          <button
            type="button"
            onClick={() => navigate(`/components/${meta.slug}`)}
            className="cursor-pointer text-[16px] font-medium tracking-tight text-foreground transition-colors hover:underline"
          >
            {meta.name[locale]}
          </button>
          <span className="font-mono text-[11px] text-muted-foreground/80">{meta.slug}</span>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/components/${meta.slug}`)}
          className="inline-flex cursor-pointer items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <span>{t("文档与 API", "Docs & API")}</span>
          <ArrowUpRight className="size-3.5" />
        </button>
      </div>

      {/* Interactive Unified Stage */}
      <div
        data-component-demo-panel
        className={cn(
          "relative flex flex-col overflow-hidden rounded-2xl bg-stage ring-1 ring-inset ring-foreground/[0.04]",
          tab === "preview" &&
            stageInverted &&
            (theme === "dark"
              ? "bg-neutral-50 text-neutral-950 [--background:oklch(1_0_0)] [--foreground:oklch(0.145_0_0)] [--card:oklch(1_0_0)] [--card-foreground:oklch(0.145_0_0)] [--muted:oklch(0.962_0_0)] [--muted-foreground:oklch(0.52_0_0)] [--border:oklch(0.915_0_0)] [--stage:oklch(0.968_0_0)]"
              : "dark bg-neutral-950 text-neutral-50"),
        )}
      >
        {/* Minimal Borderless Top Control Bar */}
        <div className="relative z-10 flex items-center justify-between gap-2 px-3.5 py-2.5">
          <div className="inline-flex rounded-full bg-background/75 p-0.5 backdrop-blur-xs">
            <button
              type="button"
              onClick={() => handleTabChange("preview")}
              className={cn(
                "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs transition-colors",
                tab === "preview"
                  ? "bg-foreground font-medium text-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Eye className="size-3.5" />
              <span>{t("预览", "Preview")}</span>
            </button>
            <button
              type="button"
              onClick={() => handleTabChange("code")}
              className={cn(
                "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs transition-colors",
                tab === "code"
                  ? "bg-foreground font-medium text-background"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Code2 className="size-3.5" />
              <span>{t("源码", "Code")}</span>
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
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,transform] duration-150 hover:bg-background/80 hover:text-foreground active:scale-95"
                >
                  <RotateCcw className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setStageInverted((v) => !v)}
                  title={t("反转舞台明暗", "Invert stage theme")}
                  aria-label={t("反转舞台明暗", "Invert stage theme")}
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,transform] duration-150 hover:bg-background/80 hover:text-foreground active:scale-95"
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
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,transform] duration-150 hover:bg-background/80 hover:text-foreground active:scale-95"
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
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,transform] duration-150 hover:bg-background/80 hover:text-foreground active:scale-95"
            >
              <Download className="size-3.5" />
            </button>
          </div>
        </div>

        {/* Stage Content */}
        {tab === "preview" ? (
          <div
            style={{ minHeight: Math.max(320, meta.stageHeight ?? 340) }}
            className="cuekit-stage-grid flex w-full items-center justify-center overflow-x-clip px-6 pb-8 pt-4 sm:px-10"
          >
            <React.Fragment key={seed}>
              <LazyDemoStage entry={entry} locale={locale} />
            </React.Fragment>
          </div>
        ) : (
          <div className="px-4 pb-4 pt-1">
            <div className="overflow-hidden rounded-xl bg-background/80">
              <div className="flex items-center justify-between px-3.5 py-2 font-mono text-[11px] text-muted-foreground">
                <span>{activeFile?.fileName ?? entry.fileNames[0] ?? `${meta.slug}.tsx`}</span>
                <span>MIT · Standalone</span>
              </div>
              {codeLoading || !activeFile ? (
                <div className="h-64 animate-pulse bg-muted/40" />
              ) : activeFile.highlightedHtml ? (
                <div
                  className="cuekit-shiki max-h-[380px] overflow-auto px-4 pb-4"
                  dangerouslySetInnerHTML={{ __html: activeFile.highlightedHtml }}
                />
              ) : (
                <pre className="max-h-[380px] overflow-auto px-4 pb-4 font-mono text-[12.5px] leading-6 text-foreground/85">
                  <code>{activeFile.content}</code>
                </pre>
              )}
            </div>
          </div>
        )}
      </div>

      <p className="px-0.5 text-[13.5px] leading-relaxed text-muted-foreground">
        {meta.description[locale]}
      </p>
    </article>
  );
}
