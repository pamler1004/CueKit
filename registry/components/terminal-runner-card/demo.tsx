import * as React from "react";
import { Play } from "lucide-react";
import { TerminalRunnerCard, type TerminalLogLine, type TerminalRunStatus, type TerminalStream } from "./index";

type ScriptKey = "test" | "build";

interface Beat {
  at: number;
  stream: TerminalStream;
  text: string;
}

interface Script {
  command: string;
  beats: Beat[];
  exitCode: number;
  duration: number;
}

interface RunState {
  kind: ScriptKey;
  status: TerminalRunStatus;
  command: string;
  lines: TerminalLogLine[];
  exitCode: number | null;
  durationMs?: number;
  startedAt?: number;
}

const SCRIPTS: Record<"zh" | "en", Record<ScriptKey, Script>> = {
  zh: {
    test: {
      command: "pnpm test",
      exitCode: 0,
      duration: 2140,
      beats: [
        { at: 0, stream: "stdout", text: " RUN  v2.1.8 ~/dev/cuekit" },
        { at: 180, stream: "stdout", text: " ✓ registry/schema（8 项）42ms" },
        { at: 420, stream: "stdout", text: " ✓ motion/spring（16 项）318ms" },
        { at: 680, stream: "stderr", text: " ⚠ 偏慢 motion/spring › 阻尼回弹 212ms" },
        { at: 860, stream: "stdout", text: "" },
        { at: 980, stream: "stdout", text: " 测试文件  2 通过（2）" },
        { at: 1140, stream: "stdout", text: "      用例  24 通过（24）" },
        { at: 1300, stream: "stdout", text: "   开始时间  21:04:12" },
        { at: 1480, stream: "stdout", text: "   总耗时  2.14s" },
      ],
    },
    build: {
      command: "pnpm build",
      exitCode: 2,
      duration: 1620,
      beats: [
        { at: 0, stream: "stdout", text: "> cuekit@0.1.0 build" },
        { at: 120, stream: "stdout", text: "> tsc -b && vite build" },
        {
          at: 520,
          stream: "stderr",
          text: "src/hooks/use-context-meter.ts(42,7): error TS2322: Type 'string' is not assignable to type 'number'.",
        },
        {
          at: 760,
          stream: "stderr",
          text: "src/components/context-meter.tsx(18,3): error TS6133: 'prev' is declared but its value is never read.",
        },
        { at: 960, stream: "stderr", text: "" },
        { at: 1120, stream: "stderr", text: "发现 2 个错误（共 2 个文件）。" },
        { at: 1300, stream: "stderr", text: "" },
        { at: 1460, stream: "stderr", text: " ELIFECYCLE  Command failed with exit code 2." },
      ],
    },
  },
  en: {
    test: {
      command: "pnpm test",
      exitCode: 0,
      duration: 2140,
      beats: [
        { at: 0, stream: "stdout", text: " RUN  v2.1.8 ~/dev/cuekit" },
        { at: 180, stream: "stdout", text: " ✓ registry/schema (8 tests) 42ms" },
        { at: 420, stream: "stdout", text: " ✓ motion/spring (16 tests) 318ms" },
        { at: 680, stream: "stderr", text: " ⚠ slow motion/spring › damped release 212ms" },
        { at: 860, stream: "stdout", text: "" },
        { at: 980, stream: "stdout", text: " Test Files  2 passed (2)" },
        { at: 1140, stream: "stdout", text: "      Tests  24 passed (24)" },
        { at: 1300, stream: "stdout", text: "   Start at  21:04:12" },
        { at: 1480, stream: "stdout", text: "   Duration  2.14s" },
      ],
    },
    build: {
      command: "pnpm build",
      exitCode: 2,
      duration: 1620,
      beats: [
        { at: 0, stream: "stdout", text: "> cuekit@0.1.0 build" },
        { at: 120, stream: "stdout", text: "> tsc -b && vite build" },
        {
          at: 520,
          stream: "stderr",
          text: "src/hooks/use-context-meter.ts(42,7): error TS2322: Type 'string' is not assignable to type 'number'.",
        },
        {
          at: 760,
          stream: "stderr",
          text: "src/components/context-meter.tsx(18,3): error TS6133: 'prev' is declared but its value is never read.",
        },
        { at: 960, stream: "stderr", text: "" },
        { at: 1120, stream: "stderr", text: "Found 2 errors in 2 files." },
        { at: 1300, stream: "stderr", text: "" },
        { at: 1460, stream: "stderr", text: " ELIFECYCLE  Command failed with exit code 2." },
      ],
    },
  },
};

