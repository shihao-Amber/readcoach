# ReadCoach 初始化与独立迁移验收

- 更新日期 2026-12-27（本机 UTC+8）
- 执行 Agent 为 Codex
- 任务目标为核实迁移、保护原答、隔离答案并建立跨会话维护流程。
- 验收结论为有条件通过。已迁移的可比最终回复无缩水证据，迁移范围有遗漏，无法证明全部历史对话完整。

## 实际完成与证据

对比 [迁移提交](https://github.com/shihao-Amber/readcoach/commit/364b9e2934b68dd6f570a5d30c45688343cb6ebe) 与父提交 a4fff48，涉及 25 个文件。再比对 [main 基线](https://github.com/shihao-Amber/readcoach/commit/a1d9ae3cc9efc6f0a2458664a07915f07bd54dcf)，其后仅增加 detour 发音。保留 [原迁移报告](../learning/HISTORY_MIGRATION.md) 作为当时快照。

本地只比较报告指定两份 DSH 会话的实际用户文本与最终文本。主会话现有 204 个用户回合，较迁移时多 U204。早期会话 57 条用户文本与主会话开头全部相同。按 U 编号分段，统一换行、去外部空白和档案分隔线后比较，保留正文内部格式。

- 迁移新增 10 份含 172 个不同 U 编号。172 份用户文本匹配，170 份最终回复逐字匹配。U48、U76 原档注明没有单独助手文本，本次也未取到独立最终文本。另有迁移前已存在的 Heatwave 第 8 轮。
- 原 203 回合有 31 个未按 U 编号入档。补入 U56–57 写作、U89 首组、U160 与 U177 精读任务，另补迁移后 U204 发音。其余 26 个为 U1–12、U88、U90–91、U155–159、U198–203，涉及工程、切篇、流程、重复材料、复习入口和迁移请求。未逐条补录，例如 U159 的全文与题目已有转录，不能把转录称为原回复。未上传会话文件。
- [现有索引](../learning/answers/README.md) 共 15 份，178 个不同 U 编号，176 条最终文本匹配，另两处保留原说明。原 11 份回答未改。日志与归档中既有词卡重叠保留，未发现整份相同正文或重复 U 编号。
- How to spot a liar?、William Gilbert、Heatwave 分别有 21、26、24 组。按网页组号拼接并规范空白、引号和斜体后与转录一致。三篇各 13 题，含多选范围。首篇 8/13，错题档案为 Q1、3、7、10、11。另两篇共 26 题待做。原报告 27+25+8 轮为历史统计，不能用回合数直接证明轮数或覆盖率。
- 题库 141 个不同词项均在沉淀段可找到，27 个星标无重复且均在题库。Heatwave 第 8 轮 7 项、通过 2 项、5 张词卡符合七字段顺序。旧回答沿用历史格式，未追溯改写。第 6–8 轮沉淀明细与累计清单存在重复展示，不重复计数。

## 发现及解决的问题

- 同机跳过远端、默认全读、旧短词卡说明冲突，统一为先获取远端、L0–L4 分层和现行模板。强制每次更新同提交附报告。
- 两个页面误示第 1 组，已纠正。William Gilbert 干扰项说明移入折叠区。三篇 Markdown 答案单存 keys，旧网页仍含折叠答案，禁止教学 Agent 提前读取。公开存储只能减少误读，不能防止主动查看。
- 三份状态采用相同阶段文字。建立旧篇组界索引与新篇备料命令，学习进度未推进。

## 新增和修改的文件

新增 WORKFLOW.md、learning/GROUPS.md、tools/prepare.py、tools/check.py、本报告、learning/keys/ 下三篇同名答案，以及 learning/answers/ 下 2026-12-18-how-to-spot-a-liar-tasks.md、2026-12-21-william-gilbert-tasks.md、2026-12-25-the-2003-heatwave-tasks.md、2026-12-26-pronunciation-detour.md。

修改 .gitignore、AGENTS.md、README.md、START-HERE.md、learning/STATE.md、learning/READING_PROGRESS.md、learning/VOCAB_REVIEW.md、learning/answers/README.md，以及 learning/_source/、learning/logs/、passages/ 各三篇文件。

## 验证结果

- Python 标准库检查覆盖 Markdown 表格、围栏、相对链接、归档属性与重复、词卡、状态、组界、题号和答案。基线模式还检查新增报告及原答保护。六条历史失效链接保留告警，见 [索引说明](../learning/answers/README.md)。U89 两行 Markdown 硬换行保留原始双空格。
- 三份转录与答案重新拼接后与基线一致（忽略外部空白及换行编码）。临时样例验证四文件生成、组号、答案隔离、拒绝覆盖、缺答案、错号和残缺词卡。无测试文章进入仓库。
- 可从仓库根目录作为 Obsidian Vault 打开。未进行客户端渲染、插件、音频播放、外链可用性或扫描书逐页校验。脚本为本地检查，未设置远端分支保护。

## 未解决事项

Heatwave 第 1–7 轮缺另一工具的完整回复，不能据日志还原。第 8 轮无独立会话副本可比。轮次明确对应到原第 13 组，原第 14–24 组的词汇覆盖待核。两篇旧结构复盘和两篇未登记写作见原报告。历史六个相对路径中有仓库外资源。未核验两份指定会话之外是否还有其他来源。

## 当前学习状态与下一步

按 [STATE](../learning/STATE.md) 等待 Heatwave 14–26，建议 20 分钟，收答案、定位、用时、卡题与改题后再诊断。William Gilbert 1–13 待做，篇末写作延后。后续如取得其他会话导出再逐条核实，勿补造缺失文本。

## Git 提交追溯

基线 a1d9ae3cc9efc6f0a2458664a07915f07bd54dcf。提交标题为 Audit ReadCoach migration and establish layered learning workflows。运行 git log -1 --diff-filter=A -- reports/2026-12-27-initial-audit.md 可定位包含报告的提交，git show --stat 查看完整清单。
