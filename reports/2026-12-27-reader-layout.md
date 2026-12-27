# 精读排版与浏览器阅读入口

- 更新日期为 2026-12-27，执行 Agent 为 Codex。
- 任务目标是区分英文与音标的视觉层级，让学习者打开文章即可阅读。

## 实际完成事项与修改的文件

更新 AGENTS.md、START-HERE.md 和 learning/STATE.md 的精读显示规则。调整 assets/style.css 及 passages 下七个 HTML 页面，新增本报告。

## 发现及解决的问题

长英文与整句 IPA 同时用大标题时过于拥挤。教学窗口改为英文三级标题搭配常规字重的 IPA，长音标在停顿处分行。此版取代上次显示规则。

浏览器原先把信息表和考试说明都放在原文之前。现将它们收进“题型与说明”，保留原文、题目和朗读入口。控制栏在窄屏上分两行。标准浏览器设置下正文默认桌面 24 像素，窄屏 22 像素，保留五档字号。

## 验证结果

- 已回读教学窗口，核实第 1 组按新样式重排。本机 Chrome 窗口标题已核对为 Amateur Naturalists。
- Chrome 测试 7 篇 × 3 种宽度（320、390、1000 像素）× 5 档字号，无横向溢出。展开说明也未见横向溢出。
- 七篇正文和题目比对无变化。当前篇与后续三篇的四种声音均通过朗读路径模拟测试。

## 未解决事项

当前入口是电脑上的本地网页。尚未合并分支或验证 GitHub Pages 发布。聊天客户端决定实际字体大小。

## 当前学习状态与下一步任务

Amateur Naturalists 导语 G01 已发，仍等中文理解，已完成 0/31 组。未评分或切换句组。下次按同一版式接续。

## Git 提交

基于 [5e2b848](https://github.com/shihao-Amber/readcoach/commit/5e2b84809006bc94b8fd192f4aacbe53715635b0)，随 [PR #3](https://github.com/shihao-Amber/readcoach/pull/3) 更新。通过 `git log -1 --diff-filter=A -- reports/2026-12-27-reader-layout.md` 定位本次提交。
