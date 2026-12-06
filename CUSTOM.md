# 魔改清单（升级主题前必读）

主题：Firefly（Astro）。以下按「官方配置 / 官方功能微调 / 纯魔改」三类归档，升级主题时对照本表处理冲突。

## A. 纯官方配置（只改配置值，官方文档有对应项）

| 文件 | 改动 |
|---|---|
| `src/config/siteConfig.ts` | `themeColor.hue: 280`（紫色）、`card.border: true`、`pageWidth` |
| `src/config/backgroundWallpaper.ts` | `mode: "fullscreen"`、`fullscreen.layout: "hero"` |
| `src/config/effectsConfig.ts` | `sakuraConfig.enable: true` |
| `src/config/musicConfig.ts` | `showInSidebar: true`、`mode: "meting"`、`showLyrics: true`、meting API 换 injahow 镜像 |
| `src/config/sidebarConfig.ts` | 左侧栏 music 组件 `enable: true` |
| `src/config/pioConfig.ts` | `live2dWidgetConfig.enable: true`（snow_miku 本地模型） |
| `src/config/commentConfig.ts` | giscus 指向本站仓库；`categoryId` 留空（评论区隐藏） |
| `src/config/fontConfig.ts` | `selected: ["--font-lxgw"]`、注册 LXGW 本地字体（供子集化脚本读取） |

## B. 官方功能，做了轻量增强

| 位置 | 说明 |
|---|---|
| `src/pages/og/[...slug].ts` | 官方自带 OG 图生成；右下角加了 `域名 · 作者` 水印行 |
| `src/pages/404.astro` | 官方有 404；重做成终端窗口 + 描边呼吸 404 |
| `src/pages/series/index.astro` | 官方系列页；每条系列加「已读 X/Y · 百分比」进度条 |
| `src/pages/tags/index.astro` | 官方标签页；标签按文章数做字号/透明度热度分级 |
| `src/pages/posts/[...slug].astro` | 末尾加阅读记录脚本（localStorage `readPosts`） |
| `src/pages/[...page].astro` | 首页加头条卡 + 系列速览 |
| `src/pages/series/index.astro` | 系列卡加锚点 id（首页系列卡跳转） |

## C. 纯魔改（不在官方文档，升级时优先保留）

**新增文件**

| 文件 | 作用 |
|---|---|
| `src/components/features/Preloader.astro` | 首访加载屏（赛博逆向星环 SVG + Hex 字符解码 + 进度条，sessionStorage 只播一次）；`pointer-events:none` 且 `DOMContentLoaded` 后即淡出，不拖慢 LCP |
| `src/components/about/AboutHero.astro` | 关于页头像卡（赛博星云 SVG 横幅 + 双环光晕 + INFJ 徽记 + 徽章 + 社交按钮） |
| `src/components/about/AboutModules.astro` | 关于页五模块（INFJ 人格档案卡 / 6 维 SVG 能力星图 / 正在攻克动态进度条 / 装备栏 / 当前切面 / 时间线） |
| `src/config/aboutConfig.ts` | 关于页自定义配置（badges / progress / equip / timeline / personality / radar / vibe） |
| `public/img/cursor/*.svg` | 自定义赛博紫色指针 SVG 光标套件（`default.svg` / `pointer.svg` / `text.svg`） |
| `src/components/layout/FeaturedPost.astro` | 首页头条大卡（pinned 优先，无置顶则最新一篇） |
| `src/components/layout/SeriesStrip.astro` | 首页系列速览卡 |
| `src/components/controls/MobileTabBar.astro` | 移动端底部 Tab 栏 |
| — | 移动端抽屉改为「打开/关闭时同步设置 inert」，不再等主 JS 包的观察器（慢网下会点不动） |
| `src/components/layout/PostPage.astro` | 支持 `excludeSlug`，首页把头条文章从列表里去掉，避免同一篇出现两次 |
| `src/components/layout/NavMenuPanel.astro` | 抽屉开合改为内联经典脚本（不等打包 JS），慢网/弱设备也能点 |
| `src/components/features/Extras.astro` | 自定义赛博光标星环与点击波纹 / 光标聚光 / 滚动交错渐显与进度条触发 / 控制台彩蛋 / Konami 二进制雨 / 文章滑动切换 |
| `src/plugins/remark-mark.js` | Obsidian 高亮语法（`==text==` → `<mark>`），跳过代码/公式 |
| `src/utils/lqip-utils.ts` | 渐进懒加载显影（`img.decode()` + Shimmer 骨架 + 正文图片 blur-up） |
| `src/styles/polish.css` | 观感打磨层：颗粒、视差、自定义光标图标与波纹、LQIP Shimmer/Blur-up、标点、首字下沉、标题标记、引用/表格、进度环、代码块圆点等 |
| `public/manifest.webmanifest` | PWA 清单 |
| `public/pwa/icon-192.png`、`icon-512.png` | PWA 图标（由 favicon 生成） |
| `public/sw.js` | Service Worker（导航网络优先、`_astro/*` 纯缓存优先、其余静态资源缓存优先+后台更新） |
| `public/_headers` | Pages 缓存与安全头 |
| `scripts/inject-font-preload.ts` | 构建后给子集 woff2 注入 preload（已挂进 build 链） |
| `scripts/migrate-oss-images.mjs` | OSS 图片迁移为本地 webp（一次性） |
| `src/content/posts/_images/` | 正文图片（41 张 webp，相对路径引用） |
| `workers/giscus-notify/` | 评论通知 Worker（未部署，可选） |
| `.github/workflows/deploy.yml` | push source → 构建 → 发布 master |
| `DEPLOY.md` | 部署与运维手册 |
| `CUSTOM.md` | 本文件 |

