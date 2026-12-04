# 部署与运维手册

本文档描述当前推荐的部署链路（GitHub + Cloudflare Pages），以及评论、通知、PWA 的一次性配置。

---

## 1. 源码推送到 GitHub（source 分支）

站点产物在 `master` 分支（GitHub Pages 输出仓库），**源码单独放 `source` 分支**，两者互不干扰：

```bash
cd K:/Blog
git add -A
git commit -m "chore: blog source"
git push origin source
```

- `source` 分支只存源码；`master` 继续存 `dist` 产物（旧流程 deploy.ps1 不变）。
- GitHub Actions（`.github/workflows/build.yml`）在每次 push 时跑完整构建链，验证字体子集、Pagefind、预热注入都能过。

## 2. Cloudflare Pages（推荐，自动跑 pnpm run build 全链）

1. https://dash.cloudflare.com → Workers & Pages → Create → Pages → Connect to Git
2. 选仓库 `shi3435254161-lgtm/reverser9n6h12.me`，分支选 **source**
3. 构建设置：

| 项 | 值 |
|---|---|
| Framework preset | Astro |
| Build command | `pnpm run build` |
| Build output directory | `dist` |
| Node version（环境变量） | `NODE_VERSION=22` |
| 环境变量 | `NODE_OPTIONS=--max-old-space-size=4096` |

4. 部署成功后绑定自定义域 `reverser9n6h12.me`（在 Pages → Custom domains），再把原 GitHub Pages 的 CNAME 切过来。

> 构建链已包含：GitHub 卡片数据 → LQIP → Astro 构建 → 字体子集化 → 首屏字体 preload 注入 → 内联脚本压缩 → Pagefind 索引。无需任何本地操作。

## 3. 评论（giscus）

`src/config/commentConfig.ts` 已指向本站仓库，只差分类 ID：

1. 仓库 Settings → Features → 勾选 **Discussions**
2. https://github.com/apps/giscus 安装并只授权该仓库
3. https://giscus.app 填仓库 → 选 `General` → 复制 `data-category-id`
4. 填到 `giscus.categoryId`，重新构建

## 4. 评论通知（可选）

见 `workers/giscus-notify/README.md`：一个 Cloudflare Worker，把新评论推到 QQ / 微信 / 邮箱。

## 5. PWA

- `public/manifest.webmanifest` + `public/sw.js` 已就位，`Layout.astro` 里注册。
- `public/_headers` 已配置 `_astro` 长缓存、`sw.js` 不缓存等。
- 手机上打开站点 → 浏览器菜单 → “添加到主屏幕”。

## 6. 图片管线

正文图片已从 OSS 外链迁移到 `public/img/posts/*.webp`（脚本：`scripts/migrate-oss-images.mjs`）。
以后新增图片：本地压缩成 webp 放 `public/img/posts/`，Markdown 用 `/img/posts/xxx.webp` 引用。体积参考：单张 ≤150KB。

## 7. 本地构建注意事项

```bash
NODE_OPTIONS="--max-old-space-size=6144" node node_modules/astro/bin/astro.mjs build
node node_modules/tsx/dist/cli.mjs scripts/subset-fonts.ts
PATH="$PWD/node_modules/.bin:$PATH" node node_modules/tsx/dist/cli.mjs scripts/run-pagefind.ts
```

- 本机内存紧张时先关 Chrome/微信；CI 上无此问题。
- 若走 `pnpm run build` 全链，以上都在里面。
