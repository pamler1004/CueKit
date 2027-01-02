# CueKit — Agent 工作手册

> 本文档主要供 AI 协作阅读与持续维护。每次完成里程碑或架构变动后，必须同步更新 [docs/PROGRESS.md](docs/PROGRESS.md) 及相关规范。

## 1. 项目定位与不可妥协底线

- **定位**：Leon 个人主导的开源组件库，优先做 **AI 应用专属微交互组件**，其次拓展日常通用高质感控件。
- **风格**：纯中性美术馆白墙（OKLCH 零色偏灰阶，亮/暗双主题）+ CueKit 原创精密动效（Cue Iris 光圈昼夜切换、Vertical Slot 纵滑语言切换、快阻尼侧栏/顶栏、Shiki 四阶单色高亮）+ 细腻物理手感的组件展品。
- **4 条工程红线**：
  1. **严禁仓库膨胀**：不提交过程截图、宣传视频、大体积临时素材；媒体资源外置或使用自绘 SVG / 程序生成。
  2. **一组件一目录（Convention over Configuration）**：所有组件统一放 `registry/components/<slug>/`（`meta.ts` + `index.tsx` + `demo.tsx`），禁止新增单组件构建脚本或中心硬编码特判。
  3. **列表预览永远 1:1 真实尺寸**：禁止在首页或组件列表卡片中使用 `scale(0.7x)` 强行缩小带调试按钮的 Demo；`demo.tsx` 必须通过 `compact` 模式干净分离「列表纯展示」与「详情页完整试玩」。
  4. **100% 原创与版权干净**：全库代码 MIT 原创，不照搬他人品牌级签名动效与素材；组件示例一律用纯代码 / 自绘 SVG / 程序生成。

## 2. 新增一个组件的标准流程

> **强制前置检查**：动工前必须阅读 [DESIGN.md](DESIGN.md) 第一节《组件本体六大顶层设计宪法》，确保视觉克制、几何圆角/字阶、精密快阻尼手感、受控/非受控 API、无障碍与 `compact` 1:1 契约全部达标。

1. 创建 `registry/components/<slug>/`：
   - `meta.ts`：符合 `registry/schema.ts`，写清中英文名、描述、Props、Usage、AI 复现 Prompt 以及诚实的 `discovery`（`useCases`、`searchTerms`、`visualTags`、`interactions`、`caveat`）。
   - `index.tsx`：100% 独立单文件组件（仅依赖 `react` / `motion/react` / `lucide-react` 等已声明依赖，禁止引用站点内部 `@/` 工具），必须尊重 `prefers-reduced-motion` 并清理所有定时器/监听。
   - `demo.tsx`：导出默认组件 `Demo({ compact = false })`，`compact=true` 仅展示组件本体（无调试按钮），`compact=false` 提供完整交互试玩控件（控件按钮不小于 `h-8 px-3.5 text-[13px]`）。
2. 运行：
   ```sh
   npm run build
   npm run test:design
   npm run test:ai
   ```
3. **默认直接部署线上（2027-01-02 Leon 长期授权）**：完成**实质性改动**（新组件、视觉/设计体系改版、功能或交互大改）并跑通上述构建、设计令牌门禁、AI 测试与 Chrome 双极端视口实测后，更新 [docs/PROGRESS.md](docs/PROGRESS.md)（新增组件时同步 [docs/COMPONENTS-ROADMAP.md](docs/COMPONENTS-ROADMAP.md)），**直接提交推送 GitHub 并执行 `npm run deploy:cf` 部署到正式站 `https://cuekit-ddi.pages.dev/` + 核验线上主包哈希**，无需停在本地等确认；**特别小的改动**（如纯文档、注释、内部脚本微调或零星小修）则只本地提交，不必每次单独部署。

## 3. 文档职责分工

| 文档 | 面向读者 | 职责 |
| --- | --- | --- |
| [README.md](README.md) | 外部用户 & Leon | 项目首页简介、快速启动、三路分发用法 |
| [DESIGN.md](DESIGN.md) | Agent & Leon | 视觉令牌、动效曲线、交互引擎参数真源 |
| [docs/PROGRESS.md](docs/PROGRESS.md) | Leon & Agent | 当前进度总览、已完成清单、下一步与变更记录（随做随更） |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Agent | 工程架构、构建流水线、静态端点契约 |
| [docs/COMPONENTS-ROADMAP.md](docs/COMPONENTS-ROADMAP.md) | Leon & Agent | 组件规划池（已完成 / 计划中 / 灵感库） |
