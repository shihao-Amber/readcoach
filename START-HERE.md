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

- 词汇/发音：`learning/VOCAB_REVIEW.md`、`learning/PRONUNCIATION_REVIEW.md`、`learning/CONFUSION_PAIRS.md`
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
