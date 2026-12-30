import * as React from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Download, RotateCcw } from "lucide-react";
import { AgentClarificationCard, type ClarificationAnswers } from "@registry/components/agent-clarification-card";
import { PendingTaskInbox } from "@registry/components/pending-task-inbox";
import { CitationReviewStrip, type CitationDecisions } from "@registry/components/citation-review-strip";
import { ArtifactVersionCompare, type ArtifactVersion } from "@registry/components/artifact-version-compare";
import { UndoActionNotice } from "@registry/components/undo-action-notice";
import { COMPONENT_BY_SLUG } from "@/generated/registry";
import { SiteLink } from "@/components/shell/site-link";
import { useApp } from "@/context/app-context";
import { EXHIBITION_STEPS } from "@/lib/exhibition-workflow";
import { cn } from "@/lib/utils";

const REVERT_WINDOW = 15_000;
const PHOTO_CAPTIONS = {
  inbox: { zh: "展馆柱廊", en: "Gallery colonnade" },
  clarify: { zh: "混凝土展厅", en: "Concrete gallery" },
  review: { zh: "展馆 · 日景", en: "Gallery in daylight" },
  deliver: { zh: "展馆 · 夜景", en: "Gallery after dark" },
} satisfies Record<(typeof EXHIBITION_STEPS)[number]["id"], Record<"zh" | "en", string>>;
const buttonClass = "inline-flex min-h-9 items-center justify-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-medium focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-transform motion-safe:duration-150 motion-safe:enabled:active:scale-[0.97]";

