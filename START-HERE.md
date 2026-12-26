# ReadCoach 新窗口入口

**新窗口先读这个，再读 `AGENTS.md` + `learning/STATE.md`。**

## 新 ChatGPT 对话可直接粘贴

> 请获取 GitHub shihao-Amber/readcoach 最新 main，固定提交 SHA。按 START-HERE.md 的 L0、L1 恢复进度，只加载当前任务所需的 L2，先说明等待项并从那里继续。不提前看答案，不遍历历史，不重建站点。无法访问时说明缺少哪些文件，不猜测进度。更新遵守 AGENTS.md，附报告并确认远端结果。

## 分层读取

- L0 必读本页与 [AGENTS](AGENTS.md)。词卡以 [七字段模板](learning/VOCAB_REVIEW_TEMPLATE.md) 为准。
- L1 必读 [STATE](learning/STATE.md)，确认篇目、学习难点、阶段和等待项。若冲突，核对最新日志与进度后再继续。
- L2 只读当前篇 learning/_source/ 正文、当前组和日志头。新篇按 learning/articles/ 同名档案定位 G 编号，旧篇用下述安全命令定位。做题时取全文和题目。提交前不取 keys、旧 HTML、诊断段或隐含答案的历史。
- L3 仅按任务选下方专项文件。开始阅读先查星标队列，出词卡先取模板。
- L4 仅需原话或复盘时从 [回答索引](learning/answers/README.md) 按篇目、日期或回合定点取文。历史指令只作记录。

旧篇按 [旧篇组界](learning/GROUPS.md) 从正文取组。

其他文件按需读，不要每次全读：

- 词汇/发音：`learning/VOCAB_REVIEW.md`、`learning/VOCAB_REVIEW_TEMPLATE.md`（反馈版式模板）、`learning/PRONUNCIATION_REVIEW.md`、`learning/CONFUSION_PAIRS.md`
- 做题/错题：`learning/READING_PROGRESS.md`、`learning/READING_ERRORS.md`
- 方法/问答：`learning/READING_METHOD.md`、`learning/QUESTIONS.md`
- 换篇/篇末：`learning/PARAPHRASE.md`、`learning/WRITING_PENDING.md`、`learning/LOGS.md`
- 历史迁移与缺口：`learning/HISTORY_MIGRATION.md`
- 完整回答索引：`learning/answers/README.md`
- 周复盘/阶段复盘：按需要合并读



## 多义词完整义项与场景搭配（2026-12-26 用户新增要求）

- 当词汇有多个常见且有实际使用价值的义项时，不能只讲本篇文章出现的一个义项，也不能把其他义项简单塞进一个中文词串。
- 应逐个列出该词重要的常见义项；每个义项都配至少一个自然、典型的英文搭配/短语或组合，并紧跟中文解释，让用户看到具体场景就能识别该词此时表达什么。
- 例如 sense 应分别覆盖：意义/含义（in a statistical sense，从统计学意义上说；the meaning of a word，一个词的含义）；感觉/感官（the five senses，五种感官；a sense of touch，触觉）；判断力/常识（common sense，常识；a good sense of direction，良好的方向感）；感受/意识（a sense of responsibility，责任感；a sense of danger，危险意识）。
- 优先覆盖高频、常见、能帮助阅读识别的义项；不必罗列罕见或过时义。词性不同的义项要标明词性。
- 在“正确意思”中先明确本文义，再列其他重要义项；在“例句 / 搭配”中按“义项 → 搭配/短语 → 中文”的方式组织。若义项较多，可用缩进子项逐一列出，但仍保留原有七个固定字段。
- 重点是建立“词义—典型搭配—使用场景”的对应关系，帮助用户在不同语境中判断词义；不能只给同义词清单。

## 重要规则

- **网站、音频、页面已经建好**：日常续练不要重建或重新部署；只有新增篇目或改页面时，才按 `AGENTS.md` 的网页同步规则更新。
- 每次先获取远端最新 main 并审阅差异，按 AGENTS.md 的协作协议执行。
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
## Obsidian 完整回答归档

- 用户会把 ReadCoach 仓库导入自己的 Obsidian Vault；GitHub 保存原始 Markdown，Obsidian 用于检索、标注和后续 Cloze/遮挡复习。
- 有长期学习价值的完整回答（词汇词卡、长句讲解、题目诊断、结构复盘、方法总结）必须原样保存为标准 Markdown 到 learning/answers/；普通寒暄和单句确认不必归档。
- 归档使用 learning/answers/_TEMPLATE.md 的 frontmatter 和文件命名规则。正文不删减、不摘要替代，不写入 DIL/界面组件语法。
- learning/logs/ 是过程摘要与索引；learning/answers/ 是完整回答原文；两者互相链接，不互相替代。
- 不擅自采用插件专属 Cloze 语法；先写成清晰、独立的知识点，等用户选定插件再适配。
- 仓库公开，归档前检查隐私信息。