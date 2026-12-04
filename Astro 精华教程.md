# Astro 精华教程

> 从官方文档的「入门指南 / 基础 / 概念」三章里挑出来的，只留能直接用在你这套博客上的部分。
> 官方原文：https://docs.astro.build/zh-cn/getting-started/

---

## 一、Astro 到底在干什么

一句话：**把 `src/` 里的文件，编译成 `dist/` 里的一堆 HTML。**

```
src/pages/index.astro       →  dist/index.html
src/pages/about.astro       →  dist/about/index.html
src/content/posts/rc4.md    →  dist/posts/rc4/index.html
```

- 你写的是 `.astro` 和 `.md`
- 它编译成浏览器能直接读的 HTML
- 成品没有后端、没有数据库，放哪都能跑

所以你改的是「源码」，GitHub 上躺着的是「成品」——这就是两边看起来不一样的原因。

---

## 二、四个概念，懂了就够用

### 1. 文件就是网址

`src/pages/` 下的文件名，直接决定网址：

| 文件 | 网址 |
|---|---|
| `src/pages/about.astro` | `/about` |
| `src/pages/archive.astro` | `/archive` |
| `src/pages/tags/index.astro` | `/tags` |
| `src/pages/posts/[...slug].astro` | `/posts/每篇文章` |
| `src/pages/[...page].astro` | `/`、`/page/2`、`/page/3` |

不用写路由表。**新建一个文件，就多一个页面。**

方括号 `[...slug]` 叫动态路由：一个文件，批量生成很多页面。你那 10 篇文章的详情页，全是 `posts/[...slug].astro` 一个文件生成的。

### 2. 组件是可复用的 HTML

`src/components/` 下每个 `.astro` 文件都是组件。用的时候先 import，再当标签写：

```astro
---
import PostCard from "@/components/common/PostCard.astro";
---

<PostCard post={somePost} />
```

改一次组件，所有用到它的地方一起变。

### 3. 布局是页面的壳

`src/layouts/MainGridLayout.astro` 里已经写好了导航栏、侧边栏、页脚、壁纸。

你的页面套上它，只写中间那块内容：

```astro
---
import MainGridLayout from "@/layouts/MainGridLayout.astro";
---

<MainGridLayout title="关于">
  <p>这里只写正文，导航和页脚自动带上</p>
</MainGridLayout>
```

布局里的 `<slot />` 就是「正文塞进来的位置」。

### 4. 内容集合批量管 Markdown

`src/content/posts/` 下每篇 `.md` 就是一个条目。

`src/content.config.ts` 规定了每篇必须有哪些字段（title、published、tags……）。少写或者类型不对，构建直接报错——这是好事，能提前发现错误。

---

## 三、一个 `.astro` 文件的解剖

```astro
---
// ① 构建时脚本：只在编译时跑，不会进浏览器
import { siteConfig } from "@/config";
const year = new Date().getFullYear();
const posts = ["第一篇", "第二篇"];
---

<!-- ② 模板：就是 HTML，可以插变量 -->
<div class="card-base p-4">
  <h1>{siteConfig.title}</h1>
  <p>© {year}</p>

  <ul>
    {posts.map((p) => <li>{p}</li>)}
  </ul>
</div>

<!-- ③ 样式：只作用于这个组件 -->
<style>
  h1 { color: red; }
</style>
```

三段：**脚本 / 模板 / 样式**。缺哪段都可以。

---

## 四、模板语法只要记 5 个

| 写法 | 作用 |
|---|---|
| `{变量}` | 插入值 |
| `{条件 && <p>...</p>}` | 满足条件才显示 |
| `{数组.map((x) => <li>{x}</li>)}` | 循环生成 |
| `<Card title="标题" />` | 使用组件 |
| `<slot />` | 插槽，接收外部内容 |

官方文档里那些花哨写法，日常改博客基本用不上。

---

## 五、你这套项目的路径地图

| 想干什么 | 去哪 |
|---|---|
| 写文章 | `src/content/posts/` |
| 改站名、开关页面 | `src/config/siteConfig.ts` |
| 改导航栏 | `src/config/navBarConfig.ts` |
| 改侧边栏 | `src/config/sidebarConfig.ts` |
| 改页面结构 | `src/pages/` |
| 改外观组件 | `src/components/` |
| 改整体框架 | `src/layouts/` |
| 放图片 | `public/img/` |

---

## 六、三个练习，照着做

### 练习 1 改站名和副标题

打开 `src/config/siteConfig.ts`，第 45、48 行：

```ts
title: "OVERTHINKER",
subtitle: "逆向 · 混淆 · 调试笔记",
```

改成你想要的，保存。浏览器标题立刻变。

### 练习 2 加一个自己的页面

新建 `src/pages/links.astro`：

```astro
---
import MainGridLayout from "@/layouts/MainGridLayout.astro";
---

<MainGridLayout title="友情链接">
  <div class="card-base p-6">
    <h1 class="text-2xl font-bold mb-4">友情链接</h1>
    <ul class="space-y-2">
      <li><a href="https://example.com">示例站点</a></li>
    </ul>
  </div>
</MainGridLayout>
```

保存，访问 `http://localhost:4321/links`，页面就有了。

### 练习 3 写一个组件

新建 `src/components/common/MyCard.astro`：

```astro
---
interface Props {
  title: string;
  body: string;
}

const { title, body } = Astro.props;
---

<div class="card-base p-4 mb-4">
  <h2 class="font-bold text-lg">{title}</h2>
  <p class="text-sm opacity-80">{body}</p>
</div>
```

在任意页面里用：

```astro
---
import MyCard from "@/components/common/MyCard.astro";
---

<MyCard title="你好" body="这是我写的第一个组件" />
```

---

## 七、构建的时候发生了什么

`pnpm build` 干了这些事：

1. 扫 `src/pages/`，列出所有页面
2. 把每个 `.astro`、`.md` 渲染成 HTML
3. 压缩图片、生成不同尺寸的版本
4. 跑 pagefind，生成站内搜索索引
5. 全塞进 `dist/`

然后 `deploy.ps1` 把 `dist/` 推到 GitHub，Pages 对外提供这些 HTML。

**没有服务器、没有数据库**，所以加载快，也不怕被攻击。

---

## 八、官方文档哪些章节你现在不用看

| 章节 | 为什么先跳过 |
|---|---|
| `reference/` | API 手册，改配置时再查 |
| `guides/cms` | 接第三方内容系统，你用 Markdown 不需要 |
| `guides/migrate-to-astro` | 从别的框架迁移，你已经搬完了 |
| `recipes/` | 零散技巧，遇到具体问题再搜 |

先把「基础」和「概念」两章看完，就够你改这套博客了。
