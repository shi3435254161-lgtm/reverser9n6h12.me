# Astro 使用手册（这套博客专用）

> 项目根目录：`K:\Blog`　｜　Astro 7 + Firefly 主题　｜　域名：reverser9n6h12.me

---

## 0 一句话理解 Astro

**源码 → 编译 → 一堆静态 HTML。**

`pnpm build` 把 `src/` 编译成 `dist/`，`dist/` 里就是最终网站。GitHub 上存的是 `dist/`，本地存的是 `src/`——所以两边看起来完全不一样，这是设计如此，不是出错。

---

## 1 命令总表

| 命令                 | 作用               | 什么时候用                  |
| ------------------ | ---------------- | ---------------------- |
| `pnpm dev`         | 启动本地服务器，热更新      | 写文章、改样式、调布局            |
| `pnpm build`       | 编译到 `dist/`      | 发布前（`deploy.ps1` 会自动跑） |
| `pnpm preview`     | 预览 `dist/` 的最终效果 | 想确认构建后是什么样             |
| `pnpm check`       | 类型和语法检查          | 改完 `.astro` / `.ts` 后  |
| `pnpm new-post 标题` | 新建文章             | 写新文章                   |
| `pnpm format`      | 代码格式化            | 改完代码                   |
| `.\deploy.ps1`     | 构建 + 推送上线        | 发布                     |

本地预览地址：`http://localhost:4321`

---

## 2 路由：文件就是网址

Astro 不需要配置路由表。`src/pages/` 下放什么文件，就有什么网址：

| 文件 | 网址 |
|---|---|
| `src/pages/about.astro` | `/about` |
| `src/pages/archive.astro` | `/archive` |
| `src/pages/tags/index.astro` | `/tags` |
| `src/pages/posts/[...slug].astro` | `/posts/任意文章名` |
| `src/pages/gallery/[album].astro` | `/gallery/相册名` |
| `src/pages/[...page].astro` | `/`、`/page/2`、`/page/3` |

**新建一个页面 = 新建一个文件。** 比如加 `src/pages/links.astro`，访问 `/links` 就有了。

`[方括号]` 是动态路由，用来一篇文章生成一个页面。

---

## 3 一个 `.astro` 文件的结构

```astro
---
// 顶部三横线之间：JavaScript，只在构建时运行
// 可以读文件、调接口、算数据，这些代码不会进浏览器
import BaseLayout from "@/layouts/BaseLayout.astro";
const title = "关于";
const year = new Date().getFullYear();
---

<!-- 下面：HTML 模板 -->
<BaseLayout title={title}>
  <h1>{title}</h1>
  <p>© {year}</p>
</BaseLayout>
```

三个规则：

1. `---` 之间是构建时脚本，不进浏览器
2. HTML 里用 `{ }` 插入变量
3. 只有 `<script>` 标签里的 JS 才会发到浏览器

---

## 4 写文章

**位置**：`src/content/posts/你的文章.md`

**frontmatter**（文件开头 `---` 之间）：

| 字段 | 必填 | 说明 |
|---|---|---|
| `title` | ✅ | 标题 |
| `published` | ✅ | 发布时间，`2026-12-01T10:00:00+08:00` |
| `description` | ✅ | 摘要，列表页和 SEO 用 |
| `tags` | ✅ | 数组，`["逆向", "CTF"]` |
| `category` | ✅ | 分类，单个字符串 |
| `image` | | 封面图，`/img/xxx.jpg` |
| `draft` | | `true` 为草稿，不发布 |
| `pinned` | | `true` 置顶 |
| `comment` | | 是否开评论 |
| `series` | | 系列名，用于连载文章 |
| `password` | | 设了就要密码才能看 |

**图片**：放进 `public/img/`，正文写 `![](/img/xxx.jpg)`。`public` 里的文件原样拷贝，不压缩不处理。

**新建文章的省事做法**：

```powershell
pnpm new-post 我的文章标题
```

中文会自动转成拼音做网址。

---

## 5 改配置

全部在 `src/config/`，改完保存，`pnpm dev` 页面立刻变。

| 文件 | 管什么 |
|---|---|
| `siteConfig.ts` | 站名、副标题、域名、语言 |
| `profileConfig.ts` | 头像、昵称、签名、社交链接 |
| `navBarConfig.ts` | 顶部导航栏 |
| `sidebarConfig.ts` | 侧边栏显示哪些卡片、顺序 |
| `backgroundWallpaper.ts` | 壁纸、横幅模式 |
| `commentConfig.ts` | 评论系统 |
| `announcementConfig.ts` | 公告栏 |
| `fontConfig.ts` | 字体 |
| `musicConfig.ts` | 音乐播放器 |
| `paginationConfig` | 每页文章数 |
| `licenseConfig.ts` | 文章版权声明 |

---

## 6 改样式

- `src/styles/` 放全局样式
- 项目用 **Tailwind CSS 4**，直接在 class 里写 `text-red-500`、`mt-4` 这类
- 配色集中在 CSS 变量（`--primary`、`--page-bg` 之类），改一处全站生效
- 改组件样式就打开对应的 `.astro` 文件，找到 `<style>` 块

---

## 7 加一个页面（带布局）

```astro
---
// src/pages/links.astro
import BaseLayout from "@/layouts/BaseLayout.astro";
---

<BaseLayout title="友链">
  <div class="card-base p-4">
    <h1>友链</h1>
  </div>
</BaseLayout>
```

`@/` 是 `src/` 的简写，项目已配好。

---

## 8 发布链路

```
src/  →  pnpm build  →  dist/  →  同步  →  .deploy-repo/  →  push  →  GitHub Pages  →  reverser9n6h12.me
```

- 推送走 `ssh.github.com:443`，**不需要开代理**
- `.deploy-repo` 是专门存放产物的仓库，有 remote，别手动改里面的文件
- 发布后约 1 分钟生效

---

## 9 出问题怎么查

| 现象 | 原因 / 处理 |
|---|---|
| `pnpm dev` 端口被占 | `Get-NetTCPConnection -LocalPort 4321` 找 PID，`Stop-Process -Id xxx -Force` |
| 构建报 `CannotFetchFontFile` | 字体缓存丢了，开 Clash 再 build 一次 |
| 推送失败 | 先重试；仍失败再开 Clash（SSH 443 偶尔抽风） |
| 页面 404 | 检查 `src/pages/` 里文件名和访问路径是否对应 |
| 改了没生效 | `Ctrl+C` 停掉 dev 重启；或清 `.astro` 缓存 |
| 文章不显示 | 检查 `draft` 是不是 `true` |

---

## 10 不要动的东西

| 目录/文件 | 原因 |
|---|---|
| `.deploy-repo/` | 产物仓库，带 git remote，脚本自动管 |
| `dist/` | 构建产物，每次 build 重写 |
| `.astro/` | 缓存，删了会自动重建 |
| `node_modules/` | 依赖，删了要 `pnpm install` |
| `src/constants/lqips.json` | 自动生成的图片占位数据 |

---

## 11 一次完整的更新流程

```powershell
cd K:\Blog

# 1. 写文章
pnpm new-post 新的逆向笔记

# 2. 编辑 src\content\posts\新的逆向笔记.md
#    图片丢进 public\img\

# 3. 本地看效果
pnpm dev
# 浏览器打开 http://localhost:4321，改哪看哪

# 4. 满意了，发布
.\deploy.ps1
```

完事。末尾会打印“已发布”，一分钟后再刷新线上就是新的。
