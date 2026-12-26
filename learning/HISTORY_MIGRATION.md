# ReadCoach 历史资料迁移报告

- 迁移日期：2026-12-26
- 事实源：<https://github.com/shihao-Amber/readcoach>
- 迁移目标：把可访问的历史对话与学习记录补进仓库，使任何 Agent 只读仓库就能恢复进度、长期要求、已学内容和下一步。

## 1. 实际检查了哪些资料

### 1.1 DeepSeek 历史会话

检查了本机 DSH 会话目录（`~/.dsh/sessions/`）中的会话文件，定位到：

- **主会话 `session-26c65892-fc50-4eb9-b925-35b5270f89dc`**：203 条实际用户消息；时间覆盖 2026-12-14 至 2026-12-26；包含 How to spot a liar?、William Gilbert、The 2003 Heatwave、词汇复习、方法讨论、网站需求和长期要求。
- **会话 `session-75a3dd7c-74a8-45d2-a0ad-229a404e33f7`**：57 条实际用户消息；前 57 条用户文本与主会话 U1–U57 逐条一致，属于早期重复会话；未重复迁移。
- 其他 DSH 会话中，只有个别会话在系统提示或项目清单里出现 `readcoach` 字样，未发现额外的 ReadCoach 教学正文。

### 1.2 仓库文件

已逐项阅读/核对：

- `START-HERE.md`、`AGENTS.md`、`README.md`
- `learning/STATE.md`、`learning/LOGS.md`、`learning/READING_PROGRESS.md`、`learning/READING_ERRORS.md`、`learning/PARAPHRASE.md`
- `learning/VOCAB_REVIEW.md`、`learning/VOCAB_REVIEW_TEMPLATE.md`
- `learning/PRONUNCIATION_REVIEW.md`、`learning/CONFUSION_PAIRS.md`
- `learning/READING_METHOD.md`、`learning/QUESTIONS.md`、`learning/WRITING_PENDING.md`
- `learning/logs/_TEMPLATE.md`、三篇原文 `learning/_source/`
- `learning/answers/_TEMPLATE.md`、`learning/answers/README.md` 及已归档回答
- 三个 `passages/*.html`、`index.html`、`sediment-quiz.html`、`assets/sediment-data.js`、`assets/sediment-details.js`
- `git` 历史与各会话的时间、用户消息、助手最终文本

### 1.3 不可访问的资料

- The 2003 Heatwave 的词汇复习第 1–7 轮是在另一个 Agent 工具中完成的；本机没有其完整对话记录，只有仓库中的词表、判定、日志和 `learning/answers/` 中已归档的第 8 轮完整回答。
- 篇末写作（William Gilbert、The 2003 Heatwave）在历史会话中未见任务登记；未凭空补写。
- How to spot a liar? 和 William Gilbert 的精读发生在“整篇结构复盘”要求提出之前，历史中没有对应结构复盘；未补造。

## 2. 找到的数量

| 项目 | 数量 |
|---|---:|
| 阅读文章 | 3 篇 |
| 精读句组 | 71 组（21 + 26 + 24） |
| 完整回答归档 | 11 份（本次新建 10 份；原有第 8 轮 1 份未重复迁移） |
| 常规词汇复习轮次 | 60 轮（How to spot 27 + William Gilbert 25 + The 2003 Heatwave 8） |
| 早期混合词汇回顾 | 1 次（How to spot，U25–U29，未计入 60 轮） |
| 已完成题目 | 13 题（How to spot 1–13，8/13） |
| 待做题目 | 26 题（William Gilbert 1–13、The 2003 Heatwave 14–26） |

说明：The 2003 Heatwave 词汇复习 8 轮已在仓库中记录，但第 1–7 轮没有完整助手原文；本报告不把“有轮次记录”写成“有完整回答原文”。

## 3. 已成功迁移的完整回答

| 日期 | 主题 | 文件 |
|---|---|---|
| 2026-12-18 | How to spot a liar? 精读 | [2026-12-18-how-to-spot-a-liar-reading.md](answers/2026-12-18-how-to-spot-a-liar-reading.md) |
| 2026-12-18 | How to spot a liar? 题目 1–13 | [2026-12-18-how-to-spot-a-liar-questions.md](answers/2026-12-18-how-to-spot-a-liar-questions.md) |
| 2026-12-20 | How to spot a liar? 词汇复习 | [2026-12-20-how-to-spot-a-liar-vocabulary-review.md](answers/2026-12-20-how-to-spot-a-liar-vocabulary-review.md) |
| 2026-12-22 | William Gilbert 精读 | [2026-12-22-william-gilbert-reading.md](answers/2026-12-22-william-gilbert-reading.md) |
| 2026-12-23 | William Gilbert 词汇复习 | [2026-12-23-william-gilbert-vocabulary-review.md](answers/2026-12-23-william-gilbert-vocabulary-review.md) |
| 2026-12-25 | The 2003 Heatwave 精读 | [2026-12-25-the-2003-heatwave-reading.md](answers/2026-12-25-the-2003-heatwave-reading.md) |
| 2026-12-25 | The 2003 Heatwave 结构复盘 | [2026-12-25-the-2003-heatwave-structure.md](answers/2026-12-25-the-2003-heatwave-structure.md) |
| 2026-12-25 | 阅读方法与学习问答库 | [2026-12-25-reading-method-and-question-base.md](answers/2026-12-25-reading-method-and-question-base.md) |
| 2026-12-25 | 词卡、翻译顺序与学习日志要求 | [2026-12-25-learning-requirements-and-logging.md](answers/2026-12-25-learning-requirements-and-logging.md) |
| 2026-12-25 | 发音专项 archive / advance | [2026-12-25-pronunciation-archive-advance.md](answers/2026-12-25-pronunciation-archive-advance.md) |
| 2026-12-26 | The 2003 Heatwave 词汇复习第 8 轮 | [2026-12-26-the-2003-heatwave-vocabulary-round-08.md](answers/2026-12-26-the-2003-heatwave-vocabulary-round-08.md) |

