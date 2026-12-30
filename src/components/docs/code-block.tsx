import * as React from "react";
import { Check, Copy } from "lucide-react";
import { useApp } from "@/context/app-context";
import { cn } from "@/lib/utils";

interface CodeBlockProps {
  code: string;
  highlightedHtml?: string;
  label?: string;
  className?: string;
  maxHeightClass?: string;
  extraAction?: React.ReactNode;
}

export function CodeBlock({
  code,
  highlightedHtml,
  label,
  className,
  maxHeightClass = "max-h-[460px]",
  extraAction,
}: CodeBlockProps) {
  const { t } = useApp();
  const [status, setStatus] = React.useState<"idle" | "copied" | "error">("idle");

  React.useEffect(() => {
    if (status === "idle") return;
    const timer = window.setTimeout(() => setStatus("idle"), 1600);
    return () => window.clearTimeout(timer);
  }, [status]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div
      className={cn(
        "cuekit-exhibit-slot overflow-hidden rounded-2xl",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/70 px-4 py-1.5">
        <span className="font-mono text-xs text-muted-foreground">{label ?? "tsx"}</span>
        <div className="flex items-center gap-1.5">
          {extraAction}
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[12px] px-3.5 text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring motion-safe:active:scale-[0.96] motion-reduce:transition-none"
          >
            {status === "copied" ? (
              <>
                <Check aria-hidden="true" className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="cuekit-optical-label">{t("已复制", "Copied")}</span>
              </>
            ) : status === "error" ? (
              <>
                <Copy aria-hidden="true" className="size-3.5" />
                <span className="cuekit-optical-label">{t("复制失败", "Copy failed")}</span>
              </>
            ) : (
              <>
                <Copy aria-hidden="true" className="size-3.5" />
                <span className="cuekit-optical-label">{t("复制", "Copy")}</span>
              </>
            )}
          </button>
          <span role="status" className="sr-only">
            {status === "copied"
              ? t("已复制到剪贴板", "Copied to clipboard")
              : status === "error"
                ? t("复制失败，请手动选中复制", "Copy failed. Select and copy manually.")
                : ""}
          </span>
        </div>
      </div>

      {highlightedHtml ? (
        <div
          className={cn("cuekit-shiki overflow-auto p-4", maxHeightClass)}
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
      ) : (
        <pre
          className={cn(
            "overflow-auto p-4 font-mono text-[12.5px] leading-6 text-foreground/85",
            maxHeightClass,
          )}
        >
          <code>{code}</code>
        </pre>
      )}
    </div>
  );
}
