import { SITE_ORIGIN } from "@/generated/registry";
import { useApp } from "@/context/app-context";
import { CodeBlock } from "@/components/docs/code-block";

export function InstallDocsPage() {
  const { t } = useApp();

  return (
    <article className="mx-auto max-w-3xl pb-24">
      <header className="cuekit-exhibit-frame rounded-2xl p-4 sm:p-5">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {t("安装与接入指南", "Installation")}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
          {t(
            "CueKit 采用源码交付（MIT 协议），组件基于 React 19、Tailwind CSS v4、Motion 与 Lucide 图标构建，直接融入你项目已有的语义化 CSS 变量。",
            "CueKit delivers clean MIT source code built on React 19, Tailwind CSS v4, Motion, and Lucide icons, inheriting your project's semantic CSS tokens.",
          )}
        </p>
      </header>

      <section className="mt-8 border-t border-border/70 pt-5">
        <h2 className="text-lg font-semibold tracking-tight">
          {t("方式一：通过 shadcn CLI 安装", "Option 1: shadcn CLI")}
        </h2>
        <CodeBlock
          className="mt-3"
          label="sh"
          code={`npx shadcn@latest add ${SITE_ORIGIN}/r/thinking-pill.json`}
        />
      </section>

      <section className="mt-8 border-t border-border/70 pt-5">
        <h2 className="text-lg font-semibold tracking-tight">
          {t("方式二：手动复制单文件源码", "Option 2: Copy-Paste")}
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {t(
            "安装两个轻量依赖后，直接从任意组件详情页复制源码或下载 ZIP 放进项目即可：",
            "Install the two lightweight peer dependencies, then copy any component file directly:",
          )}
        </p>
        <CodeBlock
          className="mt-3"
          label="sh"
          code="npm install motion lucide-react"
        />
      </section>

      <section className="mt-8 border-t border-border/70 pt-5">
        <h2 className="text-lg font-semibold tracking-tight">
          {t("如何往 CueKit 新增一个组件", "Adding a New Component")}
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {t(
            "CueKit 采用「一组件一目录」约定，无需手改任何中心注册表或编写单独的构建脚本：",
            "CueKit follows Convention over Configuration — one folder per component, zero central boilerplate:",
          )}
        </p>
        <CodeBlock
          className="mt-3"
          label="text"
          code={t(
            `registry/components/<your-slug>/
├── meta.ts      # 名称、分类、Props、AI 检索词与注意事项
├── index.tsx    # 独立 React 组件本体（零站点耦合）
└── demo.tsx     # 展示站里的可交互试玩用例

# 然后运行一次构建，展示站 + shadcn Registry + AI Skill 静态目录全部自动更新：
npm run registry:build`,
            `registry/components/<your-slug>/
├── meta.ts      # Name, category, props, discovery terms, and caveats
├── index.tsx    # Standalone React component (zero site coupling)
└── demo.tsx     # Interactive playground demo for the showcase

# Rebuild once to update the site, shadcn Registry, and AI Skill static index:
npm run registry:build`,
          )}
        />
      </section>
    </article>
  );
}
