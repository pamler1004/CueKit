import { DiffViewerCard, type DiffLine } from "./index";

const SAMPLE_LINES: DiffLine[] = [
  { type: "context", oldLine: 18, newLine: 18, content: "export const SPRING_SNAPPY = {" },
  { type: "remove", oldLine: 19, content: "  stiffness: 320, damping: 24," },
  { type: "add", newLine: 19, content: "  stiffness: 460, damping: 34," },
  { type: "add", newLine: 20, content: "  mass: 0.85," },
  { type: "context", oldLine: 20, newLine: 21, content: "};" },
];

export default function DiffViewerCardDemo({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <DiffViewerCard
        filePath="src/lib/motion-config.ts"
        lines={SAMPLE_LINES.slice(0, 4)}
        hideFooter
      />
    );
  }

  return (
    <div className="flex w-full flex-col items-center px-4">
      <DiffViewerCard
        filePath="src/lib/motion-config.ts"
        lines={SAMPLE_LINES}
      />
    </div>
  );
}
