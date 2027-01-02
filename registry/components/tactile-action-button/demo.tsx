import * as React from "react";
import { RotateCcw, Sparkles, Trash2 } from "lucide-react";
import type { CueDemoProps } from "../../schema";
import {
  TactileActionButton,
  type TactileActionStatus,
  type TactileActionVariant,
} from "./index";

const COPY = {
  zh: {
    compactIdle: "发布工作流",
    compactLoading: "正在校验与部署",
    compactSuccess: "已部署上线",
    compactError: "部署失败",
    variants: {
      primary: {
        label: "主操作",
        idle: "发布到生产环境",
        loading: "正在同步构建",
        success: "发布完成",
        error: "构建校验失败",
      },
      secondary: {
        label: "次操作",
        idle: "导出上下文快照",
        loading: "正在打包快照",
        success: "已导出",
        error: "导出超时",
      },
      destructive: {
        label: "危险操作",
        idle: "清空缓存索引",
        loading: "正在清理索引",
        success: "索引已清空",
        error: "清理被拒绝",
      },
    },
    outcomeLabel: "模拟结果",
    outcomeSuccess: "成功路径",
    outcomeError: "失败抖动",
    manualLabel: "直达状态",
    states: {
      idle: "待命",
      loading: "加载中",
      success: "成功",
      error: "错误",
    },
    reset: "复位",
    hint: "按下感受实体键程下沉，异步执行期间按钮按实测宽度平滑变形，文字绝不拉伸",
  },
  en: {
    compactIdle: "Deploy workflow",
    compactLoading: "Verifying & deploying",
    compactSuccess: "Deployed live",
    compactError: "Deploy failed",
    variants: {
      primary: {
        label: "Primary",
        idle: "Deploy to production",
        loading: "Syncing build",
        success: "Deployed",
        error: "Check failed",
      },
      secondary: {
        label: "Secondary",
        idle: "Export context snapshot",
        loading: "Bundling snapshot",
        success: "Exported",
        error: "Export timed out",
      },
      destructive: {
        label: "Destructive",
        idle: "Purge vector cache",
        loading: "Purging cache",
        success: "Cache cleared",
        error: "Purge rejected",
      },
    },
    outcomeLabel: "Outcome",
    outcomeSuccess: "Resolve",
    outcomeError: "Reject",
    manualLabel: "Inspect state",
    states: {
      idle: "Idle",
      loading: "Loading",
      success: "Success",
      error: "Error",
    },
    reset: "Reset",
    hint: "Press for physical key-travel depth; measured-width morphing transitions cleanly across idle, loading, success, and error without stretching text",
  },
} as const;

export default function TactileActionButtonDemo({
  compact = false,
  locale = "zh",
}: CueDemoProps) {
  const t = COPY[locale];
  const [variant, setVariant] = React.useState<TactileActionVariant>("primary");
  const [simulateFail, setSimulateFail] = React.useState(false);
  const [manualStatus, setManualStatus] = React.useState<TactileActionStatus | null>(null);

  const runCompactAction = React.useCallback(async () => {
    await new Promise<void>((resolve) => window.setTimeout(resolve, 1100));
  }, []);

  const runPlaygroundAction = React.useCallback(async () => {
    setManualStatus(null);
    await new Promise<void>((resolve, reject) => {
      window.setTimeout(() => {
        if (simulateFail) {
          reject(new Error("Simulated failure"));
        } else {
          resolve();
        }
      }, 1150);
    });
  }, [simulateFail]);

  if (compact) {
    return (
      <div className="flex w-full max-w-full min-w-0 items-center justify-center px-4">
        <TactileActionButton
          variant="primary"
          size="lg"
          icon={<Sparkles className="size-4" />}
          idleLabel={t.compactIdle}
          loadingLabel={t.compactLoading}
          successLabel={t.compactSuccess}
          errorLabel={t.compactError}
          onAction={runCompactAction}
          resetDelay={1800}
        />
      </div>
    );
  }

  const copy = t.variants[variant];
  const leadingIcon =
    variant === "destructive" ? (
      <Trash2 className="size-4" />
    ) : variant === "primary" ? (
      <Sparkles className="size-4" />
    ) : undefined;

  return (
    <div className="flex w-full max-w-md min-w-0 flex-col items-center gap-5 px-4">
      <div className="flex min-h-[88px] w-full items-center justify-center">
        <TactileActionButton
          key={`${variant}-${manualStatus === null ? "auto" : "manual"}`}
          variant={variant}
          size="lg"
          status={manualStatus ?? undefined}
          icon={leadingIcon}
          idleLabel={copy.idle}
          loadingLabel={copy.loading}
          successLabel={copy.success}
          errorLabel={copy.error}
          onAction={manualStatus === null ? runPlaygroundAction : () => setManualStatus(null)}
          resetDelay={1900}
        />
      </div>

      <p className="text-center text-[12.5px] leading-relaxed text-muted-foreground">
        {t.hint}
      </p>

      {/* Variant & Outcome controls */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {(["primary", "secondary", "destructive"] as const).map((v) => {
          const active = variant === v;
          return (
            <button
              key={v}
              type="button"
              onClick={() => {
                setVariant(v);
                setManualStatus(null);
              }}
              className={[
                "h-8 cursor-pointer rounded-full px-3.5 text-[13px] transition-colors active:scale-[0.96]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "bg-foreground text-background"
                  : "bg-card text-foreground ring-1 ring-inset ring-border hover:bg-muted",
              ].join(" ")}
            >
              {t.variants[v].label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => {
            setSimulateFail((prev) => !prev);
            setManualStatus(null);
          }}
          className={[
            "h-8 cursor-pointer rounded-full px-3.5 text-[13px] transition-colors active:scale-[0.96]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            simulateFail
              ? "bg-rose-500/12 text-rose-600 dark:text-rose-400 ring-1 ring-inset ring-rose-500/30"
              : "bg-card text-foreground ring-1 ring-inset ring-border hover:bg-muted",
          ].join(" ")}
        >
          {simulateFail ? t.outcomeError : t.outcomeSuccess}
        </button>
      </div>

      {/* Direct state inspector */}
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {(["idle", "loading", "success", "error"] as const).map((st) => {
          const active = manualStatus === st;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setManualStatus(st)}
              className={[
                "h-8 cursor-pointer rounded-lg px-3.5 font-mono text-[12px] transition-colors active:scale-[0.96]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "bg-muted text-foreground ring-1 ring-inset ring-border"
                  : "bg-card text-muted-foreground ring-1 ring-inset ring-border/70 hover:bg-muted hover:text-foreground",
              ].join(" ")}
            >
              {t.states[st]}
            </button>
          );
        })}
        {manualStatus !== null && (
          <button
            type="button"
            onClick={() => setManualStatus(null)}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-card px-3.5 text-[12.5px] text-foreground ring-1 ring-inset ring-border transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]"
          >
            <RotateCcw className="size-3.5" />
            <span>{t.reset}</span>
          </button>
        )}
      </div>
    </div>
  );
}
