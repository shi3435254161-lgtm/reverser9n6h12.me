# Firefly 配置手册

站点：`https://reverser9n6h12.me`　｜　Firefly v6.16.9　｜　配置目录：`src/config/`

---

## 1. 配置文件清单

| 文件 | 管什么 |
|---|---|
| `siteConfig.ts` | 标题、副标题、URL、关键词、主题色、页宽、卡片、favicon、导航标题、日期时区、列表布局、文章行为、页面开关 |
| `profileConfig.ts` | 头像、昵称、签名、社交链接 |
| `navBarConfig.ts` | 顶部菜单、搜索方式 |
| `backgroundWallpaper.ts` | 壁纸模式、横幅文字、壁纸图、视频、遮罩、水波纹、渐变 |
| `sidebarConfig.ts` | 左右侧栏、组件与顺序 |
| `coverImageConfig.ts` | 文章页封面、随机封面 API |
| `commentConfig.ts` | 评论系统 |
| `announcementConfig.ts` | 侧栏公告 |
| `FooterConfig.html` | 页脚 |
| `licenseConfig.ts` | 文末版权 |
| `fontConfig.ts` | 字体与子集化 |
| `effectsConfig.ts` | 樱花特效 |
| `pioConfig.ts` | Live2D / Spine 看板娘 |
| `musicConfig.ts` | 音乐播放器与歌单 |
| `analyticsConfig.ts` | GA / Clarity / Umami / 51la |
| `displaySettingsConfig.ts` | 访客设置面板（导航栏齿轮） |
| `expressiveCodeConfig.ts` | 代码块主题、行号、折叠、语言徽标 |
| `mermaidConfig.ts` / `plantumlConfig.ts` | 图表渲染 |
| `index.ts` | 统一导出，一般不动 |

字段类型以 `src/types/` 下同名定义为准。

---

## 2. `siteConfig.ts`

### 基础

| 字段              | 说明                                     |
| --------------- | -------------------------------------- |
| `title`         | 站点标题，也是浏览器标签                           |
| `subtitle`      | 副标题                                    |
| `site_url`      | 绝对地址，sitemap / canonical / OG 都靠它      |
| `description`   | meta description                       |
| `keywords`      | 字符串数组                                  |
| `siteStartDate` | `YYYY-MM-DD`，侧栏"运行时长"起点                |
| `timezone`      | IANA 时区，如 `Asia/Shanghai`              |
| `lang`          | `zh_CN` / `zh_TW` / `en` / `ja` / `ru` |

### 主题色与布局

```ts
themeColor: { hue: 165, defaultMode: "system" },  // hue 0-360；defaultMode: light | dark | system
pageWidth: 100,                                   // 单位 rem，越大越宽
card: { border: false, followTheme: false },      // border=卡片边框阴影；followTheme=浅色下卡片跟随色相
```

色相参考：红 0、绿 120、青 200、蓝绿 250、粉 345。

### favicon 与导航栏

```ts
favicon: [{ src: "/favicon/firefly-32.png" }],    // 可加 theme: "light" | "dark"、sizes
navbar: {
  logo: { type: "image", value: "assets/images/logo/firefly-light.png",
          valueDark: "assets/images/logo/firefly-dark.png", alt: "🍀" },
  title: "OVERTHINKER",
  widthFull: false,          // 导航栏是否占满屏宽
  menuAlign: "center",       // left | center
  followTheme: false,
  navbarMode: "dynamic",     // dynamic | sticky 等
},
```

`logo.type` 四选一：`icon`（Iconify 名）、`image`（`/` 开头取 public，不带 `/` 取 src 并自动优化）、`url`（远程）。

### 文章列表

```ts
categoryBar: false,          // 首页/归档顶部的分类快捷栏
categoryStyle: "rectangle",  // rectangle | ...
tagStyle: "pill",

postListLayout: {
  defaultMode: "list",       // list | grid
  mobileDefaultMode: "grid",
  coverPosition: "right",
  descriptionLines: 2,       // 0 = 不截断
  showStatsIcons: true,
  tagsPosition: "bottom",    // meta | bottom（bottom 会替掉 stats）
  tagsBottomStyle: "chip",
  meta:  { showPublished: true, showCategory: true, showTags: true, tagCount: 3,
           showWords: false, showReadingTime: false },
  stats: { showPublished: true, showWords: true, showReadingTime: true },
  grid:  { masonry: false, columnWidth: 320, coverFullWidth: false },
},
pagination: { postsPerPage: 10 },
```

### 文章行为

