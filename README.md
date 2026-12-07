# 末玉 Moyu · 个人主页

这里是我的研究、论文、随笔和影音记录。[访问主页](https://taowayi.github.io/)

## 改内容时打开哪个文件

| 想改什么 | 文件和位置 |
| --- | --- |
| 首页简介、教育经历、研究兴趣、近期爱好 | [home.html](contents/pages/home.html)。新增教育或访学经历时，在 `study-history` 的列表里复制一条 `<li>`，修改时间、学校和项目。 |
| 首页封面 | 在 [图片目录](static/assets/img/) 放入照片，修改 [home.html](contents/pages/home.html) 中 `cover-photo` 里的 `src` 和图片说明 `alt`。首页封面与相册封面分别设置。 |
| 研究方向、关键词和合作介绍 | [research.html](contents/pages/research.html) |
| 论文页栏目与统计卡片 | [publications.html](contents/pages/publications.html)。论文数据的来源和显示数量见下文。 |
| 片单、歌单、相册和 B 站链接 | [anime.html](contents/pages/anime.html)。添加一部作品或一首歌时，复制对应列表中的一条 `<li>`；音乐放入 [音乐目录](static/assets/music/)，把按钮的 `data-track` 改为新文件路径。 |
| 联系页介绍、平台链接、委托留言板文案 | [contact.html](contents/pages/contact.html)。换收件邮箱时，在 [scripts.js](static/js/scripts.js) 的 `initQuestBoard` 中更新 `mailParts` 的三段 Base64 编码，分别对应用户名、@ 和域名。默认邮箱、Gmail 和复制地址共用这个收件人。Base64 可解码。 |
| 导航、页脚、访问计数器、浏览器标题、分享预览 | [index.html](index.html)。浏览器标题在 `<title>`，分享标题、简介和图片在文件开头的元信息里。 |
| 配色、深色模式、字体、间距和手机布局 | [magazine.css](static/css/magazine.css)。全站纸色、文字色和强调色在开头的 `:root` 中，深色模式在 `body.dark-mode` 中。 |

页面片段会载入同一个 `index.html`。写图片、音乐和文章路径时从仓库根目录起写，例如 `static/assets/img/Claude_YZU.jpg`。文件名的大小写和扩展名要与实际文件一致。

## 加照片或新建子相册

打开 [anime.html](contents/pages/anime.html)，找到末尾的 `<template id="album-library">`。这里每个 `<section>` 是一本子相册。

- **往已有相册加照片**：把图片放入 `static/assets/img/`，在对应相册里追加一行 `<img>`。照片按书写顺序显示，`alt` 用来描述画面。
- **换相册封面**：把 `data-cover` 从旧图片移到选中的图片上。没有指定时会使用第一张。
- **新建相册**：在同一个 `<template>` 内追加下面这样的区块，把示例文件名替换成自己的照片。每本相册使用不同的 `id`，它也是相册网址的末段。改显示名称只需要改 `<h3>`。

```html
<section id="sky-notes">
    <h3>天空手记</h3>
    <img data-cover src="static/assets/img/clouds.jpg" alt="傍晚的层云" />
    <img src="static/assets/img/moon.jpg" alt="楼顶上方的月亮" />
</section>
```

影音页展示排在前面的 **两本**，点「更多相册」可以看到全部。想把某一本放到展示位，把它的整个 `<section>` 移到前两位即可。

## 写一篇随笔

1. 在 [static/essays/](static/essays/) 新建 Markdown 文件并写正文，例如 `sky-notes.md`。正文中的一级到三级标题会生成阅读页目录。
2. 打开 [essays.yml](contents/essays.yml)，在现有的 `items:` 下追加一条，与上一条的缩进对齐。

```yaml
  - title: "关于夜空的一点记录"
    date: "2026-12-07"
    category: other
    file: static/essays/sky-notes.md
    excerpt: "观测笔记与一些随想。"
```

分类可选 `physics`、`code`、`literature`、`philosophy`、`other`，摘要 `excerpt` 可省略。研究页按日期预览最新三篇，随笔空间列出全部。

## 更新论文、报告和科普作品

- **论文**从 INSPIRE 作者记录自动读取。论文页按所选排序显示前五篇。调整篇数时在 [scripts.js](static/js/scripts.js) 搜索 `displayLimit`，切换作者记录则搜索 `authorRecid`。
- **会议报告**在 [talks.yml](contents/talks.yml) 的 `items:` 下复制一条，修改 `title`、`event`、`location`、`date`。会议网页用 `link`，讲稿用 `slides`，这两个链接都可省略。
- **科普作品**目前显示「暂无」。首次添加时，用自己的作品替换 [outreach.yml](contents/outreach.yml) 中的示例条目，然后在 [publications.html](contents/pages/publications.html) 启用带 `id="outreach-list"` 的区块，并移除「暂无」区块。以后只需更新 YAML。

## 本地预览与发布

在有 `index.html` 的仓库目录打开终端，运行：

```bash
python -m http.server 8000 --bind 127.0.0.1
```

访问 [本地首页](http://127.0.0.1:8000/) 或 [本地相册目录](http://127.0.0.1:8000/#anime/albums)。页面通过 HTTP 加载内容片段和 YAML 文件，预览结束后按 Ctrl+C 停止服务。

修改 `magazine.css` 或 `scripts.js` 后，在 `index.html` 中找到对应文件，把链接末尾的 `?v=...` 换成本次更新的新标记，例如本次发布日期和序号。这样再次访问时浏览器会请求新版资源。

发布前用 `git status` 确认改动和新增文件。把照片、音乐或 Markdown 正文与引用它们的页面或 YAML 一起提交，推送到 GitHub Pages 使用的发布分支即可。

## 许可

[MIT License](LICENSE)
