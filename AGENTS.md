# CueKit — Agent 工作手册

> 本文档主要供 AI 协作阅读与持续维护。每次完成里程碑或架构变动后，必须同步更新 [docs/PROGRESS.md](docs/PROGRESS.md) 及相关规范。

## 1. 项目定位与不可妥协底线

- **定位**：Leon 个人主导的开源组件库，优先做 **AI 应用专属微交互组件**，其次拓展日常通用高质感控件。
- **风格**：纯中性美术馆白墙（OKLCH 零色偏灰阶，亮/暗双主题）+ 旗舰级全站动效引擎 + 细腻物理手感的组件展品。
- **学习原则**：深度吸收 LeiBox 的优秀工程与交互细节（扫屏昼夜切换、重力聚焦语言切换、GSAP 轻弹侧栏、滚隐回弹顶栏、Shiki 单色高亮、零后端 AI Skill 分发），同时**严守以下 4 条防坑红线**：
  1. **严禁仓库膨胀**：不提交过程截图、宣传视频、大体积临时素材；媒体资源外置或使用自绘 SVG / 程序生成。
  2. **一组件一目录（Convention over Configuration）**：所有组件统一放 `registry/components/<slug>/`（`meta.ts` + `index.tsx` + `demo.tsx`），禁止新增单组件构建脚本或中心硬编码特判。
  3. **列表预览永远 1:1 真实尺寸**：禁止在首页或组件列表卡片中使用 `scale(0.7x)` 强行缩小带调试按钮的 Demo；`demo.tsx` 必须通过 `compact` 模式干净分离「列表纯展示」与「详情页完整试玩」。
  4. **版权与来源干净**：自研代码全部 MIT；引用的 MIT 引擎（如 `src/lib/liquid-glass/`）必须保留原 `LICENSE` 文件与署名注释。

## 2. 新增一个组件的标准流程

1. 创建 `registry/components/<slug>/`：
   - `meta.ts`：符合 `registry/schema.ts`，写清中英文名、描述、Props、Usage、AI 复现 Prompt 以及诚实的 `discovery`（`useCases`、`searchTerms`、`visualTags`、`interactions`、`caveat`）。
   - `index.tsx`：100% 独立单文件组件（仅依赖 `react` / `motion/react` / `lucide-react` 等已声明依赖，禁止引用站点内部 `@/` 工具），必须尊重 `prefers-reduced-motion` 并清理所有定时器/监听。
   - `demo.tsx`：导出默认组件 `Demo({ compact = false })`，`compact=true` 仅展示组件本体（无调试按钮），`compact=false` 提供完整交互试玩控件（控件按钮不小于 `h-8 px-3.5 text-[13px]`）。
2. 运行：
   ```sh
   npm run build
   npm run test:ai
   ```
3. 启动本地预览并实测亮/暗主题、语言切换、窄屏与宽屏显示后，更新 [docs/PROGRESS.md](docs/PROGRESS.md) 与 [docs/COMPONENTS-ROADMAP.md](docs/COMPONENTS-ROADMAP.md)。

## 3. 文档职责分工

| 文档 | 面向读者 | 职责 |
| --- | --- | --- |
| [README.md](README.md) | 外部用户 & Leon | 项目首页简介、快速启动、三路分发用法 |
| [DESIGN.md](DESIGN.md) | Agent & Leon | 视觉令牌、动效曲线、交互引擎参数真源 |
| [docs/PROGRESS.md](docs/PROGRESS.md) | Leon & Agent | 当前进度总览、已完成清单、下一步与变更记录（随做随更） |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Agent | 工程架构、构建流水线、静态端点契约 |
| [docs/COMPONENTS-ROADMAP.md](docs/COMPONENTS-ROADMAP.md) | Leon & Agent | 组件规划池（已完成 / 计划中 / 灵感库） |