```ts
post: {
  rehypeCallouts: { theme: "github", enablePythonMarkdownAdmonitions: false },
  showLastModified: true,     // 文末"上次编辑"卡片
  outdatedThreshold: 30,      // 超过多少天才提示过时
  share: true,                // 分享海报
  postNavigation: true,       // 上一篇/下一篇
  relatedPosts: true,         // 相关文章
  randomPosts: true,          // 随机文章
  generateOgImages: true,     // 每篇生成分享大图，构建变慢
  immersiveReading: { enable: true, defaultOn: false, tocEnabled: true, tocPosition: "left" },
},
```

`rehypeCallouts.theme` 可选：`github` / `obsidian` / `vitepress` / `docusaurus`。

### 页面开关

```ts
pages: {
  friends: false, guestbook: false, dynamic: false, projects: false,
  gallery: false, booknav: false, bilibili: false, bangumi: false,
  vndb: false, mal: false, sponsor: false,
},
```

改为 `true` 后页面路由才存在；导航链接是否显示另见第 4 节 `pageKey`。

---

## 3. `profileConfig.ts`

```ts
avatar: "assets/images/avatar.jpg",   // src 资源自动优化；"/" 开头取 public
name: "9n6h12",
bio: "逆向工程 / 安卓逆向 / 混淆分析。悟已往之不鉴，知来者之可追。",
links: [
  { name: "GitHub", icon: "fa7-brands:github", url: "https://github.com/shi3435254161-lgtm", showName: false },
  { name: "Email",  icon: "fa7-solid:envelope", url: "mailto:3435254161@qq.com", showName: false },
],
```

图标用 Iconify 名称，已装：`fa7-brands`、`fa7-regular`、`fa7-solid`、`material-symbols`、`simple-icons`、`mingcute`、`mdi`。

---

## 4. `navBarConfig.ts`

```ts
const links: NavBarLink[] = [
  LinkPresets.Home,
  { name: "文章", url: "/archive/", icon: "material-symbols:article",
    children: [{ name: "归档", url: "/archive/" }, { name: "标签", url: "/tags/" }] },
  { name: "关于我", url: "/about/", icon: "material-symbols:person" },
  { name: "GitHub", url: "https://github.com/shi3435254161-lgtm", external: true,
    icon: "fa7-brands:github" },
];
```

| 属性 | 说明 |
|---|---|
| `name` / `url` | 必填 |
| `icon` | Iconify 名称 |
| `external` | 外链标记 |
| `children` | 子菜单，可嵌套 |
| `pageKey` | 对应 `siteConfig.pages` 的键，页面关闭时该链接自动隐藏；父菜单子项全隐藏则父菜单消失，只剩一个子项则直接顶上 |

`LinkPresets`：`Home`、`Archive`、`Categories`、`Tags`、`Friends`、`Sponsor`、`Guestbook`、`About`、`Bangumi`、`Gallery`。

搜索：`navBarSearchConfig.method`，目前仅 `PageFind`。

---

## 5. `backgroundWallpaper.ts`

```ts
mode: "banner",          // banner | fullscreen | overlay | none
playerEnable: false,     // 背景视频按钮
src: {
  desktop: ["assets/images/DesktopWallpaper/d1.avif", ...],  // 多张则每次刷新随机
  mobile:  ["assets/images/MobileWallpaper/m1.avif", ...],
  playerUrl: "/assets/videos/xxx.mp4",   // 不用就删掉整行，别留第三方 CDN
},
```

### `common`

```ts
dimOpacity: 0.4,          // 遮罩暗度，白字看不清就加大
homeText: {
  enable: true,
  title: "OVERTHINKER",
  titleSize: "4.5rem",
  subtitle: ["悟已往之不鉴，知来者之可追", "源于热爱而去逆向", "在字节之间，把「怎么做」追问成「为什么」"],
  subtitleSize: "1.5rem",
  typewriter: { enable: true, speed: 100, deleteSpeed: 50, pauseTime: 2000 },  // false=每次刷新随机一条
  linksEnable: true,
  links: [
    { name: "GitHub", icon: "fa7-brands:github", url: "...", showName: true },
    { name: "Email",  icon: "fa7-solid:envelope", url: "mailto:..." },
    { name: "RSS",    icon: "fa7-solid:rss", url: "/rss/" },
  ],
},
carousel: { enable: false, interval: 5000, transitionEffect: "zoom" },  // fade | zoom | slide | kenburns
waves:    { enable: { desktop: true, mobile: true } },
gradient: { enable: { desktop: true, mobile: true }, height: "10%" },
```

### 其他模式

