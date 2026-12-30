import * as React from "react";
import { ArrowDown, ArrowUp, Flag } from "lucide-react";
import { SailingToc, type SailingTocItem } from "./index";

type Section = {
  id: string;
  level: 1 | 2 | 3;
  title: string;
  paragraphs: string[];
};

const SECTIONS: Record<"zh" | "en", Section[]> = {
  zh: [
    {
      id: "start",
      level: 1,
      title: "快速开始",
      paragraphs: [
        "把组件目录接进文档站，只需要一个滚动容器和一份标题清单。目录会跟随阅读位置，读者也可以随时点回任意章节。",
        "下面以一个组件库的发布流程为例，展示多级标题在目录中的排布方式。",
      ],
    },
    {
      id: "install",
      level: 2,
      title: "安装依赖",
      paragraphs: ["组件只依赖 React、Motion 与 Tailwind v4，复制源码即可使用，不需要额外配置。"],
    },
    {
      id: "setup",
      level: 2,
      title: "初始化项目",
      paragraphs: [
        "先准备好语义令牌，再按分类建立组件目录，每个组件各自成一个文件夹，方便按需取用。",
      ],
    },
    {
      id: "tokens",
      level: 3,
      title: "设计令牌",
      paragraphs: ["中性色令牌保证亮暗主题一致，彩色只用于表达真实状态。"],
    },
    {
      id: "registry",
      level: 1,
      title: "构建注册表",
      paragraphs: [
        "注册表脚本会读取每个组件的元信息、源码与演示，并生成供站点和 Skill 使用的数据文件。",
        "建议在每次构建时校验组件目录名与元信息中的 slug 是否一致。",
      ],
    },
    {
      id: "meta",
      level: 2,
      title: "组件元信息",
      paragraphs: ["名称、描述、属性文档与检索关键词都写在 meta.ts 中，中英文各自维护。"],
    },
    {
      id: "validate",
      level: 2,
      title: "校验与测试",
      paragraphs: [
        "运行类型检查与单元测试，确认演示可以独立渲染，再进入发布环节。",
        "校验失败时应直接中断构建，避免把不完整的组件带进产物。",
      ],
    },
    {
      id: "publish",
      level: 1,
      title: "发布上线",
      paragraphs: [
        "产物会同时输出到静态站点与 AI 检索索引。上线后目录仍可继续扩充，新章节会自动出现在目录里。",
      ],
    },
  ],
  en: [
    {
      id: "start",
      level: 1,
      title: "Quick start",
      paragraphs: [
        "Wiring a table of contents into a docs site takes one scroll container and a list of headings. The outline follows the reading position, and readers can jump back to any chapter.",
        "The release flow of a component library is used below to show how nested headings are laid out.",
      ],
    },
    {
      id: "install",
      level: 2,
      title: "Install dependencies",
      paragraphs: [
        "Components rely only on React, Motion, and Tailwind v4. Copy the source and it runs without extra setup.",
      ],
    },
    {
      id: "setup",
      level: 2,
      title: "Bootstrap the project",
      paragraphs: [
        "Define semantic tokens first, then group components by category. Each component lives in its own folder so it can be picked à la carte.",
      ],
    },
    {
      id: "tokens",
      level: 3,
      title: "Design tokens",
      paragraphs: [
        "Neutral tokens keep light and dark themes consistent. Color is reserved for real state.",
      ],
    },
    {
      id: "registry",
      level: 1,
      title: "Build the registry",
      paragraphs: [
        "The registry script reads each component's meta, source, and demo, then emits data files for the site and the Skill.",
        "Validate that folder names match the slug in meta on every build.",
      ],
    },
    {
      id: "meta",
      level: 2,
      title: "Component meta",
      paragraphs: [
        "Name, description, prop docs, and search keywords live in meta.ts, maintained for both locales.",
      ],
    },
    {
      id: "validate",
      level: 2,
      title: "Validate and test",
      paragraphs: [
        "Run the type check and unit tests, make sure every demo renders on its own, then move on to publishing.",
        "A failing check should abort the build so incomplete components never ship.",
      ],
    },
    {
      id: "publish",
      level: 1,
      title: "Publish",
      paragraphs: [
        "The output feeds both the static site and the AI search index. New chapters added later show up in the outline automatically.",
      ],
    },
  ],
};

const COPY = {
  zh: {
    toc: "文档目录",
    article: "示例文档",
    previous: "上一节",
    next: "下一节",
    last: "跳到发布",
    current: "当前章节：",
    hint: "滚动右侧文档，或点击目录跳转",
  },
  en: {
    toc: "Documentation outline",
    article: "Sample document",
    previous: "Previous",
    next: "Next",
    last: "Jump to publish",
    current: "Reading: ",
    hint: "Scroll the document, or pick an entry to jump",
  },
} as const;

const AUTOPLAY_INTERVAL = 2600;
const SCROLL_OFFSET = 16;

