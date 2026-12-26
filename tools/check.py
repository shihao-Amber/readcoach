"""Run from the repository root. --base checks the staged update or committed tree."""
import argparse
import html
import re
import subprocess
from pathlib import Path
from urllib.parse import unquote

from prepare import numbers

L = Path("learning")
errors = []
fields = "正确意思 简单英文解释 例句/搭配 词根/衍生/词族 记忆钩子 重点辨析 本文语境".split()
report_fields = "更新日期|执行 Agent|任务目标|实际完成|文件|发现及解决|验证结果|未解决|当前学习状态|下一步|提交".split("|")


def check(ok, message):
    if not ok:
        errors.append(str(message))


def read(p):
    if not p.is_file():
        errors.append(f"missing {p}")
        return ""
    return p.read_text(encoding="utf-8-sig")


def markdown(p, s):
    check(s.strip() and "\ufffd" not in s and "\0" not in s, p)
    check(not re.search(r"^(?:<<<<<<< |>>>>>>> |#{1,6}[^#\s])", s, re.M), f"{p}: markup")
    check(len(re.findall(r"^ *\x60{3}", s, re.M)) % 2 == 0, f"{p}: fence")
    plain = re.sub(r"\x60{3}.*?\x60{3}|\x60[^\n\x60]+\x60", "", s, flags=re.S)
    columns = None
    for n, line in enumerate(plain.splitlines(), 1):
        if line.startswith("|") and line.endswith("|"):
            width = len(re.split(r"(?<!\\)\|", line))
            check(columns in (None, width), f"{p}:{n}: table")
            columns = width
        else:
            columns = None
    for url in re.findall(r"\]\(([^)\n]+)\)", plain):
        if re.match(r"[a-zA-Z]+:|//", url):
            continue
        path, _, anchor = unquote(url.strip("<>")).partition("#")
        target = p.parent / path if path else p
        if not target.resolve().is_relative_to(Path.cwd()) or not target.exists():
            if p.parent == L/"answers" and url in historical_links.get(p.stem, ()):
                print(f"historical link: {p.name} -> {url}")
            else:
                errors.append(f"{p}: {url}")
        elif anchor and target.suffix == ".md":
            headings = re.findall(r"^#+ (.+)", read(target), re.M)
            check(any(re.sub(r"[^\w -]", "", h.lower()).replace(" ", "-") == anchor.lower()
                      or h == anchor for h in headings), f"{p}: #{anchor}")
    if p.parent == L / "answers" and p.name not in ("README.md", "_TEMPLATE.md"):
        meta, sep, body = s.removeprefix("---\n").partition("\n---\n")
        check(s.startswith("---\n") and sep and body.strip(), f"{p}: frontmatter/body")
        for field in "title date type topic tags source".split():
            check(re.search(rf"^{field}:\s*\S", meta, re.M), f"{p}: {field}")
        check(p.name in read(p.parent/"README.md"), f"{p}: index")
        normalized = " ".join(body.split())
        check(normalized not in seen, f"{p}: duplicate {seen.get(normalized)}")
        seen[normalized] = p
        for turn in re.findall(r"^## U(\d+) ·", body, re.M):
            check(turn not in turns, f"{p}: duplicate U{turn}")
            turns.add(turn)
        if "history-migration" not in meta:
            cards(body, p, "type: vocabulary-review" in meta)


def cards(body, p, review):
    if review:
        expected = ["本轮结果概览", "逐词判定", "星标变化", "完整词卡", "下一轮任务"]
        check(re.findall(r"^## \d+\. (.+)", body, re.M) == expected, f"{p}: sections")
        body = body.partition("## 4. 完整词卡")[2].split("## 5.")[0]
    blocks = re.split(r"^### ", body, flags=re.M)
    if review and "⭐ 需复习" in read(p):
        check(len(blocks) > 1, f"{p}: missing cards")
    for block in blocks[1:]:
        title = block.split("\n")[0]
        labels = re.findall(r"^\*\*([^*\n]+?)[：:]\*\*", block, re.M)
        if review or "正确意思" in labels or re.search(r"/[^/]+/$", title):
            check(re.search(r"/[^/]+/$", title) and
                  [x.replace(" ", "") for x in labels] == fields, f"{p}: card {title}")


