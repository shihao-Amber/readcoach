# ReadCoach 工程流程

先按 [协作协议](AGENTS.md) 核对最新 main。Codex 处理材料与检查，ChatGPT 在用户开始后教学。公开仓库仅提交可公开材料，inbox 是忽略区。Obsidian 将仓库根目录作为 Vault 打开，保留相对路径，复习从 [STATE](learning/STATE.md) 开始。勿同步本机配置、私人批注及密钥。

## 新文章

1. 原件留在 inbox。逐页核对扫描页、来源、段号、题号、选项、空格、限制词和答案页。只纠正有原件支持的 OCR 错漏、页眉页脚和换行。存疑处登记并暂停发布。按原段、完整句和逻辑划组，通常一至两句，长句独立，保留段标。不得生成翻译、词卡或诊断。
2. Codex 将校对稿写成以下 UTF-8 结构。空行标记组界，题目和答案每项行首为同一编号或连续范围。保留题型说明与选项。按原件核对各组拼接后的完整正文和题序。

~~~markdown
# 篇名
书名、Test、Passage、页码与答案来源页

## Passage
**A** 第一组原文。

第二组原文。

## Questions
1 题干

## Answer key
1 原书答案
~~~

3. 在根目录运行 python -B tools/prepare.py example-slug inbox/reviewed.md。生成同名 learning/_source/、keys/、articles/、logs/ 四份文件，拒绝覆盖。档案含新会话提示词。人工补完日志来源、网页和限时，未知项标待核。登记 [日志索引](learning/LOGS.md) 和 [进度](learning/READING_PROGRESS.md) 的待学区。按 README 同步网页、路线图与自然语音，核对组号、播放和题目。新网页不得嵌入答案或解析。旧页面折叠不等于访问控制。
4. 备料不切换当前篇。用户确认换篇后，将 STATE 当前篇目与进度当前篇目写成《篇名》，材料、首个日志路径与网页指向新篇。STATE 的“当前阶段”、进度的“阶段”和日志的“状态”三行共用相同文字；“等待用户”和“下一步”写明具体动作。题前只取正文题目，交卷后才取 keys 下同名文件，按原规则判题。
5. 逐轮记录用户原答、结果、等待项和双向索引。按 [模板](learning/answers/_TEMPLATE.md) 存完整回答，词汇轮 type 用 vocabulary-review。先交付再同步。修订只追加说明与链接。

## 每次更新的报告与验证

所有 Agent 新建 reports/YYYY-MM-DD-主题.md，同日同题加序号。依次写明更新日期、执行 Agent、任务目标、实际完成、新增与修改文件、发现及解决的问题、验证结果、未解决事项、当前学习状态、下一步、Git 提交。写入基线 SHA、唯一提交标题及查找命令，避免提交自引用。最终回复附远端链接。学习日志单独写。

使用 Python 3.10+ 标准库。先运行 python -B tools/check.py，复核历史链接警告、标题层级、表格渲染、词卡内容、答案隔离和隐私。逐项 git add，核对 git status --short 和 git diff --cached，确保没有遗漏或夹带未暂存工作。运行 python -B tools/check.py --base origin/main 和 git diff --cached --check。提交后用同一基线复验，普通推送并从 GitHub 核实报告。无写权时明确标为待同步。

检查器针对本仓库的 Markdown 子集，检查相对链接、围栏、归档属性、重复正文与回合、七字段顺序、当前状态、题号、旧篇网页组界和新篇档案。--base 另外要求新报告并保护既有回答。不能代替 OCR 校对、语义审查、完整 YAML 解析或 Obsidian 客户端实测。

## 第一册本地扫描练习

原件与整书转录仅保存在本地，不要提交整本教材、OCR 文本、逐篇扫描、答案包或临时文件。标准扫描版 229 页，页码从封面起算。需要 Python 3.10+ 与 pypdf（本次为 7.4.1）。将自己的原件放在 library/reading-1.pdf，运行 python -B tools/split_book.py。脚本核对文件摘要，只拆分已核实的版本，目标为 inbox/ReadCoach-1/scans/，遇重名拒绝覆盖。它仅生成练习 PDF，不执行 OCR。其他版本必须先复核页码。

本机另有 inbox/ReadCoach-1/index.html 与 开始学习.md。新对话只附单篇 scans/ 原卷及 chat/ 学习稿。不要给教学 Agent 整书或 private/。附录三篇未附书内答案。首次激活 OCR 草稿前，Codex 应逐页核对原句与组界，尤其是表格、连字符、填空和字数限制。未获公开发布许可的材料仅在本地备料，线上工程报告使用编号和验证统计。自有或已获授权的材料再按上方新文章流程入库。
