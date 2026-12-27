# 阅读路线图第 4–6 篇预备与每日交接

- 更新日期为 2026-12-27，执行 Agent 为 Codex。
- 任务目标是提前准备当前篇之后的三篇材料，减少换篇等待和用户转发次数。

## 实际完成事项

在原有任务上把每 15 分钟检查改为每天北京时间 19 点检查一次。按当前选篇和路线图顺序预备三篇，按批交接。选篇、确认索引和开始精读仍由用户决定。

| 顺序 | 篇目 | 扫描 PDF 页 | 句组 | 句子 | 题号 | 朗读 |
|---|---|---|---|---|---|---|
| 4 | [Learning by Examples](../learning/articles/learning-by-examples.md) | 41–44 | 24 | 30 | 1–13 | [网页](../passages/learning-by-examples.html) |
| 5 | [Being Left-handed in a Right-handed World](../learning/articles/being-left-handed.md) | 31–35 | 33 | 62 | 14–26 | [网页](../passages/being-left-handed.html) |
| 6 | [Optimism and Health](../learning/articles/optimism-and-health.md) | 104–107 | 26 | 41 | 14–26 | [网页](../passages/optimism-and-health.html) |

## 新增和修改的文件

- 新增[无答案总索引](../learning/READY-04-06.md)，三篇分别在 learning 下的 _source、articles、logs、keys 目录保存原文与题目、索引、日志和独立答案。新增三个朗读页及 audio/natural 下的四种语音。
- 更新 [首页](../index.html)、[日志清单](../learning/LOGS.md)、[交接规则](../AGENTS.md)、[入口](../START-HERE.md)、assets/speech.js 和 tools/natural-audio.cjs。未上传整本教材、聊天内容或设备配置。

## 发现及解决的问题

- 对照扫描纠正 OCR 误字和断词，恢复摘要题的空位和词框。Test 7 的选项 I 被识别为数字 1，已纠正。原版选项从 F 跳到 H，保留原样并提示。Test 2 判断题按该页印刷的 YES / NO / NOT GIVEN 整理。
- 朗读和生成工具同步修正姓名中间缩写断句，保留 Michael C. Corballis 的完整读法。旧篇的分句数未变。

## 验证结果

对照 PDF 共 13 页原卷和 3 页答案区。三个网页与转录的正文、题干和选项一致，39 道题对应 39 个答案。网页不载入答案。已核对本机自动化为启用状态。

语音服务首轮限流，单路重试补齐 3 个文件。四种声音各 133 句，532 个 MP3 内容互异，FFmpeg 全量解码成功，合计约 75 分钟。用网页实际朗读脚本和模拟播放器检查单句、整组、全文、停止和每个文件路径，并复测当前篇。

当前基线未含 tools/check.py。在临时目录复用 2108e05 的检查器和旧篇资料结构，叠加本次材料执行检查，通过并保留 6 条历史归档链接提示。另在实际分支验证 Markdown、网页、题号、链接和 Git 差异。

## 未解决事项

每日检查依赖绑定设备和应用运行。预备材料在分支中可读，未自动合并或验证线上部署。公开仓库中独立存放的答案可被主动检索。未逐句人工听审。

## 当前学习状态与下一步任务

保留 Amateur Naturalists 精读 0/31 组、等待确认索引的状态和此前暂跳记录。未改动 STATE、成绩或词汇清单。换篇时由教学会话从总索引取对应篇目，不要求用户转贴材料。

## Git 追溯

本批从 [PR #2 的 74e6053](https://github.com/shihao-Amber/readcoach/commit/74e60530675018a962cb7a176d7a3f6ad1d82624) 分出，分支为 codex/reading-ahead-04-06。用 `git log -1 --diff-filter=A -- reports/2026-12-27-reading-ahead.md` 定位本次提交。
