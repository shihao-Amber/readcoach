# 精读大字与朗读入口修正

- 更新日期为 2026-12-27，执行 Agent 为 Codex。
- 任务目标是让学习者直接在对话里看清原句和音标，不再误入代码页。

## 实际完成事项与修改的文件

- [AGENTS.md](../AGENTS.md) 和 [START-HERE.md](../START-HERE.md) 规定每句原文用二级标题，每句 IPA 用三级标题，不主动附网页或仓库链接。已在原教学对话中重排导语 G01。
- [共享样式](../assets/style.css) 和 passages 目录下七个页面调整字号、左对齐、段落标记与句组播放按钮，增加超大档。默认正文在桌面为 26 像素，窄屏为 23 像素，允许手动选择五档。
- 更新[首页](../index.html)、[当前状态](../learning/STATE.md)、[进度](../learning/READING_PROGRESS.md)、[日志索引](../learning/LOGS.md)和[本篇日志](../learning/logs/amateur-naturalists.md)。新增本报告。

## 发现及解决的问题

仓库文件链接展示 HTML 源码。学习者在教学窗口直接阅读正文，只有明确需要网页时才提供已验证的阅读入口。段落标签移到句组上方，避免与较长的段名及组号挤在同一栏。

## 验证结果

回读确认教学窗口的原句与音标已按新格式显示，未附链接。Chrome 测试覆盖七页、390 和 1100 像素两种宽度及五档字号，共 70 种组合，均无横向溢出。逐页比对正文与题目未变。当前篇和三篇预备材料的模拟播放路径检查通过。

## 未解决事项

ChatGPT 的实际字号取决于客户端。仓库修改仍待合并，GitHub Pages 尚未验证上线。本地网页可直接在浏览器中打开。

## 当前学习状态与下一步任务

据已发生的教学记录，Amateur Naturalists 已发导语第 1 组，仍等待中文理解，完成 0/31 组。未评分、未进入下一组，未改词库和历史回答。

## Git 提交

基于 [f6ee6a1](https://github.com/shihao-Amber/readcoach/commit/f6ee6a12e361ab65d031697360e8564ecad43196)，随 [PR #3](https://github.com/shihao-Amber/readcoach/pull/3) 更新。可用 `git log -1 --diff-filter=A -- reports/2026-12-27-reading-display.md` 查找本次提交。
