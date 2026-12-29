import type { ComponentMeta } from "../../schema";

export const meta: ComponentMeta = {
  slug: "terminal-runner-card",
  componentName: "TerminalRunnerCard",
  category: "ai-workflow",
  name: {
    zh: "AI 终端执行卡",
    en: "Terminal Runner Card",
  },
  description: {
    zh: "单色终端命令执行卡：命令栏配运行 / 成功 / 失败三态指示，stdout / stderr 日志逐行流式显现且可折叠收起，底部给出退出码与耗时，命令与输出均可一键复制。",
    en: "A clean monochrome command execution card: a command bar with a running / success / failed status indicator, collapsible stdout / stderr logs that stream in line by line, exit code and duration readouts, and one-click copy for the command or the output.",
  },
  dependencies: ["motion", "lucide-react"],
  usage: `import { TerminalRunnerCard } from "@/components/cuekit/terminal-runner-card";

export function Example() {
  return (
    <TerminalRunnerCard
      command="pnpm test"
      status="success"
      exitCode={0}
      durationMs={1240}
      lines={[
        { stream: "stdout", text: " ✓ registry/schema (8 tests) 42ms" },
        { stream: "stderr", text: " ⚠ slow motion/spring › damped release 212ms" },
        { stream: "stdout", text: "      Tests  24 passed (24)" },
      ]}
    />
  );
}`,
  recreationPrompt: `Create a standalone React + Tailwind CSS v4 + Motion component named TerminalRunnerCard.
Requirements:
- Rounded-2xl neutral card (bg-card, border-border). The header is a toggle button (aria-expanded) holding a size-6 status badge, a monospace "$ command" line, and right-aligned exit code / duration in font-mono tabular-nums, plus a chevron that rotates when open.
- Status badge crossfades between states with a short spring: spinning loader while running, inverted foreground check on success, rose X on failure. Running also shows a 2px shimmer line along the top edge.
- The log body expands and collapses by animating height. Lines live in a max-height scroll viewport on a muted background with faint monospace line numbers; stdout is foreground, stderr is rose, system is muted. Each newly appended line fades in and slides up 4px over 220ms.
- Auto-scroll follows new lines only while the reader is already near the bottom; opening the log jumps to the latest line.
- While running with a startedAt timestamp, show a live elapsed readout driven by requestAnimationFrame writing textContent directly (no React re-render per tick).
- Icon buttons copy the command or the full output through the Clipboard API and swap to a checkmark for 1.4s.
- Supports controlled (open + onOpenChange) and uncontrolled (defaultOpen) expansion, a labels prop for localization, aria-labels, and prefers-reduced-motion. Clear every timer on unmount.`,
  props: [
    {
      name: "command",
      type: "string",
      description: { zh: "命令栏中显示的命令", en: "Command shown in the command bar" },
    },
    {
      name: "status",
      type: '"running" | "success" | "error"',
      defaultValue: '"success"',
      description: { zh: "执行状态，驱动指示器与顶部微光", en: "Execution state driving the indicator and top shimmer" },
    },
    {
      name: "lines",
      type: "TerminalLogLine[]",
      defaultValue: "[]",
      description: {
        zh: "已输出的日志行；持续追加即可逐行流式显现",
        en: "Emitted log lines; keep appending to stream them in one by one",
      },
    },
    {
      name: "exitCode",
      type: "number | null",
      description: { zh: "退出码，非 0 时以玫瑰色显示", en: "Exit code; non-zero values are shown in rose" },
    },
    {
      name: "durationMs",
      type: "number",
      description: { zh: "最终耗时（毫秒）", en: "Final duration in milliseconds" },
    },
    {
      name: "startedAt",
      type: "number",
      description: { zh: "开始时间戳；运行中据此显示实时计时", en: "Start timestamp; shows a live elapsed readout while running" },
    },
    {
      name: "open",
      type: "boolean",
      description: { zh: "受控的日志展开状态", en: "Controlled expansion state of the log" },
    },
    {
      name: "defaultOpen",
      type: "boolean",
      defaultValue: "true",
      description: { zh: "非受控模式下的初始展开状态", en: "Initial expansion state in uncontrolled mode" },
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      description: { zh: "点击折叠或展开时的回调", en: "Fired when the log is toggled" },
    },
    {
      name: "labels",
      type: "Partial<TerminalRunnerLabels>",
      description: { zh: "覆盖复制、退出码、等待等界面文案以便本地化", en: "Override copy, exit, and waiting strings for localization" },
    },
  ],
  discovery: {
    category: "workflow",
    useCases: [
      "Agent 对话里展示 AI 发起的 shell 命令及其流式输出",
      "CI / 任务运行面板中的单条命令执行结果卡",
      "编程助手展示测试、构建、安装依赖等步骤的通过或失败",
      "Terminal-style command execution card for AI agents with streaming stdout and stderr",
      "Collapsible process log with exit code, duration, and copy-to-clipboard",
    ],
    searchTerms: [
      "terminal",
      "shell",
      "command",
      "console",
      "stdout",
      "stderr",
      "log",
      "streaming",
      "exit code",
      "duration",
      "runner",
      "cli",
      "build",
      "copy",
      "终端",
      "命令行",
      "命令",
      "控制台",
      "日志",
      "输出",
      "流式",
      "退出码",
      "耗时",
      "执行",
      "复制",
    ],
    visualTags: ["minimal", "card", "monospace", "terminal", "collapsible", "neutral", "dark-light"],
    interactions: ["click", "expand", "collapse", "copy", "scroll", "streaming", "controlled", "uncontrolled", "reduced-motion"],
    caveat: "不执行真实命令，也不解析 ANSI 转义序列：日志为纯文本，由调用方追加到 lines。建议单卡控制在数百行以内并限制单行长度；复制依赖浏览器 Clipboard API（需要 HTTPS 或 localhost），不可用时静默跳过。",
  },
  stageHeight: 400,
};
