import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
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
  const [failed, setFailed] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const closeTimerRef = React.useRef<number | null>(null);
  const reduced = Boolean(useReducedMotion());

  React.useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  React.useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []);
    if (!items.length) return;
    const current = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      items[(current + 1) % items.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      items[(current - 1 + items.length) % items.length]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1]?.focus();
    }
  };

  const copySource = async () => {
    try {
      const payload = await fetchComponentCode(entry.meta.slug);
      const bundle = payload.files
        .map((file) => `// ${file.fileName}\n${file.content}`)
        .join("\n\n");
      await copyText("source", bundle);
    } catch {
      setFailed(true);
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
        meta.description[locale],
        "",
        "## Dependencies",
        meta.dependencies.length ? `npm install ${meta.dependencies.join(" ")}` : "None",
        "",
        "## Usage",
        "```tsx",
        payload.docs.usage,
        "```",
        "",
        "## Source Code",
        "```tsx",
        bundle,
        "```",
        "",
        "## Recreation Prompt",
        payload.docs.recreationPrompt,
      ].join("\n");
      await copyText("markdown", md);
    } catch {
      setFailed(true);
    }
  };

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = window.setTimeout(() => {
        closeTimerRef.current = null;
        setCopiedId(null);
        setOpen(false);
      }, 850);
    } catch {
      setFailed(true);
    }
  };

  const downloadZip = async () => {
    try {
      const [payload, { strToU8, zipSync }] = await Promise.all([fetchComponentCode(entry.meta.slug), import("fflate")]);
      const zipInput: Record<string, Uint8Array> = {};
      for (const file of payload.files) {
        zipInput[file.fileName] = strToU8(file.content);
      }
      zipInput["README.md"] = strToU8(
        `# ${entry.meta.name.en}\n\nDependencies: ${entry.meta.dependencies.join(", ") || "none"}\n\n## Usage\n\n\`\`\`tsx\n${payload.docs.usage}\n\`\`\`\n`,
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
      setFailed(true);
    }
  };

  // Open on the click gesture, then fill the destination once the prompt is ready.
  const openInAgent = async (target: string) => {
    const tab = window.open("about:blank", "_blank");
    if (!tab) { setFailed(true); return; }
    tab.opener = null;
    try {
      const { docs } = await fetchComponentCode(entry.meta.slug);
      const prompt = `Help me integrate "${entry.meta.name[locale]}" (${entry.meta.slug}) into my React + Tailwind project.\n\n${docs.recreationPrompt}`;
      tab.location.replace(target + encodeURIComponent(prompt));
      setOpen(false);
    } catch {
      tab.close();
      setFailed(true);
    }
  };

  const copyPrompt = async () => {
    try {
      const { docs } = await fetchComponentCode(entry.meta.slug);
      await copyText("prompt", docs.recreationPrompt);
    } catch {
      setFailed(true);
    }
  };

  const actions = [
    {
      id: "prompt",
      label: t("复制复现提示词", "Copy prompt"),
      icon: Sparkles,
      onClick: () => void copyPrompt(),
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
      onClick: () => void openInAgent("https://claude.ai/new?q="),
    },
    {
      id: "chatgpt",
      label: t("在 ChatGPT 中打开", "Open in ChatGPT"),
      icon: ExternalLink,
      onClick: () => void openInAgent("https://chatgpt.com/?q="),
    },
  ];

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => { setFailed(false); setOpen((prev) => !prev); }}
        className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-muted/65 px-3 text-[13px] font-medium text-foreground/85 transition-[color,background-color,transform] duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring active:scale-95 motion-reduce:transition-none"
      >
        <Sparkles className="size-3.5" />
        <span className="cuekit-optical-label">{t("复制给 AI", "Copy for AI")}</span>
        <ChevronDown
          className={cn("size-3.5 transition-transform duration-150", open && "rotate-180")}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={menuRef}
            role="menu"
            onKeyDown={handleMenuKeyDown}
            initial={reduced ? false : MENU_POPUP_MOTION.closed}
            animate={{
              ...MENU_POPUP_MOTION.open,
              transition: reduced ? { duration: 0 } : MENU_POPUP_MOTION.enter,
            }}
            exit={{
              ...MENU_POPUP_MOTION.closed,
              transition: reduced ? { duration: 0 } : MENU_POPUP_MOTION.exit,
            }}
            className="absolute left-0 top-full z-40 mt-2 w-56 max-w-[calc(100vw-2rem)] origin-top-left rounded-xl bg-popover p-1 shadow-[0_12px_36px_rgba(0,0,0,0.12)] ring-1 ring-foreground/[0.08] sm:left-auto sm:right-0 sm:origin-top-right dark:shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
          >
            {actions.map((item) => {
              const isCopied = copiedId === item.id;
              const Icon = isCopied ? Check : item.icon;
              return (
                <button
                  key={item.id}
                  role="menuitem"
                  type="button"
                  onClick={() => { setFailed(false); item.onClick(); }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:bg-muted focus-visible:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <Icon className={cn("size-4 shrink-0", isCopied && "text-emerald-500")} />
                  <span>{isCopied ? t("已复制", "Copied") : item.label}</span>
                </button>
              );
            })}
            {failed && <p role="status" className="px-3 py-2 text-xs text-muted-foreground">{t("操作失败，请重试。", "Action failed. Try again.")}</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
