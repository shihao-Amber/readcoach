# ReadCoach

> 2027-01-01 起以 [Codex 文字学习](START-HERE.md) 为主，手机可用原 ChatGPT 窗口。听读暂停。以下网页与语音说明仅供日后恢复时参考。

雅思阅读精读训练台。路线图教材：《9分达人雅思阅读真题还原及解析 1》（王毅 编著，中国对外翻译出版公司，2011）；本地资料库另含第 1–7 册扫描版。

纯静态站，无构建步骤：`index.html` + `passages/*.html` + `assets/style.css`，可直接由 GitHub Pages 托管。教练规则（`AGENTS.md`）和学习进度（`learning/`）也在本仓库，换机器靠它们同步。

> **新窗口入口：先读 `START-HERE.md`，再读 `AGENTS.md` + `learning/STATE.md`。** 网站已经建好，日常续练不需要重建/部署。

## 结构

```
index.html                     路线图（21 篇 + 训练闭环 + 错误分类 A–F）
library.html                   资料库（第 1–7 册 PDF + 封面，仅本机）
upload.html                    本地记录与上传（写笔记、传文件、看 inbox）
voice-test.html                四种自然语音试听
AGENTS.md / CLAUDE.md          教练规则与流程（任何机器上的 agent 先读）
START-HERE.md                  新窗口入口：先读这个，再读 AGENTS.md + learning/STATE.md
learning/                      学习状态、进度、错题、同义替换（跨机器同步）
assets/style.css               样式
assets/speech.js               网页朗读（优先自然语音 MP3，失败时退回浏览器语音）
audio/natural/                 逐句自然语音（4 个声音，每句一个 MP3）
passages/
  how-to-spot-a-liar.html      Test 2 P1 · 心理与行为 · 1–13
  william-gilbert.html         Test 1 P1 · 科学史 · 1–13
tools/serve.py                 本地服务：静态站 + 上传接口（Python 标准库，无依赖）
tools/natural-audio.cjs        批量生成自然语音的脚本（node-edge-tts）
tools/tts/package.json         node-edge-tts 依赖清单
inbox/                         本地上传的笔记和文件（默认不进版本库）
library/                       原书 PDF 与封面（仅本机，默认不进版本库）
```

## 立刻使用

直接双击 `index.html` 就能看，不需要起服务器。

要用上传功能（把自己的练习笔记、答案、整理好的材料存进仓库），在本目录运行：

```bash
python tools/serve.py
```

然后打开 <http://127.0.0.1:8765/>，上传页是 <http://127.0.0.1:8765/upload.html>，资料库是 <http://127.0.0.1:8765/library.html>。也可以 `--port 端口` 换端口。

## 两台机器怎么同步

这个仓库同时装三样东西：网站、教练规则（`AGENTS.md`）、学习进度（`learning/`）。换机器不丢上下文靠的是它们，不靠聊天记录。

- 开工前：`git pull --rebase`，然后按 `AGENTS.md` 的顺序读 `learning/STATE.md` → `READING_PROGRESS.md` → `READING_ERRORS.md` → `PARAPHRASE.md`。
- 收工后：更新 `learning/STATE.md`（写到「下一句该干什么」）和进度记录，`git add -A && git commit -m "..." && git push`。
- 只在一边改同一文件；两边都改了就先 `git pull --rebase`，冲突在网页文件上时以最新一遍内容为准重生成。
- 仅恢复听读后同步网页：新篇目加 `passages/xxx.html`，并在 `index.html` 的路线图改状态。
- `inbox/` 和 `library/` 默认不进版本库：练习笔记留在本机，原书 PDF 太大且有版权；另一台设备需要时单独放一份。

## 资料库（本地原书）

- `library/reading-1.pdf` … `library/reading-7.pdf`：从 Downloads 里的批量下载 zip 解出的《9分达人》阅读 1–7 扫描版，仅保存在本机。
- 浏览器打开资料库可看封面、年份、套数、页数，并直接在新标签页打开 PDF。
- PDF 是扫描图片，没有文字层，无法搜索或复制；要转成现有篇目那样的「原文 / 题目 / 答案」网页，需要 OCR 后校对再录入。
- PDF 与封面体积大、有版权，已在 `.gitignore` 中排除，不会随仓库提交；所以 GitHub Pages 上的资料库页会提示「仅本地使用」。

## 每篇页面的固定栏目

1. 索引表：题号范围、题型组合、答案来源页（原书页 + PDF 页）
2. 原文：按段排列，段落字母/编号与书一致；原文按句组切分，句首角标数字 = 组号
3. 题目：全部题干与选项
4. 答案与定位：默认折叠，点开才看
5. 精读进度 / 核心词：随练习推进补充
6. 朗读：原文上方可「逐句朗读全文」，精读进度里每句有单独的 ▶；默认播放自然语音，可在上方切换 Sonia / Ryan / Ava / Andrew
7. 字号：原文上方可选小 / 中 / 大 / 特大，控制原文与题目字号；选择会保存在浏览器里

## 自然语音

- 原文朗读默认播放 `audio/natural/<页面>/<voice>/gNN-sK.mp3`，每句一个文件；原文上方可切换 Sonia / Ryan / Ava / Andrew 四个神经语音。
- 自然语音是微软 Edge 的在线语音生成后保存的本地 MP3；文件缺失时会自动退回浏览器本地语音。
- 新增文章后要生成语音：`node tools/natural-audio.cjs`（需要 `node-edge-tts`；脚本会自动扫描 `passages/*.html`，并查找 `tools/tts/node_modules` 或 `NODE_PATH`）。如还没有依赖：`cd tools/tts && npm install`。
- `how-to-spot-a-liar` 与 `william-gilbert` 目前各有 40 / 46 句，四个声音全量生成共 344 个 MP3。

