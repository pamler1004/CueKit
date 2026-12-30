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
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore restricted clipboard environments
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
            onClick={handleCopy}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[12px] px-3.5 text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring motion-safe:active:scale-[0.96] motion-reduce:transition-none"
          >
            {copied ? (
              <>
                <Check className="size-3.5 text-emerald-500" />
                <span className="cuekit-optical-label">{t("已复制", "Copied")}</span>
              </>
            ) : (
              <>
                <Copy className="size-3.5" />
                <span className="cuekit-optical-label">{t("复制", "Copy")}</span>
              </>
            )}
          </button>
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