def article(p):
    source = read(p)
    passage, divider, questions = source.partition("## Questions")
    key = read(L/"keys"/p.name).partition("## Answer key")[2]
    check(divider and "## Passage" in passage and "## Answer key" not in source, p)
    slug = legacy.get(p.stem, p.stem)
    log = read(L/"logs"/(slug+".md"))
    check(p.name in log and slug+".md" in read(L/"LOGS.md"), f"{p}: log")
    ids = numbers(questions)
    if slug == "william-gilbert" and "### Questions 11–13" in questions:
        ids.extend([11, 12, 13])
    check(ids and ids == numbers(key) == list(range(ids[0], ids[-1]+1)), f"{p}: questions/key")
    if p.stem not in legacy:
        groups = re.findall(r"^### G(\d+)\n\s*\S", passage, re.M)
        profile = read(L/"articles"/p.name)
        check(groups and list(map(int, groups)) == list(range(1, len(groups)+1))
              and f"句组数：{len(groups)}" in profile and "新对话提示词" in profile, p)
        return
    page = read(Path("passages")/(slug+".html"))
    parts = re.findall(r'<sup class="gmark">(\d+)</sup>(.*?)</span>', page, re.S)
    check([int(i) for i, _ in parts] == list(range(1, counts[slug]+1)), f"{p}: groups")
    boundaries = read(L/"GROUPS.md").partition("## "+slug+"\n")[2].split("\n## ")[0]
    for i, part in parts:
        prefix = " ".join(html.unescape(re.sub("<[^>]+>", "", part)).split()[:6])
        check(f"- G{int(i):02} · {prefix}" in boundaries, f"{slug}: G{i}")
    raw = re.sub(r"\*\*\w+\*\* ", "", passage.partition("## Passage")[2].partition("\n")[2])
    web = html.unescape(re.sub("<[^>]+>", "", " ".join(x for _, x in parts)))
    check(raw.replace("*", "").replace("“", '"').replace("”", '"').split() == web.replace("*", "").replace("“", '"').replace("”", '"').split(), f"{p}: text")


def state():
    s = read(L/"STATE.md")
    progress = read(L/"READING_PROGRESS.md")
    slug = re.search(r"learning/logs/([\w-]+)\.md", s)
    title = re.search(r"当前篇目：.*《(.+?)》", s)
    check(slug and title and "等待用户：" in s, "STATE entry")
    if slug and title:
        log = read(L/"logs"/(slug[1]+".md"))
        current = progress.split("## 当前")[-1].split("\n## ")[0]
        check(title[1] in current and title[1] in log, "current article mismatch")
        stage = re.search(r"^- 当前阶段：(.+)", s, re.M)
        check(stage and "阶段："+stage[1] in current and "状态："+stage[1] in log, "stage mismatch")
        check(slug[1]+".md" in s and any(p.name in s and p.name in log
              for p in (L/"_source").glob("*.md")), "source mismatch")
    vocab = read(L/"VOCAB_REVIEW.md")
    stars = re.findall(r"^\| ⭐ (.*?) /", vocab, re.M)
    words = re.findall(r'\bw:\s*"([^"]+)"', read(Path("assets/sediment-data.js")))
    bank = vocab.partition("## 沉淀词")[2].partition("## 已通过")[0]
    if "当前新增 ⭐" in read(L/"STATE.md"):
        check(f"当前新增 ⭐ {len(stars)} 项" in read(L/"STATE.md"), "star count")
    check(words and len(set(words)) == len(words) and all(w in bank for w in words), "quiz/bank")
    check(len(stars) == len(set(stars)) and set(stars) <= set(words), "stars")
    print(f"{len(words)} quiz words, {len(stars)} stars")


def update(base):
    def diff(kind):
        return subprocess.check_output(["git", "diff", "--name-only", "--no-renames",
                                        "--diff-filter="+kind, base], text=True).splitlines()
    reports = [Path(x) for x in diff("A") if re.fullmatch("reports/[^/]+[.]md", x)]
    check(reports, "new report required")
    for p in reports:
        for label in report_fields:
            check(label in read(p), f"{p}: {label}")
    for x in diff("MD"):
        check(not re.match(r"learning/answers/(?!README|_TEMPLATE).*\.md$", x), f"protect {x}")


historical_links = {
    "2026-12-20-how-to-spot-a-liar-vocabulary-review": {"readcoach/learning/VOCAB_REVIEW.md"},
    "2026-12-25-learning-requirements-and-logging": {"AGENTS.md", "CLAUDE.md", ".agents/templates"},
    "2026-12-25-reading-method-and-question-base": {".agents/QUESTIONS.md", ".agents/templates/QUESTIONS.md"},
}
legacy = {"9FD1_T1P1_William_Gilbert": "william-gilbert",
          "9FD1_T1P2_The_2003_Heatwave": "the-2003-heatwave",
          "9FD1_T2P1_How_to_spot_a_liar": "how-to-spot-a-liar"}
counts = dict(zip(legacy.values(), [26, 24, 21]))
seen, turns = {}, set()
if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--base")
    args = parser.parse_args()
    files = [p for p in Path(".").rglob("*.md")
             if not set(p.parts) & {"inbox", "node_modules", ".git", ".obsidian"}]
    for p in files:
        markdown(p, read(p))
    for slug in legacy.values():
        check(f"## {slug}" in read(L/"GROUPS.md"), slug)
    for stem in legacy:
        check((L/"_source"/(stem+".md")).is_file(), stem)
    for p in (L/"_source").glob("*.md"):
        article(p)
    state()
    if args.base:
        update(args.base)
    print(f"{len(files)} Markdown, {len(seen)} archives, {len(turns)} turns")
    if errors:
        raise SystemExit("\n".join(errors))