迁移方式：按主会话的用户回合范围提取，保留用户原译/原答和助手最终文本；不把内部推理、工具调用或系统提示放入归档。每份文件含 YAML frontmatter、来源会话 ID 和回合范围。原始语音转写中的错字保留，未润色。

## 4. 已存在、没有重复写入的内容

- 三篇 `learning/_source/` 原文、`passages/*.html` 页面、音频、题目和答案。
- `VOCAB_REVIEW.md` 中的词表、星标/沉淀记录。
- `PRONUNCIATION_REVIEW.md`、`CONFUSION_PAIRS.md` 中的已有专项记录。
- `learning/logs/the-2003-heatwave.md` 中的结构复盘和词汇复习第 1–8 轮记录。
- `learning/answers/2026-12-26-the-2003-heatwave-vocabulary-round-08.md` 已存在，不重复迁移。
- 网站、自然音频、路线图和答题页面不重建、不部署。

## 5. 缺失与未恢复

1. The 2003 Heatwave 词汇复习第 1–7 轮的完整助手回答（另一个 Agent 工具），只保留仓库里的判定、词表和日志摘要。
2. William Gilbert、The 2003 Heatwave 的篇末写作任务登记；历史会话未生成，未凭空编造。
3. How to spot a liar?、William Gilbert 的整篇结构复盘；该流程当时尚未提出。
4. William Gilbert 题目 1–13、The 2003 Heatwave 题目 14–26 的作答、判分和错题（用户已明确下次做）。
5. How to spot a liar? 的完整实际用时（历史未提供）。

## 6. 发现的仓库冲突与过期状态

| 冲突/问题 | 处理 |
|---|---|
| `STATE.md` 和 `READING_PROGRESS.md` 仍写“P2 词汇复习进行中/第 1 组待答”，但顶部已知第 1–8 轮完成 | 改为“第 1–8 轮完成；题目 14–26 待做”，历史轮次留在 P2 日志 |
| `STATE.md` 的“本题精读进度”用了 A–G、24–26 组，对应的是 William Gilbert 的 26 组，不是 The 2003 Heatwave 的 24 组 | 改为 The 2003 Heatwave 全篇 24 组已完成；题目 14–26 待做 |
| `LOGS.md` 中 How to spot、William Gilbert 日志缺链接 | 新建两份日志并补索引 |
| `learning/answers/` 只有第 8 轮一份完整回答，缺少此前完整回答 | 补 10 份（含题目、词汇、结构、方法、要求、发音） |
| 旧规则文本多处写“六栏/六项”，但 2026-12-26 新规则明确“七字段（含本文语境）” | 以最新规则为准，统一当前规则文档为七字段；历史归档保留原格式 |
| `STATE.md` 与 `READING_PROGRESS.md` 中旧轮次状态造成当前进度冲突 | 重写为当前单页状态，历史过程保留在日志 |
| `READING_PROGRESS.md` 记 How to spot 题目日期为 2026-12-20；主会话时间戳显示题目反馈在 2026-12-18（本地时间） | 保留现有仓库日期，不改写历史；本报告标记日期口径差异 |

## 7. 本次修改/新建的文件

### 新建

- `learning/answers/` 下 10 份完整回答（见上表）
- `learning/logs/how-to-spot-a-liar.md`
- `learning/logs/william-gilbert.md`
- `learning/HISTORY_MIGRATION.md`

### 更新

- `learning/STATE.md`
- `learning/READING_PROGRESS.md`
- `learning/LOGS.md`
- `learning/logs/the-2003-heatwave.md`
- `learning/answers/README.md`
- `learning/PRONUNCIATION_REVIEW.md`（补 `psychology`）
- `learning/READING_METHOD.md`、`learning/QUESTIONS.md`（旧六栏表述统一到七字段）
- `AGENTS.md`、`README.md`（旧六栏表述统一到七字段）
- `learning/WRITING_PENDING.md`（登记 William Gilbert / The 2003 Heatwave 写作任务缺失）
- `START-HERE.md`（加历史迁移报告入口）

## 8. 当前学习进度与下一步

- 当前篇目：9分达人 1 · Test 1 · Passage 2《The 2003 Heatwave》。
- 已完成：24 组精读、整篇结构复盘、词汇复习第 1–8 轮。
- 当前 ⭐：27 项（P2 新增）；沉淀词题库 141 个。
- 下一步：**题目 14–26**（建议限时 20 分钟）；提交答案、每题定位句、用时、卡住题号、改过的题号。
- 之后：按六栏诊断 → 同义替换 → 错因归类 → 补 P2 学习日志判分部分。
- 旧篇待办：William Gilbert 题目 1–13；How to spot a liar? 篇末写作；William Gilbert/The 2003 Heatwave 写作任务登记待补。

## 9. 验证说明

- 本报告中的“完成迁移”只指上述完整回答已写入仓库并提交；不代表未做的题目或不可访问的另一个 Agent 历史已经恢复。
- 迁移文件来源、回合范围和缺口已写入各自 frontmatter/正文及本报告；后续 Agent 不应把缺失内容当作已恢复。
