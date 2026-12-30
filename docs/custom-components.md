# 🧩 文章自定义组件

博客的 Markdown 渲染层内置了一组自定义组件语法，用来在正文里排出更丰富的版式：图片排版属性、多图轮播、链接卡片、GitHub Alerts 提示框等。本文是这些语法的写法手册；实现在 `plugins/` 目录，配置见 `astro.config.mjs` 的 `markdown.processor`。

> [!NOTE]
> 本文语法均以 `.md` 文章为准。`.mdx` 会先按 MDX/JSX 语法解析，不能使用 `{:` IAL 等行内属性语法；需要给图片或链接添加属性时，请使用 MDX 支持的 JSX 属性语法。

## 图片排版（IAL 属性语法）

`.md` 正文里可以用 Kramdown 风格的行内属性列表（IAL）给图片 / 链接附加 class、id 或内联样式（构建期由 `plugins/markdown-ial` 处理）：

```markdown
![图片](./a.png){: class=right}
![图片](./a.png){: .rounded #hero-img style="width:120px"}
[链接](/about/){: .btn}
```

支持的属性写法（空格分隔，可自由组合）：

| 写法 | 示例 | 说明 |
| -------------- | ------------------ | ---------------------------- |
| `.class` | `.rounded` | 追加 class，可写多个 |
| `#id` | `#hero-img` | 设置 id |
| `key="value"` | `style="width:120px"` | 属性与值，值可带单/双引号 |
| `key=value` | `loading=lazy` | 不带引号的值（到空白为止） |

内置排版类定义在 `src/styles/article.css`，对所有文章生效：

- `right` —— 图片右浮动（宽 40%、左侧留白 2em；窄屏自动回到全宽文档流）

## 单图图注

图片**独占一行**（前面是空行 / 上一段文字的换行，后面到行尾没有别的行内内容），alt 不含图片后缀（不像文件名）时会在图下显示一条居中的说明小字（构建期由 `plugins/markdown-img-caption` 处理），样式与轮播图注一致：

```markdown
![光·遇 - 最高画质 - 90fps](./a.png)     ← 显示为图注
![IMG_20220724_210517R.jpg](./b.png)     ← alt 含后缀，视为文件名，不显示
```

- alt 留空或含图片后缀（`.png` / `.jpg` / `.gif` / `.webp` 等）时不显示图注
- 图片带 IAL 排版 class（如 `{: class=right}`）时不加图注，排版属性优先
- 与文字同排的行内图片（图片前有文字、或图片后有同行内容）不加图注；多图轮播请用 `{: .carousel}`
- 图注不参与正文的打字机（乱码解密）动效，与轮播图注一致

## 图片轮播

`.md` 正文里把多张图片写在同一个段落（每行一张），段尾跟一个 `{: .carousel}` 标记即可转成轮播图（构建期由 `plugins/markdown-carousel` 处理）：

```markdown
![第一张的说明](./a.png)
![第二张的说明](./b.png)
{: .carousel}
```

- 图片 alt 非空时会显示为该张图的说明小字；留空 alt 则不显示
- 至少两张图片才生效；段落里混入文字 / 其他元素时构建期会告警并保留原段落
- `{: .carousel}` 里附加的其它 class / id 会透传到轮播容器上（如 `{: .carousel #trip}`）
- 样式与交互：横向 scroll-snap 轨道 + 左右按钮 / 圆点（`src/scripts/mdCarousel.ts` 客户端补齐），支持触摸滑动、键盘 ←→（聚焦轨道后）与系统「减弱动态效果」偏好
- 图注不参与正文的打字机（乱码解密）动效，加载 / 换页时保持直接显示
- 无 JS 时图片仍可横向滑动查看（渐进增强）

## 链接卡片

正文里**独占一行**的链接会在构建期升级为带封面 / 图标的信息卡片（`plugins/link-cards`），最省事的写法就是直接贴一行裸链接：

```markdown
https://github.com/Stapxs/Blog
https://www.bilibili.com/video/BV1xx411c7mD
[给这篇文章取个名字](/archives/new-blog/)
```

支持的链接类型：

| 类型 | 格式 |
| -------------- | ---------------------------------------------------------------- |
| GitHub 仓库 | `https://github.com/<owner>/<repo>` |
| GitHub Release | `https://github.com/<owner>/<repo>/releases`（最新）或 `…/releases/tag/<tag>`（指定版本） |
| GitHub Issue | `https://github.com/<owner>/<repo>/issues/<编号>` |
| GitHub Gist | `https://gist.github.com/<owner>/<id>` |
| 哔哩哔哩视频 | `https://www.bilibili.com/video/BV…`（或 `av…` 号） |
| 站内文章 | 指向本站已知文章的 `/archives/<slug>` 直链，链接文字会作为卡片标题 |

Issue 卡片标题显示 `<owner>/<repo> - <issue 标题>`，小字显示 `issue · <状态（开放中 / 已关闭）> · <发布日期>`；编号对应的是 PR 时（`/issues/<编号>` 也能取到 PR）不生成卡片，保留原链接。

生效条件：

- 链接必须独占一行：同行前后只能有空白 / 标点（紧随的「：」「。」等会被自动清掉）；行内链接、标题 / 列表里的链接不升级
- GitHub Alerts 提示框里的链接始终保持原样，不升级
- 抓取失败或链接已失效（仓库 / 视频不存在）时保留原始链接，并在构建日志给出 `[link-cards]` 告警
- 卡片样式见 `src/styles/link-cards.css`

## GitHub Alerts（提示框）

GitHub 的 Alerts 语法（`plugins/markdown-alerts`）会被渲染为带图标与标题的彩色提示框：

```markdown
> [!NOTE]
> 提醒内容

> [!CAUTION]
> 危险内容
```

| 标记 | 标题 |
| -------------- | ------ |
| `[!NOTE]` | 提醒 |
| `[!TIP]` | 提示 |
| `[!IMPORTANT]` | 重要 |
| `[!WARNING]` | 警告 |
| `[!CAUTION]` | 危险 |

- 引用块内的软换行（单回车）会转成 `<br>`，多行提示不用每行加 `>`
- 样式见 `src/styles/md-alerts.css`；语法说明见 [GitHub 文档](https://docs.github.com/zh/get-started/writing-on-github/get-started-writing-on-github/about-alerts)

## 标题锚点

文章的 `h1` ~ `h6` 标题会自动生成 GitHub 风格的 slug id，并追加一个锚点链接（常驻在标题行右侧，如 `#2`，悬停高亮），点击直达该小节。无需任何额外语法（`plugins/heading-anchors`）。

## 排障：为什么没生效

- **Markdown 渲染缓存**：渲染结果按文件摘要缓存在 `.astro/data-store.json`（dev）与 `node_modules/.astro/data-store.json`（build），文件内容没变就不会重渲染 —— 语法没问题但卡片 / 样式不更新时，跑 `yarn clean-cache:all` 强制全量重渲染。
- **卡片没生成**：确认链接独占一行、仓库 / 视频仍然存在；构建日志里 `[link-cards]`、`[carousel]` 的告警会写明原因（如段落里混入了文字）。
- **CI / 机房构建抓不到数据**：GitHub API 匿名请求易 403（注入 `GITHUB_TOKEN`）；B 站对机房 IP 直接 412（设置 `BILI_PROXY` 走国内反代，配置见 `deploy/nginx/`）。卡片数据缓存在 `.cache/link-cards.json`、封面缓存在 `public/link-cards/`（均 gitignored），`yarn clean-cache` 仅清理这两处。
