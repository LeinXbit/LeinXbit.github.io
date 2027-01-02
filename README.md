# LeinXbit · 个人博客

LeinXbit 的个人博客：中国石油大学（华东）· 计算机科学与技术 · 大三。

一个原生 HTML / CSS / JavaScript 写的单文件博客，主题是「暖纸色 + 深墨色 + 钴蓝 + 橘红」的编辑部手记风格。没有前端框架，没有广告，也没有追踪脚本。

- 线上地址：https://leinxbit.github.io
- 源码仓库：https://github.com/LeinXbit/LeinXbit.github.io
- 入口文件：[`index.html`](./index.html)
- 托管方式：GitHub Pages（`main` 分支根目录，推送后自动发布）

> 站内 7 篇文章是为博客上线准备的示例内容，可以按自己的真实经历随时替换、删改。

## 为什么没有直接套主题

搭站前参考了 GitHub 上几类主流方案：

| 项目 | 技术栈 | 值得借鉴的地方 |
| --- | --- | --- |
| [saicaca/fuwari](https://github.com/saicaca/fuwari) | Astro | 现代卡片式首页、亮暗切换、站内搜索、清爽的阅读页 |
| [CuteLeaf/Firefly](https://github.com/CuteLeaf/Firefly) | Astro | 在 Fuwari 基础上扩展双栏 / 多栏、丰富的小组件与视觉表现 |
| [jerryc127/hexo-theme-butterfly](https://github.com/jerryc127/hexo-theme-butterfly) | Hexo | 生态成熟、配置面细、功能覆盖完整 |
| [CaiJimmy/hugo-theme-stack](https://github.com/CaiJimmy/hugo-theme-stack) | Hugo | 卡片式布局、响应式图片、本地搜索、归档与暗色模式 |
| [adityatelange/hugo-PaperMod](https://github.com/adityatelange/hugo-PaperMod) | Hugo | 快、干净、以正文阅读体验为先 |
| [cotes2020/jekyll-theme-chirpy](https://github.com/cotes2020/jekyll-theme-chirpy) | Jekyll | 面向技术写作的目录、代码块与文章元信息组织 |
| [Stan370/stan370.github.io](https://github.com/Stan370/stan370.github.io) | Astro | 书卷气的墨色 / 纸张质感，适合中英文技术写作 |

这些项目都很成熟；如果优先需要评论、多语言、复杂 SEO 与插件生态，直接使用它们会更快。

这个站点选择自己写，是为了让界面、写作流程和气质都由自己掌控：

- 单文件交付，`index.html` 打开即用，读者端不需要构建；
- 暖纸色编辑排版，而不是通用卡片模板换一张头图；
- 内置「写作台」：Markdown 实时预览、草稿自动保存、本地发布预览、导出 Markdown；
- 文章源文件是纯 Markdown，放在 `content/posts/`，长期可迁移。

## 已实现的功能

**页面**

- 首页：大字号 Hero、个人名片、精选文章、可交互「写作信号图」、最近更新、三个专栏、关于区块
- 文章库：专栏筛选、关键词搜索、按时间正序 / 倒序、仅看收藏
- 文章页：阅读进度条、环形阅读进度浮标、自动目录、滚动高亮、代码复制、上下篇、相关文章、收藏与复制链接
- 标签：标签云与按标签筛选（支持 `#/tags?tag=Go` 直达）
- 归档：按年份分组的文章时间线
- 关于：个人介绍、时间线、快速档案、GitHub 入口
- 写作台：草稿管理、实时预览、字数 / 阅读时长统计、导出 Markdown / JSON、本地发布与撤回

**互动与动态**

- 首页「写作信号图」：文章按专栏连成会呼吸的星图，悬停或 `Tab` 聚焦节点可预览标题、摘要与阅读链接，专栏筛选自动聚焦对应节点；移动端在面板内横向滑动
- Hero 区 Riso 半调光斑跟随指针，Hero 卡片、文章卡片与文章封面支持 3D 倾斜、光泽与封面元素视差
- Hero 统计数字缓动计数，右上角显示青岛本地时间（`QINGDAO · 36°N`）
- 路由切换的细窄印刷色标转场：顶部四色墨线从左扫入、底部细线反向收束，不遮挡正文；文章页右下角环形阅读进度浮标实时显示百分比，点击回到顶部
- 以上动态在 `prefers-reduced-motion`、触屏粗指针或窄屏下自动降级，不影响正常阅读与操作

**体验**

- 浅色 / 深色主题切换，跟随系统偏好并记住选择
- `Ctrl / ⌘ + K` 全站搜索，支持键盘上下选择与回车打开
- 移动端抽屉导航与响应式布局
- 自定义 7 套文章封面（纯 CSS 生成，不依赖外部图片）
- 收藏、草稿、本地发布数据保存在浏览器 `localStorage`
- 支持 `prefers-reduced-motion`、键盘焦点样式、跳过导航链接

> 「本地发布」只保存在当前浏览器，用来预览发布效果；真正公开上线需要导出 Markdown 放进 `content/posts/`，重新构建并更新线上页面。

## 目录结构

```text
Blog/
├─ index.html                  # 单文件站点（样式、脚本、首屏数据都在这里）
├─ publish.json                # 当前线上地址与托管信息
├─ .nojekyll                   # 关闭 GitHub Pages 的 Jekyll 构建，原样发布静态文件
├─ README.md
├─ content/
│  ├─ site.json                # 站点与个人信息配置（备份 / 参考）
│  ├─ posts.json               # 构建时生成的文章元数据
│  └─ posts/
│     ├─ 2026-10-21-go-service-boundaries.md
│     ├─ 2026-11-08-why-i-write-things-down.md
│     ├─ 2026-11-26-from-geophysics-to-cs.md
│     ├─ 2026-12-06-qingdao-winter-slow-rhythm.md
│     ├─ 2026-12-18-tcp-ip-subnet-review.md
│     ├─ 2026-12-30-testpilot-real-testing-loop.md
│     └─ 2027-01-01-why-i-built-my-own-blog.md
└─ scripts/
   ├─ build-blog.mjs           # 读取 Markdown，注入 index.html
   └─ new-post.mjs             # 新建文章模板并重新构建
```

## 写一篇新文章

### 方式 A：写作台

1. 打开站点，点击右上角「写作台」。
2. 填标题、正文，选择专栏和封面；右侧实时预览，草稿自动保存在浏览器里。
3. 点「导出 Markdown」，把下载的 `.md` 文件移动到 `content/posts/`。
4. 重新构建，然后更新线上页面。

### 方式 B：命令行

在项目根目录执行：

```powershell
node scripts/new-post.mjs "文章标题" my-post-slug
```

会生成 `content/posts/YYYY-MM-DD-my-post-slug.md` 并自动重新构建。也可以手动新建 `.md` 文件，再运行：

```powershell
node scripts/build-blog.mjs
```

### Markdown 头信息

```markdown
---
title: 文章标题
slug: my-post-slug
date: 2027-01-02
category: 技术手记
tags: [Go, 后端, 随笔]
excerpt: 用一两句话概括这篇文章，会显示在卡片和文章顶部。
cover: ink
featured: false
---

正文从这里开始……
```

- `category`：建议使用 `技术手记`、`生活随笔`、`成长路径`，也可以写其他名称。
- `cover`：可选 `signal`、`grid`、`bridge`、`tide`、`orbit`、`ink`、`sun`。
- `featured: true`：会出现在首页「放在最前面的一篇」（只取最新日期的一篇）。
- 正文支持 `##` / `###` 小标题、`**加粗**`、`*斜体*`、`- 列表`、`1. 列表`、`> 引用`、行内代码和三反引号代码块。

## 更新线上页面

先构建：

```powershell
node scripts/build-blog.mjs
```

然后提交并推送到 GitHub，GitHub Pages 会自动重新发布：

```powershell
git add -A
git commit -m "更新博客内容"
git push
```

发布信息记录在 `publish.json`。页面是纯静态单文件，后续也可以原样迁移到 Cloudflare Pages 或自己的域名，无需改动页面代码。

## 说明

- 字体通过公共字体镜像加载（Noto Serif SC、Noto Sans SC、Instrument Serif、IBM Plex Mono）；字体加载失败时会回退到系统宋体 / 黑体 / 等宽字体，不影响阅读。
- 所有封面图形由 CSS 生成，不依赖外部图片。
- `content/site.json` 保存了站点信息的可读备份；页面文案直接写在 `index.html` 中，改名字、学校、专业时搜索相应文字即可。
