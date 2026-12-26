# ReadCoach 新窗口入口

**新窗口先读这个，再读 `AGENTS.md` + `learning/STATE.md`。**

## 第一句可以这样说

```text
读 readcoach/START-HERE.md 和 readcoach/learning/STATE.md；
网站、音频、页面已经建好，不要重建/部署；
只从 STATE 的“等待/下一步”继续；
收工更新 STATE 和必要日志，再 push。
```

## 读取顺序

1. 本文件 `START-HERE.md`
2. `AGENTS.md`（教学规则、每组流程、收工更新规则）
3. `learning/STATE.md`（当前篇目、到第几组、等用户交什么）
4. 当前篇目的原文（以 `learning/_source/` 的转录为准；需要看网页时再读 `passages/`）

其他文件按需读，不要每次全读：

- 词汇/发音：`learning/VOCAB_REVIEW.md`、`learning/VOCAB_REVIEW_TEMPLATE.md`（反馈版式模板）、`learning/PRONUNCIATION_REVIEW.md`、`learning/CONFUSION_PAIRS.md`
- 做题/错题：`learning/READING_PROGRESS.md`、`learning/READING_ERRORS.md`
- 方法/问答：`learning/READING_METHOD.md`、`learning/QUESTIONS.md`
- 换篇/篇末：`learning/PARAPHRASE.md`、`learning/WRITING_PENDING.md`、`learning/LOGS.md`
- 周复盘/阶段复盘：按需要合并读

## 重要规则

- **网站、音频、页面已经建好**：日常续练不要重建或重新部署；只有新增篇目或改页面时，才按 `AGENTS.md` 的网页同步规则更新。
- 同一台机器直接用本地仓库；换机器先 `git pull --rebase`。
- 不要读旧对话，不要从旧窗口 fork；从 `STATE.md` 的进度接着干。
- 收工更新 `learning/STATE.md` 和必要日志，再 push。
- 仓库是公开的，不要把密码、token、私人信息写进来。


## 跨 Agent 接续的硬规则（2026-12-25）

- GitHub 仓库是唯一大本营 / 事实源；不要依赖旧聊天记录，也不要要求用户重复仓库已记录的偏好、规则或进度。
- 用户提出的长期要求、对流程的纠正、教练承诺的调整和实际执行结果，必须同步写入仓库；规则进 `AGENTS.md`，当前状态进 `learning/STATE.md`，结果进相应日志/词汇文件。
- 词汇判定后必须同时维护星标队列和长期沉淀清单；评分从严，答错/答非所问/语义不准确/不确定均按规则沉淀。
- 每轮词汇复习目标 5–8 个高价值词项；短组与相邻组合理合并，不为凑数保留低价值小组。
- 接手 agent 必须先读 `AGENTS.md` 与 `learning/STATE.md`，以仓库状态为准；聊天内容只作补充，不覆盖仓库中已确认的规则。


## 词汇复习反馈格式（详细固定版）

- 每次词汇复习必须逐项执行 `learning/VOCAB_REVIEW_TEMPLATE.md`，不可自行缩短或改变视觉层级。
- 固定顺序：本轮结果概览 → 逐词判定表 → 星标变化 → 完整词卡 → 下一轮任务。
- 词卡每项必须独立三级标题，并逐行包含七个固定字段：正确意思、简单英文解释、例句/搭配、词根/衍生/词族、记忆钩子、重点辨析、本文语境。
- 五个主要部分使用二级标题；词卡标题使用三级标题；字段标签加粗；关键差异加粗。词卡不准压成一行，重点辨析和本文语境不准无故省略。
- 回复速度通过先快速判定、后批量同步 GitHub 实现，不得通过删减内容实现。
- 方括号英语词表示发音和/或词义不确定，必须同时给 IPA 和中文释义，并记入发音专项。