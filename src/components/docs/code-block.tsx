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
        "overflow-hidden rounded-xl border border-border/80 bg-card",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/70 bg-muted/35 px-3.5 py-2">
        <span className="font-mono text-xs text-muted-foreground">{label ?? "tsx"}</span>
        <div className="flex items-center gap-1.5">
          {extraAction}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-border/70 bg-background px-2.5 text-xs text-muted-foreground transition-colors hover:text-foreground active:scale-95"
          >
            {copied ? (
              <>
                <Check className="size-3.5 text-emerald-500" />
                <span>{t("已复制", "Copied")}</span>
              </>
            ) : (
              <>
                <Copy className="size-3.5" />
                <span>{t("复制", "Copy")}</span>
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
