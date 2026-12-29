# CueKit 技术架构说明

> 本文档面向协作 Agent，记录工程结构、构建流水线、动效引擎边界与维护约定。

## 1. 目录结构

```text
CueKit/
├── AGENTS.md                   # Agent 协作手册与红线
├── DESIGN.md                   # 视觉令牌与动效参数真源
├── README.md                   # 外部展示首页说明
├── docs/                       # 项目活文档（进度、架构、组件路线图）
├── registry/
│   ├── schema.ts               # 组件元数据与分类 TypeScript 契约
│   └── components/<slug>/      # 【唯一真相源】单组件自包含目录
│       ├── meta.ts             # 元数据、Props、Usage、Prompt、AI Discovery
│       ├── index.tsx           # 零站点耦合的独立组件源码
│       └── demo.tsx            # 试玩用例（支持 compact 列表预览）
├── integrations/skills/cuekit/ # AI Skill 源目录（SKILL.md + cuekit.mjs）
├── scripts/
│   ├── build-registry.mts      # 唯一统一构建脚本（含构建期 Shiki 高亮）
│   ├── ai-search-index.schema.json
│   └── cuekit-skill.test.mjs   # Skill CLI 自动化测试
└── src/
    ├── generated/registry.ts   # 自动生成（被 .gitignore 忽略）
    ├── lib/motion/             # CueKit 原创昼夜光圈引擎（theme-transitions.ts）
    ├── hooks/                  # Vertical Slot 语言切换转场 Hook
    ├── components/             # 站壳（滚隐顶栏、GSAP 侧栏、复制给 AI、单色代码块）
    └── pages/                  # 首页、组件库、工作流试玩、AI 接入文档、安装指南
```

## 2. 单源三路分发流水线（`scripts/build-registry.mts`）

运行 `npm run registry:build` 时自动扫描 `registry/components/*/` 并执行：
1. **构建期 Shiki 单色高亮**：使用四阶中性灰主题（`cuekit-mono-light` / `cuekit-mono-dark`）将源码与使用示例预渲染为静态 HTML，客户端零 Shiki 包体。
2. **展示站强类型模块**：生成 `src/generated/registry.ts`，供首页、列表页和详情页读取组件摘要并延迟加载 Demo。完整 Props、用法、复现提示词与接入限制由 `/ai/code/<slug>.json` 的 `docs` 字段按组件提供，与高亮源码共享缓存。
3. **shadcn Registry**：生成 `public/r/registry.json` 与 `public/r/<slug>.json`。
4. **AI Skill 静态目录**：生成 `public/ai/search-index.json`（轻量无源码）、`catalog.json`、`components/<slug>.json|md`、`packages/<slug>/react.json`（含 SHA-256）、`/.well-known/skills/index.json`、`/.well-known/agent-skills/index.json` 与 `/llms.txt`。

## 3. 全站原创交互引擎说明

- **昼夜切换（`src/lib/motion/theme-transitions.ts`）**：`Cue Iris` 原创光圈脉冲引擎，完全基于原生 View Transitions API，零 WebGL 包体负担，在不支持环境或减动效模式下自动瞬时切换。
- **语言切换（`src/hooks/use-language-transition.ts`）**：`Vertical Slot` 机械微距纵滑转场（GSAP + Web Animations API），无模糊，支持 FLIP 平滑布局补位及任意交互即时安全收尾。
- **侧栏与顶栏动效**：`DocsCategoryPanel`（GSAP `360ms power3.out` 展开 / `260ms power2.inOut` 收起）与 `ScrollHideHeader`（下滚隐藏、上滚 `280ms power3.out` 滑回）。

## 4. 工作流试玩

`/workflows` 按路由加载，直接组合 Registry 中的独立组件。示例任务的数据、校对结果、采用版本与撤销窗口由页面管理，组件只接受状态或发出回调。Markdown 在浏览器内生成。