const COPY = {
  zh: {
    labels: {
      copyCommand: "复制命令",
      copyOutput: "复制输出",
      copied: "已复制",
      toggleOutput: "展开或收起输出",
      exit: "退出码",
      output: "命令输出",
      waiting: "等待输出…",
      empty: "暂无输出",
    },
    buttons: { test: "运行测试", build: "运行构建" } as Record<ScriptKey, string>,
    hint: "输出逐行流式输出，结束后可一键复制命令或全部输出",
  },
  en: {
    labels: {
      copyCommand: "Copy command",
      copyOutput: "Copy output",
      copied: "Copied",
      toggleOutput: "Toggle output",
      exit: "exit",
      output: "Command output",
      waiting: "Waiting for output…",
      empty: "No output",
    },
    buttons: { test: "Run tests", build: "Run build" } as Record<ScriptKey, string>,
    hint: "Output streams in line by line. When it finishes, copy the command or the full output in one click",
  },
} as const;

const BUTTON =
  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-[13px] transition-[background-color,border-color,color,transform] duration-150 motion-safe:active:scale-[0.96] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

function finishedState(kind: ScriptKey, script: Script, tail?: number): RunState {
  return {
    kind,
    status: script.exitCode === 0 ? "success" : "error",
    command: script.command,
    lines: (tail ? script.beats.slice(-tail) : script.beats).map((beat, index) => ({
      id: `${kind}-${index}`,
      stream: beat.stream,
      text: beat.text,
    })),
    exitCode: script.exitCode,
    durationMs: script.duration,
  };
}

export default function TerminalRunnerCardDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const scripts = SCRIPTS[locale];
  const [run, setRun] = React.useState<RunState>(() => finishedState("test", scripts.test));
  const timers = React.useRef<number[]>([]);

  const clearTimers = React.useCallback(() => {
    for (const id of timers.current) window.clearTimeout(id);
    timers.current = [];
  }, []);

  const start = React.useCallback(
    (kind: ScriptKey) => {
      clearTimers();
      const script = scripts[kind];
      const runId = `${kind}-${Date.now()}`;
      const startedAt = Date.now();
      setRun({ kind, status: "running", command: script.command, lines: [], exitCode: null, startedAt });
      script.beats.forEach((beat, index) => {
        timers.current.push(
          window.setTimeout(() => {
            setRun((prev) => ({
              ...prev,
              lines: [...prev.lines, { id: `${runId}-${index}`, stream: beat.stream, text: beat.text }],
            }));
          }, beat.at),
        );
      });
      timers.current.push(
        window.setTimeout(() => {
          setRun((prev) => ({
            ...prev,
            status: script.exitCode === 0 ? "success" : "error",
            exitCode: script.exitCode,
            durationMs: script.duration,
          }));
        }, script.duration),
      );
    },
    [clearTimers, scripts],
  );

  React.useEffect(() => {
    if (!compact) start("test");
    return clearTimers;
  }, [compact, start, clearTimers]);

  if (compact) {
    return (
      <div className="w-full max-w-[440px]">
        <TerminalRunnerCard labels={t.labels} {...finishedState("test", scripts.test, 6)} />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-5 text-foreground">
      <div className="w-full max-w-[440px]">
        <TerminalRunnerCard
          labels={t.labels}
          command={run.command}
          status={run.status}
          lines={run.lines}
          exitCode={run.exitCode}
          durationMs={run.durationMs}
          startedAt={run.startedAt}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {(["test", "build"] as const).map((kind) => {
          const active = run.kind === kind;
          return (
            <button
              key={kind}
              type="button"
              onClick={() => start(kind)}
              className={[
                BUTTON,
                active
                  ? "border-foreground bg-foreground font-medium text-background"
                  : "border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground",
              ].join(" ")}
            >
              <Play className="size-3.5" aria-hidden="true" />
              {t.buttons[kind]}
            </button>
          );
        })}
      </div>

      <p className="text-center text-[13px] text-muted-foreground">{t.hint}</p>
    </div>
  );
}