## 每组的学习闭环

1. 给原句 + IPA + 朗读，不先给中文；学习者先跟读、试着理解。
2. 学习者发来中文意思后，先给标准翻译，方便立即对照；不做逐句拆句，不要求重说或改版，不再给“高级替换”。
3. 再给纠偏（需要时补 1–2 句主干/逻辑），以及本组核心词/重点搭配的完整词卡；每个词统一用七字段词卡（IPA 放标题；正确意思、简单英文解释、例句/搭配、词根/词族、记忆钩子、重点辨析、本文语境），不人为设 2–3 个上限。
4. 给完这一组后直接附上下一组的原句 + IPA + 语音。
5. 篇末写作统一延后（2026-12-21）：每篇读完后只把写作任务（约 10 个关键词/常用观点或表达）登记到 `learning/WRITING_PENDING.md`，不逐篇写；等以后统一安排时再按“先概括原文要点，再给个人观点、100–200 词”集中处理。

## 单词复习

错词记在 `learning/VOCAB_REVIEW.md`：第一次没答上来/答错标 ⭐；以后再错不追加，答对摘星。另外，答错一次、答非所问或打问号的词进入长期“沉淀词”（摘 ⭐ 后仍保留）。复习时先考带 ⭐ 的词，再抽考沉淀词；对错词直接给“单词 + 音标 + 正确意思”，再给简单英文解释、词根/衍生词和记忆钩子，必要时做简短辨析。

## 发音专项

发音掌握不好、看音标后才发现读错的词，单独记在 `learning/PRONUNCIATION_REVIEW.md`；不混入单词 ⭐/沉淀词，等用户安排专门时间集中复习。用户发消息时若在开头先列出几个词，这些词按发音专项请求处理，不属于后面的句子翻译；用户用方括号标出的词（如 `[physician]`）也表示读音不确定，同样记入发音专项。

## 沉淀词选择题

`sediment-quiz.html` 是 141 个长期沉淀词的选择题练习（旧 114 + The 2003 Heatwave 新增 27）；每轮默认随机 20 题，选项随机、即时判断、可重做错题。每题**先只显示英文单词**，自己读、想意思；点“显示音标和选项”后，才在单词右侧显示音标并出现四个选项；答完后显示知识卡（音标、词意、英文解释、例句、词根/词族、记忆钩子、辨析、本文语境），并可选择“斩”（移出本机沉淀库）或“星”（不确定，再记一笔）。斩/星保存在本机浏览器，支持下载记录。题库在 `assets/sediment-data.js`，知识卡在 `assets/sediment-details.js`，交互在 `assets/quiz.js`。

## 易混词对比

用户译错词时，先根据错误答案反推可能混淆的形近/音近/同根词，再并列比较词形、词根、意思和搭配；每个词后面都要给一个简短的例句或搭配，方便成组记忆。只在用户实际出现某组词的混淆、或明确点名要辨析时，才把这一组相关词（通常 2–3 个）记入 `learning/CONFUSION_PAIRS.md`；不要自动扩展成一长串相似词。

## 上传与发布

- 上传页支持写一条 Markdown 笔记，或上传 `.md / .txt / .html / .json / .csv / 图片` 等文件，单文件不超过 10 MB；全部存到本机 `inbox/`。
- `inbox/` 默认被 `.gitignore` 排除，避免个人练习记录被误推到公开仓库。要发布某个文件：在 GitHub 网页的 “Add file → Upload files” 上传，或把它移到对应目录后正常提交。
- 仓库是公开的，发布后的内容所有人可见；私人记录建议只留在本地，或另建私有仓库。
- 上传页依赖本地服务；部署到 GitHub Pages 后该页只作说明，不能写入。

## 加一篇新文章

1. 在 `passages/` 复制现有页面，改标题、索引表、原文、题目、答案；
2. 原文按句组切成 `<span class="sg"><sup class="gmark">组号</sup>...</span>`，并给 `.passage` 设置 `data-audio-dir`；
3. 运行 `node tools/natural-audio.cjs --slug=新页面` 生成四个声音的逐句音频；
4. 把新页面加进 `index.html` 的「已备料的篇目」卡片和路线图对应行的链接；
5. 更新 `learning/STATE.md` 等进度文件，提交并推送。

## 学习问答库

- [learning/QUESTIONS.md](learning/QUESTIONS.md)：整理用户问过的通用问题，如“认识 80% 单词为什么仍读不懂整句”、为什么先给标准翻译、方括号词怎么处理、为什么做整篇结构复盘、为什么要维护学习日志。
- [learning/READING_METHOD.md](learning/READING_METHOD.md)：句子主干/逻辑的三刀法。
- 跨项目、关于工作方式的问题记录在工作区 `.agents/QUESTIONS.md`。

## 进度记录

- 跨机器的结构化进度在 `learning/`：`STATE.md`、`READING_PROGRESS.md`、`READING_ERRORS.md`、`PARAPHRASE.md`。
- 练习中产生的临时笔记/文件通过上传页存到本机 `inbox/`（默认不进版本库）。

## 版权

原文与题目版权归原出版方及雅思官方所有。本站仅作个人学习记录，不用于商业分发。
