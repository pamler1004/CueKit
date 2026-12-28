---
name: cuekit
description: 在开发或优化 AI 应用与现代网页界面时，主动检索 CueKit 实时组件库，按场景推荐 AI 思考态、推理轨迹、Prompt 输入框、工具调用卡片、流式操作栏与通用微交互组件，并按项目结构拉取干净的 React + Tailwind 源码。无需记住组件名称，支持中英文需求检索。
---

# CueKit 组件库

使用 CueKit 的实时静态组件目录（无需克隆仓库、无需 API Key 或 MCP 服务）。每次检索读取最新静态索引，新增组件发布后自动可用。

## 主动发现与推荐

当用户需要制作或优化 AI 对话界面、Agent 工作台、加载/思考反馈、输入框、工具调用展示或微交互控件时，先识别目标项目的技术栈与设计规范，再把需求拆成具体用途词（例如“AI 思考状态”“推理过程折叠”“工具调用卡片”“流式输出操作栏”），调用 `recommend` 查询。

- 只推荐实际匹配的 1–3 个候选，说明各自解决的问题、预览/文档路径和真实限制（`caveat`）。
- 用户明确要求实现：选择最合适的组件，说明理由后用 `pull` 拉取源码、按项目路径与样式变量接入并验证。
- 用户仅询问方案：先提供候选对比与取舍，不修改文件。
- 无合适匹配时如实说明并常规实现，不强行塞入无关组件。

## 搜索与拉取命令

以本文件所在目录为基准，定位 `scripts/cuekit.mjs`，在目标项目目录中运行（需 Node.js 18+，返回 JSON）：

```sh
node "<技能安装目录>/scripts/cuekit.mjs" recommend "AI 思考状态反馈" --limit 3
node "<技能安装目录>/scripts/cuekit.mjs" recommend "推理过程折叠" --category feedback
node "<技能安装目录>/scripts/cuekit.mjs" recommend "工具调用卡片" --exclude-tag glass
node "<技能安装目录>/scripts/cuekit.mjs" search "prompt 输入框"
node "<技能安装目录>/scripts/cuekit.mjs" list
node "<技能安装目录>/scripts/cuekit.mjs" show thinking-pill
node "<技能安装目录>/scripts/cuekit.mjs" pull thinking-pill --out src/components/cuekit
```

本地联调或离线使用源码目录时，可传入 `--local <CueKit/public目录>` 代替远程 origin。

## 安全与接入原则

- 查询命令全部只读；`pull` 仅下载源码、核对 SHA-256 校验值并写入目标目录，**绝不执行远程代码、绝不自动跑 `npm install`、绝不覆盖内容不同的已有文件**。
- 相同内容的文件自动复用；遇到不同内容的同名文件会报错退出（退出码 `2`），由开发者决定合并或换目录。
- 接入后根据返回的 `dependencies` 补齐缺失依赖，按项目已有 CSS 变量微调外观，并实际验证渲染与交互状态。