export default function WorkflowPage() {
  const { locale, t, routeSearch } = useApp();
  const [startAt] = React.useState(() => {
    const param = new URLSearchParams(routeSearch).get("step");
    return Math.max(0, EXHIBITION_STEPS.findIndex((item) => item.id === param));
  });
  const [position, setPosition] = React.useState(startAt);
  const [isSampleEntry, setIsSampleEntry] = React.useState(startAt >= 2);
  const [answers, setAnswers] = React.useState<ClarificationAnswers>((): ClarificationAnswers =>
    startAt >= 2 ? { audience: "curators" } : {},
  );
  const [decisions, setDecisions] = React.useState<CitationDecisions>(() =>
    startAt >= 3 ? { hours: "supported", groups: "invalid" } : {},
  );
  const [currentVersion, setCurrentVersion] = React.useState("draft");
  const [undo, setUndo] = React.useState<{ previous: string; deadline: number }>();
  const [restored, setRestored] = React.useState(false);
  const downloadButton = React.useRef<HTMLButtonElement>(null);
  const notice = React.useRef<HTMLDivElement>(null);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const pendingFocus = React.useRef(false);
  const step = EXHIBITION_STEPS[position];

  React.useLayoutEffect(() => {
    if (!pendingFocus.current) return;
    pendingFocus.current = false;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: "nearest" });
  }, [position]);

  function goTo(next: number) {
    if (next === position) return;
    pendingFocus.current = true;
    setPosition(next);
  }

  function reset() {
    setIsSampleEntry(false);
    setAnswers({});
    setDecisions({});
    setCurrentVersion("draft");
    setUndo(undefined);
    setRestored(false);
    goTo(0);
  }

  const claims = [
    { id: "hours", claim: t("周六展馆延长开放至 19:00。", "The gallery stays open until 19:00 on Saturdays."),
      source: { title: t("场地手册 · 开放时段", "Venue handbook · Hours"),
        quote: t("周六开放时间为 10:00–19:00，闭馆前 30 分钟停止入场。", "Saturday hours are 10:00–19:00. Last admission is 30 minutes before close."),
      },
    },
    { id: "groups", claim: t("团体参观无需预约。", "Groups can visit without booking.") },
  ];
  const finishedReview = claims.every(({ id }) => decisions[id]);
  const audience = answers.audience === "visitors"
    ? t("公众", "Visitors")
    : t("策展团队", "Curators");
  const hours = decisions.hours === "supported"
    ? t("周六开放至 19:00。", "Open until 19:00 on Saturdays.")
    : "";
  const revisedLead = answers.audience === "visitors"
    ? t("沿着 12 张建筑照片，看看光如何穿过拱廊与天井。", "Follow 12 photographs to see how light moves through colonnades and atriums.")
    : t("本展拟陈列 12 张建筑摄影，按光线从拱廊走向天井的路线组织。", "Arrange 12 architectural photographs in a sequence that follows light from colonnades into atriums.");
  const versions: ArtifactVersion[] = [
    { id: "draft", name: t("初稿", "Draft"), content: t("展览介绍建筑摄影，团体参观无需预约。", "The exhibition introduces architectural photography. Groups do not need to book.") },
    { id: "reviewed", name: t("校对版", "Reviewed"), content: [revisedLead, hours].filter(Boolean).join("\n") },
  ];
  const adopted = versions.find(({ id }) => id === currentVersion) ?? versions[0];

  function adopt(version: ArtifactVersion) {
    setUndo({ previous: currentVersion, deadline: Date.now() + REVERT_WINDOW });
    setCurrentVersion(version.id);
    setRestored(false);
  }

  function restore() {
    if (!undo || Date.now() >= undo.deadline) return;
    setCurrentVersion(undo.previous);
    setUndo(undefined);
    setRestored(true);
    downloadButton.current?.focus({ preventScroll: true });
  }

  function expireUndo() {
    if (notice.current?.contains(document.activeElement)) downloadButton.current?.focus({ preventScroll: true });
    setUndo(undefined);
  }

  function download() {
    const note = answers.notes?.trim();
    const contents = [
      `# ${t("摄影展简报", "Exhibition brief")}`,
      `${t("受众", "Audience")} · ${audience}`,
      adopted.content,
      note ? `${t("补充要求", "Notes")}\n${note}` : "",
    ].filter(Boolean).join("\n\n");
    const url = URL.createObjectURL(new Blob([contents], { type: "text/markdown;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "exhibition-brief.md";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <main id="main-content" tabIndex={-1} className="mx-auto max-w-[1120px] px-4 pt-7 pb-20 sm:px-8 sm:pt-12">
      <header className="grid items-end gap-4 md:grid-cols-[1fr_auto]">
        <div>
          <SiteLink href="/components" className="inline-flex min-h-8 items-center gap-1.5 rounded-full text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            <span className="cuekit-optical-label">{t("组件库", "Components")}</span>
          </SiteLink>
          <h1 className="mt-2 text-balance text-3xl font-semibold tracking-[-0.045em] sm:text-5xl">
            {t("从待处理到交付", "From attention to delivery")}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
            {t("用示例资料完成一份建筑摄影展简报。选择受众、校对引用，再下载你采用的版本。", "Prepare an architectural photography brief using sample material. Choose an audience, verify the citations, and download the version you adopt.")}
          </p>
          {isSampleEntry && (
            <p className="mt-2 text-xs text-muted-foreground">
              {t("已填入前序步骤的示例答案，可返回修改。", "Earlier steps are prefilled with sample answers. Go back to edit them.")}
            </p>
          )}
        </div>
        {position > 0 && (
          <button type="button" onClick={reset} className={`${buttonClass} cuekit-exhibit-control justify-self-start text-muted-foreground hover:text-foreground`}>
            <RotateCcw aria-hidden="true" className="size-3.5" />
            <span className="cuekit-optical-label">{t("重新试玩", "Start over")}</span>
          </button>
        )}
      </header>

      <div className="mt-6 grid min-w-0 items-start gap-4 lg:mt-8 lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-5">
        <div className="min-w-0">
          <ol aria-label={t("任务步骤", "Workflow steps")} className="cuekit-exhibit-frame grid grid-cols-4 gap-1 rounded-[19px] p-1 lg:grid-cols-1 lg:gap-1.5 lg:rounded-[23px] lg:p-2">
            {EXHIBITION_STEPS.map(({ id, label, icon: Icon }, index) => {
              const completed = index < position;
              const current = position === index;
              const content = (
                <>
                  <span aria-hidden="true" className="cuekit-exhibit-control grid size-6 shrink-0 place-items-center rounded-md cuekit-telemetry text-[10px]">
                    {completed ? <Check className="size-3" /> : String(index + 1).padStart(2, "0")}
                  </span>
                  <Icon aria-hidden="true" className="ml-auto hidden size-3.5 shrink-0 text-muted-foreground lg:order-last lg:block" />
                  <span>{label[locale]}</span>
                </>
              );
              const sharedClass = cn(
                "flex min-h-14 w-full min-w-0 flex-col items-center justify-center gap-1 rounded-xl p-1.5 text-center text-[11px] leading-tight lg:min-h-11 lg:flex-row lg:justify-start lg:gap-2.5 lg:text-left lg:text-[13px]",
                current ? "cuekit-exhibit-slot font-semibold text-foreground" : "text-muted-foreground",
              );
              return (
                <li key={id} className="min-w-0">
                  {completed ? (
                    <button
                      type="button"
                      onClick={() => goTo(index)}
                      aria-label={t(`返回第 ${index + 1} 步：${label.zh}`, `Return to step ${index + 1}: ${label.en}`)}
                      className={cn(
                        sharedClass,
                        "cursor-pointer transition-colors hover:bg-muted/65 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none",
                      )}
                    >
                      {content}
                    </button>
                  ) : (
                    <div aria-current={current ? "step" : undefined} className={sharedClass}>
                      {content}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>

          <figure className="cuekit-exhibit-frame mt-4 hidden rounded-[23px] p-2 lg:block">
            <div className="cuekit-exhibit-stage aspect-[5/4] overflow-hidden rounded-xl">
              <img key={step.image} src={step.image} alt="" className="cuekit-hero-photo size-full object-cover" />
            </div>
            <figcaption className="px-2 pb-1 pt-2 cuekit-telemetry text-[11px] text-muted-foreground">
              {PHOTO_CAPTIONS[step.id][locale]}
            </figcaption>
          </figure>
        </div>

        <section aria-labelledby="active-workflow-step" className="cuekit-exhibit-frame min-w-0 rounded-[25px] p-2.5 sm:rounded-[27px] sm:p-3">
          <div className="flex items-start justify-between gap-3 px-2 pb-3 pt-1 sm:px-3 sm:pb-4">
            <div>
              <h2 id="active-workflow-step" ref={heading} tabIndex={-1} className="scroll-mt-20 text-xl font-semibold tracking-tight focus:outline-none">
                {step.label[locale]}
              </h2>
              <p className="mt-1 max-w-lg text-xs leading-relaxed text-muted-foreground">{step.summary[locale]}</p>
            </div>
            <span aria-hidden="true" className="cuekit-exhibit-slot shrink-0 rounded-lg px-2 py-1 cuekit-telemetry text-[11px] text-muted-foreground">
              {String(position + 1).padStart(2, "0")} / {String(EXHIBITION_STEPS.length).padStart(2, "0")}
            </span>
          </div>

          <div className={cn(
            "cuekit-exhibit-stage cuekit-stage-grid flex min-h-[230px] min-w-0 flex-col items-center justify-center gap-3 rounded-xl px-3 py-5 sm:min-h-[280px] sm:px-5 sm:py-7",
            step.id !== "deliver" && "[&>form]:max-w-[520px] [&>section]:max-w-[520px]",
          )}>
            {step.id === "inbox" && (
              <PendingTaskInbox
                title={t("待你处理", "Needs your attention")}
                showFilter={false}
                items={[{ id: "exhibition", kind: "question", title: step.title[locale], description: t("确认简报受众", "Confirm the audience") }]}
                labels={{ question: t("待补问", "Needs input") }}
                onOpen={() => goTo(1)}
              />
            )}
            {step.id === "clarify" && (
              <AgentClarificationCard
                title={step.title[locale]}
                description={step.detail[locale]}
                fields={[
                  { id: "audience", type: "choice", label: t("简报受众", "Brief audience"), required: true, options: [
                    { value: "curators", label: t("策展团队", "Curators") },
                    { value: "visitors", label: t("公众", "Visitors") },
                  ] },
                  { id: "notes", type: "text", label: t("补充要求", "Additional instructions"), placeholder: t("例如，先说明场地限制", "Example: lead with venue constraints") },
                ]}
                value={answers}
                onValueChange={setAnswers}
                onSubmit={(validated) => { setAnswers(validated); goTo(2); }}
                labels={{ submit: t("继续任务", "Continue run"), required: t("必填", "Required"), missing: t("请回答后继续。", "Provide an answer to continue.") }}
              />
            )}
            {step.id === "review" && (
              <>
                <CitationReviewStrip
                  title={t("简报中的两条断言", "Two claims in the brief")}
                  claims={claims}
                  value={decisions}
                  onValueChange={(next) => {
                    setDecisions(next);
                    setCurrentVersion("draft");
                    setUndo(undefined);
                    setRestored(false);
                  }}
                  labels={{
                    supported: t("有依据", "Supported"), review: t("待核实", "Check later"), invalid: t("无效", "Invalid"),
                    previous: t("上一条断言", "Previous claim"), next: t("下一条断言", "Next claim"),
                    noSource: t("示例资料中没有支持这条断言的原文。", "The sample material contains no excerpt supporting this claim."),
                    reviewed: t("已校对", "Reviewed"),
                  }}
                />
                <button type="button" disabled={!finishedReview} onClick={() => goTo(3)} className={`${buttonClass} bg-foreground text-background disabled:opacity-40`}>
                  <span className="cuekit-optical-label">{t("查看版本", "Compare versions")}</span>
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </button>
              </>
            )}
            {step.id === "deliver" && (
              <>
                <ArtifactVersionCompare
                  title="exhibition-brief.md"
                  versions={versions}
                  adoptedId={currentVersion}
                  onAdopt={adopt}
                  labels={{ left: t("左侧版本", "Left version"), right: t("右侧版本", "Right version"), adopt: t("采用", "Use"), adopted: t("已采用", "In use") }}
                />
                {undo && (
                  <div ref={notice} className="flex w-full justify-center">
                    <UndoActionNotice
                      key={undo.deadline}
                      message={t(`已采用${adopted.name}`, `${adopted.name} adopted`)}
                      deadline={undo.deadline}
                      onUndo={restore}
                      onExpire={expireUndo}
                      labels={{ undo: t("撤销", "Undo"), secondsLeft: (seconds) => t(`${seconds} 秒`, `${seconds}s`) }}
                    />
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {restored && <p role="status" className="text-xs text-muted-foreground">{t("已恢复上一个版本", "Previous version restored")}</p>}
                  <button ref={downloadButton} type="button" onClick={download} className={`${buttonClass} bg-foreground text-background`}>
                    <Download aria-hidden="true" className="size-3.5" />
                    <span className="cuekit-optical-label">{t("下载 Markdown", "Download Markdown")}</span>
                  </button>
                </div>
              </>
            )}
          </div>

          <footer className="flex min-w-0 flex-wrap items-center justify-between gap-2 px-1 pt-2 sm:px-2">
            {position > 0 ? (
              <button type="button" onClick={() => goTo(position - 1)} className={`${buttonClass} cuekit-exhibit-control text-muted-foreground hover:text-foreground`}>
                <ArrowLeft aria-hidden="true" className="size-3.5" />
                <span className="cuekit-optical-label">{t("上一步", "Previous step")}</span>
              </button>
            ) : <span />}
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              {step.components.map((slug) => {
                const component = COMPONENT_BY_SLUG.get(slug);
                if (!component) return null;
                return (
                  <a
                    key={slug}
                    href={`/components/${slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t(`在新标签页打开${component.meta.name.zh}文档`, `Open ${component.meta.name.en} docs in a new tab`)}
                    className="inline-flex min-h-8 items-center gap-1 rounded-full px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="cuekit-optical-label">{component.meta.name[locale]}</span>
                    <ArrowUpRight aria-hidden="true" className="size-3 shrink-0" />
                  </a>
                );
              })}
            </div>
          </footer>
        </section>
      </div>
    </main>
  );
}
