> **本文档已过时**：当前只使用 GitHub Actions + GitHub Pages 一条链路，最新部署说明见 `docs/06-部署与发布.md`。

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

- `source` 分支只存源码；`master` 继续存 `dist` 产物。
- 自动部署见下一节；`deploy.ps1` 仍可手动兜底。

## 2. 自动部署（GitHub Actions → 现有 GitHub Pages）

`.github/workflows/deploy.yml`：push 到 `source` 分支后自动

1. 装依赖（pnpm）→ 跑 `pnpm run build` 全链（字体子集 / preload 注入 / Pagefind 索引）
2. 把 `dist` 强制推送到 `master`（`force_orphan` 保持单次提交，产物不含历史）
3. 你原来的 GitHub Pages（`master` 分支）自动发布，域名 `reverser9n6h12.me` 不变

**一次性开关**：仓库 Settings → Actions → General → Workflow permissions → 选 **Read and write permissions**，否则推送步骤会被拒。

之后日常只剩 `git add . && git commit -m "post: xxx" && git push`，1–2 分钟后线上更新，本地完全不用构建。

> `deploy.ps1` 可以留着手动兜底，也可以删掉。

### （可选）Cloudflare Pages

不想用 GitHub Pages 时才需要：Pages → Connect to Git → 分支 `source`，Build command `pnpm run build`，Output `dist`，环境变量 `NODE_VERSION=22`。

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
