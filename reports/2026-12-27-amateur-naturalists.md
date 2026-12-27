# Amateur Naturalists · 原卷、网页与自然语音备料

- 更新日期 2026-12-27
- 执行 Agent 为 Codex
- 任务目标为完成 Test 1 · Passage 3 的题前材料，保留已确认的选篇和暂跳安排。

## 实际完成

核对本地第一册扫描 PDF 第 22–26 页（书页 9–13）。导语和 A–H 八段分为 31 组、49 句，组号从导语 G01 开始。题型为 27–33 段落信息匹配、34–36 句子填空（每空不超过两个单词）、37–40 四选一。标准答案据 PDF 第 206 页右栏（书页 194）独立保存，练习网页与原文不载入答案。仅加入本篇材料，未提交原 PDF、整书 OCR 或其他篇目的答案。

## 新增和修改的文件

- 新增 [原文与题目](../learning/_source/amateur-naturalists.md)、[篇目索引](../learning/articles/amateur-naturalists.md)、[日志](../learning/logs/amateur-naturalists.md) 和 learning/keys/amateur-naturalists.md。
- 新增 [朗读网页](../passages/amateur-naturalists.html)、audio/natural/amateur-naturalists/ 下四种声音各 49 个 MP3，以及本报告。
- 更新 [首页](../index.html)、[状态](../learning/STATE.md)、[进度](../learning/READING_PROGRESS.md) 与 [日志索引](../learning/LOGS.md)。

## 发现及解决的问题

- 逐页核对旧 OCR 草稿，恢复跨行断词，统一引号，接回 F 段跨页句。保留扫描件 D 段原拼写 Tenana。将原草稿的 29 组调整为 31 组，使 G 段对引文和 H 段对长句的划分更清楚。
- 首轮语音服务限流，192 个成功。降低并发后补齐其余 4 个，无失败项。
- 远端 main 已记录 Heatwave 暂跳和新篇选定。以该版本建独立分支，未覆盖旧日志、词库或历史回答。

## 验证结果

- 比对 Markdown 与网页的 31 个句组、所有题干、选项和作答说明。14 道题与独立答案题号连续对应，网页不含答案区。
- 196 个音频文件均能用 FFmpeg 解码，文件内容互异，总时长约 27 分钟。用实际 speech.js 进行 DOM 测试，模拟音频播放结束，核对四种声音下逐句、整组、全文和停止操作的请求顺序及文件路径。
- main 未包含前次审计的 tools/check.py。在临时目录采用 2108e05 的检查器和旧篇分离答案结构，叠加本次篇目、当前进度及日志，执行 python -B tools/check.py --base origin/main。另在提交分支检查页面、音频与暂存差异。

## 未解决事项

历史回答保留六处已知路径提示。未逐条人工听审发音，未验证合并后的 GitHub Pages 部署。答案文件在公开仓库可检索，隔离只防止练习时提前展示。

## 当前学习状态与下一步

已备料，等待用户确认索引，精读 0/31 组。未开始答题、计时、讲解或评分。Heatwave 14–26 仍暂跳，William Gilbert 1–13 待做。下一步由教学会话展示本篇索引，确认后从 G01 开始。

## Git 提交追溯

基于 [8495c08](https://github.com/shihao-Amber/readcoach/commit/8495c085f292bc79b0efe05b5c78b742d229e176)，分支 codex/amateur-naturalists，提交标题为 Prepare Amateur Naturalists passage, questions and four natural voices。用 git log -1 --diff-filter=A -- reports/2026-12-27-amateur-naturalists.md 定位实际提交。