**改动的主题文件（升级时需 diff 合并）**

| 文件 | 改动要点 |
|---|---|
| `src/layouts/Layout.astro` | PWA 清单/图标、SW 注册、按需 preconnect、夜间主题逻辑、preload 说明 |
| `src/components/features/FontSetup.astro` | 手写 LXGW @font-face + `MANUAL_FONT_VARS` 排除 `<Font>` 渲染（绕 fontkitten 解析 bug） |
| `src/components/layout/WallpaperSection.astro` | 修复 style 模板字面量未插值的 bug |
| `src/components/features/Live2DWidget.astro` | 动态懒加载 `l2d-widget`（移动端零下载，桌面端 `requestIdleCallback` 延后挂载），GitHub 菜单指向本站作者 |
| `src/components/features/MusicPlayer.astro` / `MusicPlayerView.astro` | 移除空 `src=""` 避免首屏触发无效图片请求 |
| `src/components/comment/index.astro` | giscus 缺 `categoryId` 时整块隐藏 |
| `src/utils/setting-utils.ts` | 19:00–07:00 强制暗色（含系统监听回调） |
| `src/utils/scroll-utils.ts` | 真实阅读进度条（接管 `#progress-bar`） |
| `src/utils/swup-transitions.ts` | 切页动画结束后撤销 fill:forwards，交还阅读进度 |
| `src/utils/layout-init.ts` | Ctrl/⌘+K 唤起搜索 |
| `src/styles/main.css` | 卡片纵深/悬浮、fullscreen 毛玻璃层（新增段落） |
| `src/styles/banner-home.css` | Hero 标题渐变字 |
| `src/styles/transition.css` | 进度条渐变 + 尾光点 |
| `src/styles/pages/friends.css` | 友链卡片交错入场/悬浮 |
| `src/styles/markdown.css` | 中文两端对齐 + 字距、Obsidian `<mark>` 高亮荧光笔双模式样式 |
| `deploy.ps1` | 改为只 commit + push source |

## 升级步骤

1. 备份本仓库（或建 `upgrade` 分支）
2. 拉取新版主题，先只比对 `src/config/*`（A 类改动位置）
3. B 类按文件位置重新贴片段
4. C 类优先整文件保留；与新版冲突时以「功能还在」为准手工合并
5. 跑 `pnpm run build`（CI 或本地），确认 56+ 页构建通过
