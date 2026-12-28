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
    ├── lib/liquid-glass/       # MIT 昼夜光带扫屏引擎（保留原作者 LICENSE）
    ├── hooks/                  # 语言重力聚焦转场、主题扫屏切换 Hook
    ├── components/             # 站壳（滚隐顶栏、GSAP 侧栏、复制给 AI、单色代码块）
    └── pages/                  # 首页、组件库、AI 接入文档、安装指南
```

## 2. 单源三路分发流水线（`scripts/build-registry.mts`）

运行 `npm run registry:build` 时自动扫描 `registry/components/*/` 并执行：
1. **构建期 Shiki 单色高亮**：使用四阶中性灰主题（`cuekit-mono-light` / `cuekit-mono-dark`）将源码与使用示例预渲染为静态 HTML，客户端零 Shiki 包体。
2. **展示站强类型模块**：生成 `src/generated/registry.ts`，供首页、列表页、详情页直接读取。
3. **shadcn Registry**：生成 `public/r/registry.json` 与 `public/r/<slug>.json`。
4. **AI Skill 静态目录**：生成 `public/ai/search-index.json`（轻量无源码）、`catalog.json`、`components/<slug>.json|md`、`packages/<slug>/react.json`（含 SHA-256）、`/.well-known/skills/index.json`、`/.well-known/agent-skills/index.json` 与 `/llms.txt`。

## 3. 全站交互引擎说明

- **昼夜扫屏引擎（`src/lib/liquid-glass/`）**：源自 `bilalgursen/liquid-glass`（MIT 协议，保留 `LICENSE`）。通过 `turnGlassTheme()` 驱动页面向按钮收拢蓄力 620ms，随后由 WebGL2 + View Transitions API 扫过彩色余弦光带揭开新主题；在 `prefers-reduced-motion` 或不支持浏览器中自动降级为瞬时切换。
- **语言切换转场（`src/hooks/use-language-transition.ts`）**：基于 GSAP + Web Animations API。切换前克隆视口内可见文本至幽灵层，`flushSync` 提交新语言后执行旧文模糊飘散、新文聚焦浮入与受影响区块的 FLIP 位置补间；任意点击/滚动/按键立即安全收尾，不阻塞用户操作。
- **侧栏与顶栏动效**：侧栏使用 `DocsCategoryPanel`（GSAP `back.out(1.2)` 620ms 轻弹，支持中途无缝反向）；顶栏使用 `ScrollHideHeader`（下滚隐藏、上滚带内容 `back.out(1.5)` 回弹，菜单展开或键盘聚焦时自动锁定不隐藏）。
