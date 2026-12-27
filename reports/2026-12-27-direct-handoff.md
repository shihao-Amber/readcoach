# ReadCoach 换篇交接

- 更新日期为 2026-12-27，执行 Agent 为 Codex。
- 任务目标是让用户在学习窗口选篇一次，由 Codex 与 ChatGPT 直接交接。

## 实际完成事项与新增和修改的文件

更新 [协作规范](../AGENTS.md) 和 [新窗口入口](../START-HERE.md)，新增本报告。

已将 [本篇索引](../learning/articles/amateur-naturalists.md) 和无答案原文入口回传到指定学习对话。本机每 15 分钟检查一次新选篇，已有交接不重复发送。

## 发现及解决的问题

原先仅查 main 会漏掉待合并的备课资料。现在同时核对相关 PR，按固定提交读取本篇，保留最新学习状态。

## 验证结果

回读确认 ChatGPT 已展示索引并等待确认。本机任务状态已核对为启用。

## 未解决事项

下一篇的定时触发尚待实测。本机休眠、应用关闭或连接失效时可能延迟。新对话不自动继承绑定。

## 当前学习状态与下一步任务

Amateur Naturalists 为 0/31 组，等待用户确认，未教学、未评分。Heatwave 第 14–26 题仍暂跳。后续只在出现明确新选篇时交接。

## Git 追溯

基于 [7753f9f](https://github.com/shihao-Amber/readcoach/commit/7753f9fffe8a2f3b13f65335813eb996ccfac040)，随 [PR #2](https://github.com/shihao-Amber/readcoach/pull/2) 提交。可用 `git log -1 --diff-filter=A -- reports/2026-12-27-direct-handoff.md` 定位报告提交。
