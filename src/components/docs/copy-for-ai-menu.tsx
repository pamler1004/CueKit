import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { strToU8, zipSync } from "fflate";
import {
  Check,
  ChevronDown,
  Download,
  ExternalLink,
  FileText,
  Sparkles,
  SquareCode,
} from "lucide-react";
import type { RegisteredComponent } from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { fetchComponentCode } from "@/hooks/use-component-code";
import { MENU_POPUP_MOTION } from "@/lib/motion-config";
import { cn } from "@/lib/utils";

export function CopyForAiMenu({ entry }: { entry: RegisteredComponent }) {
  const { t, locale } = useApp();
  const [open, setOpen] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const reduced = Boolean(useReducedMotion());

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const copySource = async () => {
    try {
      const payload = await fetchComponentCode(entry.meta.slug);
      const bundle = payload.files
        .map((file) => `// ${file.fileName}\n${file.content}`)
        .join("\n\n");
      await copyText("source", bundle);
    } catch {
      // Ignore fetch errors
    }
  };

  const copyMarkdown = async () => {
    try {
      const payload = await fetchComponentCode(entry.meta.slug);
      const bundle = payload.files
        .map((file) => `// ${file.fileName}\n${file.content}`)
        .join("\n\n");
      const { meta } = entry;
      const md = [
        `# ${meta.name.en} / ${meta.name.zh}`,
        "",
        meta.description.zh,
        "",
        "## Dependencies",
        meta.dependencies.length ? `npm install ${meta.dependencies.join(" ")}` : "None",
        "",
        "## Usage",
        "```tsx",
        meta.usage,
        "```",
        "",
        "## Source Code",
        "```tsx",
        bundle,
        "```",
        "",
        "## Recreation Prompt",
        meta.recreationPrompt,
      ].join("\n");
      await copyText("markdown", md);
    } catch {
      // Ignore fetch errors
    }
  };

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId(null);
        setOpen(false);
      }, 850);
    } catch {
      // Ignore restricted clipboard environments
    }
  };

  const downloadZip = async () => {
    try {
      const payload = await fetchComponentCode(entry.meta.slug);
      const zipInput: Record<string, Uint8Array> = {};
      for (const file of payload.files) {
        zipInput[file.fileName] = strToU8(file.content);
      }
      zipInput["README.md"] = strToU8(
        `# ${entry.meta.name.en}\n\nDependencies: ${entry.meta.dependencies.join(", ") || "none"}\n\n## Usage\n\n\`\`\`tsx\n${entry.meta.usage}\n\`\`\`\n`,
      );
      const archive = zipSync(zipInput, { level: 6 });
      const bytes = new Uint8Array(archive.byteLength);
      bytes.set(archive);
      const blob = new Blob([bytes.buffer], { type: "application/zip" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `cuekit-${entry.meta.slug}.zip`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setOpen(false);
    } catch {
      // Ignore fetch/zip errors
    }
  };

  const aiQuickPrompt = `Help me integrate the CueKit component "${entry.meta.name[locale]}" (${entry.meta.slug}) into my React + Tailwind project.\n\n${entry.meta.recreationPrompt}`;

  const actions = [
    {
      id: "prompt",
      label: t("复制复现提示词", "Copy prompt"),
      icon: Sparkles,
      onClick: () => copyText("prompt", entry.meta.recreationPrompt),
    },
    {
      id: "source",
      label: t("复制完整源码", "Copy full code"),
      icon: SquareCode,
      onClick: () => void copySource(),
    },
    {
      id: "zip",
      label: t("下载 ZIP 代码包", "Download ZIP"),
      icon: Download,
      onClick: () => void downloadZip(),
    },
    {
      id: "markdown",
      label: t("复制整页 Markdown", "Copy page as Markdown"),
      icon: FileText,
      onClick: () => void copyMarkdown(),
    },
    {
      id: "claude",
      label: t("在 Claude 中打开", "Open in Claude"),
      icon: ExternalLink,
      onClick: () => {
        window.open(`https://claude.ai/new?q=${encodeURIComponent(aiQuickPrompt)}`, "_blank", "noopener,noreferrer");
        setOpen(false);
      },
    },
    {
      id: "chatgpt",
      label: t("在 ChatGPT 中打开", "Open in ChatGPT"),
      icon: ExternalLink,
      onClick: () => {
        window.open(`https://chatgpt.com/?q=${encodeURIComponent(aiQuickPrompt)}`, "_blank", "noopener,noreferrer");
        setOpen(false);
      },
    },
  ];

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-muted/65 px-3 text-[13px] font-medium text-foreground/85 transition-[color,background-color,transform] duration-150 hover:bg-muted hover:text-foreground active:scale-95"
      >
        <Sparkles className="size-3.5" />
        <span>{t("复制给 AI", "Copy for AI")}</span>
        <ChevronDown
          className={cn("size-3.5 transition-transform duration-150", open && "rotate-180")}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={reduced ? false : MENU_POPUP_MOTION.closed}
            animate={{
              ...MENU_POPUP_MOTION.open,
              transition: reduced ? { duration: 0 } : MENU_POPUP_MOTION.enter,
            }}
            exit={{
              ...MENU_POPUP_MOTION.closed,
              transition: reduced ? { duration: 0 } : MENU_POPUP_MOTION.exit,
            }}
            className="absolute right-0 top-full z-40 mt-2 w-56 origin-top-right rounded-xl bg-popover p-1 shadow-[0_12px_36px_rgba(0,0,0,0.12)] ring-1 ring-foreground/[0.08] dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
          >
            {actions.map((item) => {
              const isCopied = copiedId === item.id;
              const Icon = isCopied ? Check : item.icon;
              return (
                <button
                  key={item.id}
                  role="menuitem"
                  type="button"
                  onClick={item.onClick}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <Icon className={cn("size-4 shrink-0", isCopied && "text-emerald-500")} />
                  <span>{isCopied ? t("已复制", "Copied") : item.label}</span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
