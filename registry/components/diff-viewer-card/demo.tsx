import { DiffViewerCard, type DiffLine } from "./index";

// The diff body is source code and the card's own copy is passed per locale below,
// so this demo is fully bilingual with zero hardcoded UI strings.
const LABELS = {
  zh: {
    pending: "待审阅补丁",
    reject: "拒绝",
    accept: "接受改动",
    accepted: "已应用该文件变更",
    rejected: "已忽略该文件变更",
    undo: "撤销",
  },
  en: {
    pending: "Patch awaiting review",
    reject: "Reject",
    accept: "Accept changes",
    accepted: "Changes applied to this file",
    rejected: "Changes discarded for this file",
    undo: "Undo",
  },
} as const;

const SAMPLE_LINES: DiffLine[] = [
  { type: "context", oldLine: 18, newLine: 18, content: "export const SPRING_SNAPPY = {" },
  { type: "remove", oldLine: 19, content: "  stiffness: 320, damping: 24," },
  { type: "add", newLine: 19, content: "  stiffness: 460, damping: 34," },
  { type: "add", newLine: 20, content: "  mass: 0.85," },
  { type: "context", oldLine: 20, newLine: 21, content: "};" },
];

export default function DiffViewerCardDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  if (compact) {
    return (
      <div className="w-full max-w-[400px]">
        <DiffViewerCard
          filePath="src/lib/motion-config.ts"
          lines={SAMPLE_LINES.slice(0, 4)}
          labels={LABELS[locale]}
          hideFooter
        />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center px-4">
      <DiffViewerCard
        filePath="src/lib/motion-config.ts"
        lines={SAMPLE_LINES}
        labels={LABELS[locale]}
      />
    </div>
  );
}