```ts
banner:     { position: "0% 20%", postInfo: { mode: "description" },   // description | meta
              navbar: { transparentMode: "semi", blur: 12 } },          // semi | semifull | none
overlay:    { zIndex: -1, opacity: 0.8, blur: 10, cardOpacity: 0.6 },
fullscreen: { layout: "classic", position: "center",                    // classic | hero
              navbar: { transparentMode: "semifull", blur: 12 },
              blurRamp: { enable: { desktop: true, mobile: true } } },
```

壁纸图建议放 `src/assets/images/DesktopWallpaper/`、命名避开 `d1–d6 / m1–m6`（上游更新会覆盖）；或用随机图 API 字符串。

---

## 6. `sidebarConfig.ts`

```ts
enable: true,
position: "both",              // left | right | both
tabletSidebar: "left",
hideSidebarOnPostPage: false,
noSidebarContentWidth: 0.6,
leftComponents: [...],
rightComponents: [...],
```

每个组件：

```ts
{ type: "categories", enable: true, position: "sticky", showOnPostPage: true,
  specificConfig: { collapseThreshold: 5 } }
```

| `type` | 说明 |
|---|---|
| `profile` | 名片 |
| `announcement` | 公告 |
| `categories` | 分类 |
| `tags` | 标签 |
| `stats` | 站点统计 |
| `calendar` | 日历 |
| `music` | 播放器 |
| `siteInfo` | 站点信息 |
| `dynamic` | 动态列表 |

`position`：`top` | `sticky`。左右栏互不影响，`pages.dynamic` 关闭不影响右栏的 `dynamic` 组件。

---

## 7. `coverImageConfig.ts`

```ts
enableInPost: true,          // 文章详情页顶部显示大封面
enableInPostOverlay: false,  // 标题/元信息压在封面上
showLoading: false,
randomCoverImage: { enable: false, apis: ["https://t.alcy.cc/pc", ...] },  // 文章 image 写 "api" 时启用
```

竖版大封面显得过长时：关 `enableInPost`，或在 `src/styles/` 里给封面容器加 `max-height` + `object-fit: cover`。

---

## 8. `commentConfig.ts`

```ts
type: "none",   // none | twikoo | waline | artalk | giscus | disqus
```

Giscus（GitHub Discussions，无后端）：

1. 仓库开 Discussions；2. giscus.app 生成 `repo` / `repoId` / `category` / `categoryId`；
3. 填进 `commentConfig.giscus`，`type` 改 `"giscus"`。

其余系统的 `envId` / `serverURL` 现在是示例地址，不换会连到别人的服务。

---

## 9. 其余文件

### `announcementConfig.ts`

```ts
title: "", content: "...", closable: true,
link: { enable: true, text: "关于本站", url: "/about/", external: false },
```

### `FooterConfig.html`

直接写 HTML（备案号、版权、友链）。

### `licenseConfig.ts`

```ts
enable: true, name: "CC BY-NC-SA 4.0",
url: "https://creativecommons.org/licenses/by-nc-sa/4.0/", icon: "",
```

### `fontConfig.ts`

- `fontsList`：字体定义（`provider` 支持 `google` / `fontsource` / `local` / `bunny` / `fontshare` / `npm`）
- `fontConfig.selected`：全局字体；也可按区域覆盖
- `subsetFonts`：构建时按页面实际用字裁剪 woff2

### `effectsConfig.ts`

```ts
sakuraConfig: { enable: false, sakuraNum: 21, limitTimes: -1,
  size: { min: 0.5, max: 1.1 }, opacity: { min: 0.3, max: 0.9 },
  speed: { horizontal: { min: -1.7, max: -1.2 }, vertical: { min: 1.5, max: 2.2 },
           rotation: 0.03, fadeSpeed: 0.03 }, zIndex: 100 }
```

### `pioConfig.ts`

```ts
live2dWidgetConfig.enable = false;   // Live2D 看板娘
spineModelConfig.enable   = false;   // Spine 看板娘
```

开启后 `public/pio`（7.5MB）才会进产物，否则构建脚本自动剔除。

### `musicConfig.ts`

歌单 + 播放器开关，音频放 `public/assets/music/`；侧栏 `music` 组件要同时开。

### `analyticsConfig.ts`

`googleAnalyticsId`、`microsoftClarityId`、`umamiAnalytics`、`la51Analytics`，填 ID 即生效，留空不加载。

### `displaySettingsConfig.ts`

```ts
enable: false,   // 访客能否用导航栏齿轮自定义主题色/壁纸/卡片
themeColorSwitchable, layoutSwitchable, cardBorderSwitchable,
wallpaperModeSwitchable, wavesSwitchable, bannerTitleSwitchable, sakuraSwitchable, ...
```