export default function SailingTocDemo({
  compact = false,
  locale = "zh",
}: {
  compact?: boolean;
  locale?: "zh" | "en";
}) {
  const t = COPY[locale];
  const sections = SECTIONS[locale];
  const articleRef = React.useRef<HTMLDivElement | null>(null);
  const [activeId, setActiveId] = React.useState(sections[0]?.id ?? "");
  const [paused, setPaused] = React.useState(false);

  const items = React.useMemo<SailingTocItem[]>(
    () => sections.map((section) => ({ id: section.id, label: section.title, level: section.level })),
    [sections],
  );
  const activeIndex = Math.max(0, sections.findIndex((section) => section.id === activeId));

  const activeIndexRef = React.useRef(activeIndex);
  activeIndexRef.current = activeIndex;

  const scrollToSection = React.useCallback(
    (index: number, behavior: ScrollBehavior = "smooth") => {
      const article = articleRef.current;
      const section = sections[index];
      if (!article || !section) return;
      const heading = article.querySelector<HTMLElement>(`[data-toc-id="${section.id}"]`);
      if (!heading) return;
      article.scrollTo({ top: Math.max(0, heading.offsetTop - SCROLL_OFFSET), behavior });
    },
    [sections],
  );

  // Compact showcase: page through the document so the rail glides on its own.
  // Any pointer, wheel, or keyboard input hands control back to the reader.
  React.useEffect(() => {
    if (!compact || paused) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const next = (activeIndexRef.current + 1) % sections.length;
      scrollToSection(next);
    }, AUTOPLAY_INTERVAL);
    return () => window.clearInterval(timer);
  }, [compact, paused, sections.length, scrollToSection]);

  const pause = React.useCallback(() => setPaused(true), []);
  const interactiveProps = compact
    ? {
        onPointerDownCapture: pause,
        onTouchStartCapture: pause,
        onWheelCapture: pause,
        onKeyDownCapture: pause,
      }
    : {};

  const renderArticle = (className: string) => (
    <div
      ref={articleRef}
      role="region"
      aria-label={t.article}
      tabIndex={0}
      className={[
        "relative min-h-0 min-w-0 overflow-y-auto rounded-xl border border-border/80 bg-card p-4 text-muted-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [scrollbar-width:thin]",
        className,
      ].join(" ")}
    >
      {sections.map((section, index) => (
        <section key={section.id} className={index === 0 ? "" : "mt-5"}>
          <h3
            data-toc-id={section.id}
            className={[
              "scroll-mt-4 text-foreground",
              section.level === 1
                ? "text-[14px] font-semibold tracking-tight"
                : section.level === 2
                  ? "pl-3 text-[13px] font-medium"
                  : "pl-6 text-[12.5px] font-medium",
            ].join(" ")}
          >
            {section.title}
          </h3>
          {section.paragraphs.map((paragraph) => (
            <p
              key={paragraph}
              className={[
                "mt-1.5 text-[12.5px] leading-[1.7]",
                section.level === 2 ? "pl-3" : section.level === 3 ? "pl-6" : "",
              ].join(" ")}
            >
              {paragraph}
            </p>
          ))}
        </section>
      ))}
    </div>
  );

  if (compact) {
    return (
      <div {...interactiveProps} className="flex w-full max-w-[430px] items-stretch gap-4">
        <SailingToc
          items={items}
          scrollRef={articleRef}
          offset={SCROLL_OFFSET}
          onActiveChange={setActiveId}
          ariaLabel={t.toc}
          className="w-[176px] max-w-[46%] shrink py-1"
        />
        {renderArticle("h-[238px] flex-1")}
      </div>
    );
  }

  const buttonClass =
    "inline-flex min-h-8 shrink-0 cursor-pointer whitespace-nowrap items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-[13px] text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96]";

  return (
    <div className="@container flex w-full min-w-0 max-w-[600px] flex-col gap-4">
      <div className="flex min-w-0 flex-col items-stretch gap-3 rounded-2xl border border-border/75 bg-background p-3 @min-[450px]:flex-row @min-[450px]:gap-6 @min-[450px]:p-5">
        <SailingToc
          items={items}
          scrollRef={articleRef}
          offset={SCROLL_OFFSET}
          onActiveChange={setActiveId}
          ariaLabel={t.toc}
          className="w-full min-w-0 py-1 @min-[450px]:w-[176px] @min-[450px]:shrink-0"
        />
        {renderArticle("h-[240px] @min-[450px]:h-[300px] @min-[450px]:flex-1")}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={activeIndex === 0}
            onClick={() => scrollToSection(activeIndex - 1)}
            className={buttonClass}
          >
            <ArrowUp className="size-3.5" />
            {t.previous}
          </button>
          <button
            type="button"
            disabled={activeIndex === sections.length - 1}
            onClick={() => scrollToSection(activeIndex + 1)}
            className={buttonClass}
          >
            {t.next}
            <ArrowDown className="size-3.5" />
          </button>
          <button type="button" onClick={() => scrollToSection(sections.length - 1)} className={buttonClass}>
            <Flag className="size-3.5" />
            {t.last}
          </button>
        </div>
        <p className="text-[13px] text-muted-foreground" aria-live="polite">
          {t.current}
          <span className="font-medium text-foreground">{sections[activeIndex]?.title}</span>
        </p>
      </div>
      <p className="text-xs text-muted-foreground/80">{t.hint}</p>
    </div>
  );
}
