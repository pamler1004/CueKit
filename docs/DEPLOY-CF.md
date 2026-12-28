# Cloudflare Pages 部署指南

CueKit 是纯静态 Vite 应用（构建产物位于 `dist/`），零后端、零数据库、静态带宽不限量，天然适合托管在 Cloudflare Pages。

- **当前线上默认地址**：`https://cuekit-ddi.pages.dev`
- **一键重新构建并发布**：`npm run deploy:cf`（如需切换自定义域名，运行 `VITE_SITE_URL=https://<自定义域名> npm run deploy:cf`）

## 方式一：GitHub 仓库自动部署（推荐，推代码即上线）

1. 将本仓库推至你的 GitHub（可先在 `Dev/CueKit` 推私有库，正式开源时按 `~/Project/AGENTS.md` 同步到 `OpenSource/`）。
2. 登录 Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**，选择 `CueKit` 仓库。
3. 填写构建配置：
   - **Framework preset**：`None`（或 `Vite`）
   - **Build command**：`npm run build`
   - **Build output directory**：`dist`
   - **Environment variables**：
     - `NODE_VERSION` = `22`
     - `VITE_SITE_URL` = `https://<你的域名>`（例如 `https://cuekit.pages.dev` 或自定义域名，构建器会自动把所有 `/r/*.json`、`/llms.txt`、`npx skills add` 里的地址替换成该域名！）
4. 点击 **Save and Deploy**，约 30 秒即可上线。

## 方式二：本地 CLI 一键直传（无需先推 GitHub）

```sh
# 1. 首次登录 Cloudflare（会打开浏览器授权）
npx wrangler login

# 2. 首次部署时创建 cuekit 项目并上传 dist/
VITE_SITE_URL=https://cuekit.pages.dev npm run deploy:cf
```

## 绑定自定义域名（推荐，改善中国大陆直连体验）

1. 进入 Cloudflare Pages 项目 → **Custom domains** → **Set up a custom domain**（如 `cuekit.你的域名.com`）。
2. 如果域名已托管在 Cloudflare DNS，会自动添加 CNAME 并签发免费 HTTPS 证书。
3. 绑定完成后，把构建环境变量 `VITE_SITE_URL` 更新为 `https://<你的自定义域名>` 并触发一次重新构建，全站安装命令与 AI Skill 发现地址即刻同步更新。

## 已内置的静态优化（`public/_headers`）

- `/assets/*`：1 年强缓存（`immutable`）
- `/ai/*`、`/r/*`、`/.well-known/*`、`/llms.txt`：自动开启 `Access-Control-Allow-Origin: *` 与 5 分钟边缘缓存，确保全球 AI 编程工具与 `shadcn` CLI 稳定拉取最新组件目录。
