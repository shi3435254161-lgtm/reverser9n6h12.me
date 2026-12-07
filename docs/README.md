# OVERTHINKER 博客文档

这套文档是给 **本站（reverser9n6h12.me）** 写的，不是 Firefly 主题的通用说明书。
所有内容都对应当前仓库里的真实文件，改完之后按 [部署与发布](./06-部署与发布.md) 走一遍即可上线。

## 先看哪一篇

| 你想做的事 | 看这篇 |
| --- | --- |
| 第一次把项目跑起来 | [01 环境与命令](./01-环境与命令.md) |
| 搞清每个文件夹是干嘛的 | [02 目录结构](./02-目录结构.md) |
| 改站点名、头像、导航、壁纸、音乐、字体 | [03 配置文件详解](./03-配置文件详解.md) |
| 写文章、加标签/分类/系列、图片怎么放 | [04 写文章](./04-写文章.md) |
| 知道哪些是魔改、怎么关掉、升级主题怎么办 | [05 魔改清单](./05-魔改说明.md) |
| 发布上线、自定义域名、推送失败 | [06 部署与发布](./06-部署与发布.md) |
| 构建报错、评论不显示、音乐只有 30 秒 | [07 常见问题](./07-常见问题.md) |
| 换色/换壁纸/加友链/换歌单这类具体操作 | [08 常用配方](./08-常用配方.md) |

## 五分钟上手

```bash
cd K:/Blog
pnpm install          # 首次
pnpm dev             # 本地开发 http://localhost:4321
```

改完内容要上线：

```bash
powershell -ExecutionPolicy Bypass -File K:\Blog\deploy.ps1 -Message "post: 标题"
```

约 1–2 分钟后 GitHub Actions 自动构建并发布到 `https://reverser9n6h12.me`。

## 三条铁律

1. **只改 `src/`、`public/`、`scripts/`、配置文件**，不要手改 `dist/` —— 每次构建都会被覆盖。
2. **文章必须有 `title` 和 `published`**，否则 `astro build` 会直接报 `InvalidContentEntryDataError`，整站发不出去。
3. **不要同时跑两个构建**，本机内存紧张时会 `memory allocation failed`（见 07 常见问题）。
