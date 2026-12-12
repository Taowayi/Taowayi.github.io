# 末玉 Moyu · 个人主页

表世界为纯粹克制的**纸墨学术杂志**，点击页脚访问计数器可一键穿越至**里世界（二次元个人主页）**。[访问主页](https://taowayi.github.io/)

## 双世界结构一览

- **表世界（默认 · 学术杂志）**：`首页` / `研究` / `论文`（含 `#publications/all` 全量归档）/ `联系`
- **里世界（点击页脚计数器触发 · 澄空物语二次元空间）**：`澄空扉页`（4 套立绘与文案主题全联动、青春时间线、中英双语每日动漫摘录、盛夏口袋愿望小笺）/ `夏日放映厅`（透明 CD 随身听 + 真实海报番剧墙 + 喜欢的角色画廊 + 拍立得相簿 + B 站磨砂数据卡片）/ `海风邮筒`（4 枚邮票话题明信片 + 带玻璃风铃音效的每日御神签系统）
- **彩蛋与主题**：
  - 右上角头像点击切换日/夜模式（`localStorage` 持久化），里世界同步切换盛夏晴昼微风与夏夜萤火流星氛围。
  - 页脚访问统计数字可切换表/里世界；里世界右下角提供「✦ 返回杂志风」快捷按钮；迷你播放器支持跨页续播，退出里世界时自动暂停。
  - 表/里世界使用两套独立计数器（`@Taowayi-journal-v1` 与 `@Taowayi-dimension-b`），本地 `127.0.0.1` 预览不刷计数，上线后自动从 `0001` 开始计数。

## 改内容时打开哪个文件

| 想改什么 | 文件和位置 |
| --- | --- |
| 表世界首页简介、教育经历、研究兴趣、封面图 | [home.html](contents/pages/home.html) 的 `.world-mag` 区块。封面优先加载 [Claude_YZU.webp](static/assets/img/Claude_YZU.webp)。 |
| 里世界澄空扉页、3 个页签（含青春时间线）、立绘与愿望小笺 | 文案在 [home.html](contents/pages/home.html) 的 `.world-acg` 区块；立绘联动、中英双语每日摘录、风铃御神签与 B 站动态数据见 [astral.js](static/js/astral.js)。 |
| 研究方向、关键词和合作介绍 | [research.html](contents/pages/research.html) |
| 论文页栏目、统计卡片与全量归档 | [publications.html](contents/pages/publications.html)。默认显示前 5 篇，超过 5 篇自动出现「查看全部论文 →」跳转 `#publications/all`。 |
| 夏日放映厅（歌单、番剧海报、喜欢的角色、拍立得相册） | [anime.html](contents/pages/anime.html)。音乐放入 `static/assets/music/`，海报/角色图在 `static/assets/img/anime/`，相册在末尾 `<template id="album-library">` 中增删。 |
| 联系页（表世界学术致信 / 里世界海风邮筒） | [contact.html](contents/pages/contact.html) 分别对应 `.world-mag` 与 `.world-acg`；收件邮箱 Base64 与 4 种话题标签在 [scripts.js](static/js/scripts.js) 的 `initQuestBoard` 中修改。 |
| 导航、页脚、分享预览元信息、资源版本号 | [index.html](index.html) 与 [404.html](404.html) |
| 全部视觉配色、表/里世界样式、字体与响应式 | [magazine.css](static/css/magazine.css) 和 [astral.css](static/css/astral.css) |

## 写一篇随笔

1. 在 [static/essays/](static/essays/) 新建 Markdown 文件（可参考保留的示例文件 [welcome.md](static/essays/welcome.md)）。
2. 在 [essays.yml](contents/essays.yml) 的 `items:` 下取消注释并追加一条记录（支持 `physics`、`code`、`literature`、`philosophy`、`other` 分类，支持 LaTeX 公式与代码高亮，均为按需动态加载）。
3. 暂无正式随笔时，随笔空间自动展示「PREFACE · 卷首留白」默认页。

## 更新会议报告与科普作品

- **论文**：自动从 INSPIRE 作者记录读取并高亮本人姓名（`authorRecid = 2867836`）。
- **会议报告**：编辑 [talks.yml](contents/talks.yml)。
- **科普作品**：编辑 [outreach.yml](contents/outreach.yml) 后，在 [publications.html](contents/pages/publications.html) 取消注释 `outreach-list` 区块即可启用。

## 本地预览与发布

```bash
python -m http.server 8000 --bind 127.0.0.1
```

访问 `http://127.0.0.1:8000/` 预览（本地预览不会触发远程计数器递增）。修改样式或脚本后，同步更新 [index.html](index.html) 中对应的 `?v=...` 版本号，再用 `git status` 检查后推送到 GitHub Pages 发布分支即可。

## 许可

[MIT License](LICENSE)
