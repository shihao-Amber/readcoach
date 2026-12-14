# ReadCoach

雅思阅读精读训练台。教材：《9分达人雅思阅读真题还原及解析 1》（王毅 编著，中国对外翻译出版公司，2011）。

纯静态站，无构建步骤：`index.html` + `passages/*.html` + `assets/style.css`，直接由 GitHub Pages 托管。

## 结构

```
index.html                     路线图（21 篇 + 训练闭环 + 错误分类 A–F）
passages/
  how-to-spot-a-liar.html      Test 2 P1 · 心理与行为 · 1–13
  william-gilbert.html         Test 1 P1 · 科学史 · 1–13
assets/style.css               样式
```

## 每篇页面的固定栏目

1. 索引表：题号范围、题型组合、答案来源页（原书页 + PDF 页）
2. 原文：按段排列，段落字母/编号与书一致
3. 题目：全部题干与选项
4. 答案与定位：默认折叠，点开才看
5. 精读进度 / 核心词：随练习推进补充

## 加一篇新文章

1. 在 `passages/` 复制现有页面，改标题、索引表、原文、题目、答案；
2. 把新页面加进 `index.html` 的「已备料的篇目」卡片和路线图对应行的链接；
3. 本地直接双击 `index.html` 就能看，不需要起服务器。

## 进度记录

长期记录放在另一个目录（不进这个仓库）：`learning/READING_PROGRESS.md`、`READING_ERRORS.md`、`PARAPHRASE.md`。

## 两台机器怎么同步

这个仓库同时装三样东西：网站、教练规则（`AGENTS.md`）、学习进度（`learning/`）。换机器不丢上下文靠的是它们，不靠聊天记录。

- 开工前：`git pull --rebase`，然后按 `AGENTS.md` 的顺序读 `learning/STATE.md` → `READING_PROGRESS.md` → `READING_ERRORS.md` → `PARAPHRASE.md`。
- 收工后：更新 `learning/STATE.md`（写到「下一句该干什么」）和进度记录，`git add -A && git commit -m "..." && git push`。
- 只在一边改同一文件；两边都改了就先 `git pull --rebase`，冲突在网页文件上时以最新一遍内容为准重生成。
- 网页内容同步：新篇目加 `passages/xxx.html`，并在 `index.html` 的路线图改状态。

## 版权

原文与题目版权归原出版方及雅思官方所有。本站仅作个人学习记录，不用于商业分发。