### `expressiveCodeConfig.ts`

代码块主题、是否显示行号、可折叠、语言徽标。

---

## 10. 文章 frontmatter

```yaml
---
title: 标题                 # 必填
published: 2026-03-15T02:10:18+08:00   # 必填，可解析为日期；单数字小时要补零
updated: 2026-11-19T10:00:00+08:00     # 可选
description: 摘要           # 卡片与 SEO
image: /img/SMC.jpg         # / 开头取 public；相对路径取文章同目录；"api" 用随机图
tags: [Confusion, Reverse]  # 必须数组
category: 混淆与保护          # 单值字符串
draft: false                # true = 不发布
pinned: false               # 置顶
slug: smc                   # 自定义 URL，发布后别改
lang: zh-CN                 # 仅与站点语言不同时
author: 9n6h12
comment: true
licenseName / licenseUrl    # 单篇版权
sourceLink: https://...
series: 系列名               # 对应 /series/
password / passwordHint     # 文章加密
---
```

- 文件位置：`src/content/posts/<文件名>.md`，**文件名即 URL**（`rc4.md` → `/posts/rc4/`）。
- 文章自带图：`src/content/posts/my-post/index.md` + 同目录图片，用 `./cover.jpg`。
- 不填 `category` → 卡片显示"未分类"。

---

## 11. 页面开关联动

开一个页面要同时动三处（以友链为例）：

| 步骤 | 位置 |
|---|---|
| 1. 路由生效 | `siteConfig.pages.friends = true` |
| 2. 导航入口 | `navBarConfig.ts` 加 `LinkPresets.Friends` 或带 `pageKey: "friends"` 的链接 |
| 3. 页面内容 | `src/content/spec/friends.mdx` 填数据 |

其余同理：相册 → `pages.gallery` + `galleryConfig.ts`；番组 → `pages.bangumi` + `siteConfig.bangumi.userId`；动态 → `pages.dynamic` + `src/content/dynamic/*.md`。

---

## 12. 速查：想改什么 → 改哪里

| 想改 | 位置 |
|---|---|
| 站点标题 / 副标题 / 描述 / 关键词 | `siteConfig.title / subtitle / description / keywords` |
| 主色调 | `siteConfig.themeColor.hue` |
| 默认亮/暗 | `siteConfig.themeColor.defaultMode` |
| 页面宽度 | `siteConfig.pageWidth` |
| 卡片边框阴影 | `siteConfig.card.border` |
| 导航标题、logo、菜单对齐 | `siteConfig.navbar` |
| 浏览器图标 | `siteConfig.favicon` + `public/favicon/` |
| 首页列表/网格、每页篇数 | `siteConfig.postListLayout` / `pagination` |
| 卡片显示分类/标签/字数 | `siteConfig.postListLayout.meta / stats` |
| 分享大图 | `siteConfig.post.generateOgImages` |
| 顶部菜单 | `navBarConfig.ts` |
| 横幅大标题 / 副标题 / 打字机 | `backgroundWallpaper.common.homeText` |
| 横幅链接图标 | `backgroundWallpaper.common.homeText.links` |
| 壁纸图 / 随机图 | `backgroundWallpaper.src` |
| 壁纸暗度 | `backgroundWallpaper.common.dimOpacity` |
| 水波纹 / 渐变 | `backgroundWallpaper.common.waves / gradient` |
| 文章页横幅显示摘要还是日期 | `backgroundWallpaper.banner.postInfo.mode` |
| 左/右侧栏、组件顺序 | `sidebarConfig.ts` |
| 文章页大封面 | `coverImageConfig.enableInPost` |
| 头像 / 昵称 / 签名 / 社交链接 | `profileConfig.ts` |
| 公告 | `announcementConfig.ts` |
| 页脚 | `FooterConfig.html` |
| 版权协议 | `licenseConfig.ts` |
| 字体 | `fontConfig.ts` |
| 樱花 | `effectsConfig.ts` |
| 看板娘 | `pioConfig.ts` |
| 音乐 | `musicConfig.ts` |
| 评论 | `commentConfig.ts` |
| 统计 | `analyticsConfig.ts` |
| 访客设置面板 | `displaySettingsConfig.ts` |
| 页面开关 | `siteConfig.pages` |

---

## 13. 两条注意

1. 改 `rehypeCallouts`、`displaySettingsConfig` 这类影响渲染管线的字段，需重启 `npm run dev`；其余配置热更新。
2. 改完跑一次 `npm run check`，类型报错会直接指出字段名写错。

官方文档：https://docs-firefly.cuteleaf.cn/zh/
