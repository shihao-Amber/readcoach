"""Prepare a reviewed transcript without changing the active lesson."""
import argparse
import re
from pathlib import Path


def numbers(text):
    result = []
    for start, end in re.findall(r"^(\d+)(?:[–-](\d+))?[.)]?[ \t]+\S", text, re.M):
        result.extend(range(int(start), int(end or start) + 1))
    return result


def parse(text):
    sections = re.split(r"^## (Passage|Questions|Answer key)\s*$", text, flags=re.M)
    if sections[1::2] != ["Passage", "Questions", "Answer key"]:
        raise ValueError("Expected Passage, Questions, Answer key once in order")
    header, passage, questions, key = (x.strip() for x in sections[::2])
    title = header.splitlines()[0] if header else ""
    if not title.startswith("# ") or not passage or not title[2:].strip():
        raise ValueError("Missing title or passage")
    ids = numbers(questions)
    if not ids or ids != list(range(ids[0], ids[-1]+1)) or ids != numbers(key):
        raise ValueError("Check question and key numbering")
    if re.search(r"(?im)^(?:#+\s*)?(?:答案|answer key|answers\b)", passage + "\n" + questions):
        raise ValueError("Possible answer leak")
    groups = re.split(r"\n[ \t]*\n+", passage)
    grouped = "\n\n".join(f"### G{i:02}\n\n{g}" for i, g in enumerate(groups, 1))
    source = f"{header}\n\n## Passage\n\n{grouped}\n\n## Questions\n\n{questions}\n"
    return title[2:], source, f"{title}\n\n## Answer key\n\n{key}\n", len(groups), ids


def prepare(slug, text, root=Path("learning")):
    if not re.fullmatch("[a-z0-9]+(?:-[a-z0-9]+)*", slug):
        raise ValueError("Use lowercase ASCII slug")
    title, source, key, count, ids = parse(text)
    name = slug + ".md"
    log = (root / "logs/_TEMPLATE.md").read_text(encoding="utf8")
    for token, value in {
        "<篇目名>": title, "<书名 / Test·Passage / 标题>": title,
        "<learning/_source/xxx.md>": f"[原文与分组](../_source/{name})",
        "<已完成 / 未完成项>": "待确认索引，精读 0 组，未答题",
        "句组数：": f"句组数：{count}",
    }.items():
        log = log.replace(token, value)
    profile = f"""# {title}

- [正文与题目](../_source/{name}) · [学习日志](../logs/{name})
- 句组数：{count}
- 题号：{ids[0]}–{ids[-1]}
- 初始状态：未开始，等待确认索引。激活后以 STATE 为准。

## 新对话提示词

请获取 shihao-Amber/readcoach 最新 main，按 START-HERE.md 读取 L0、L1。
仅当 STATE 当前篇为 {slug} 时加载本档案及对应正文和日志状态，按等待项继续。
首次先给索引等确认。提交作答前不读取答案、网页或诊断历史。
"""
    outputs = {"_source": source, "keys": key, "logs": log, "articles": profile}
    paths = [root / folder / name for folder in outputs]
    if any(p.exists() for p in paths) or (root.parent / "passages" / (slug+".html")).exists():
        raise FileExistsError(slug)
    for p, body in zip(paths, outputs.values()):
        p.parent.mkdir(exist_ok=True)
        with p.open("x", encoding="utf8", newline="\n") as stream:
            stream.write(body)
    return paths


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("slug")
    parser.add_argument("transcript", type=Path)
    args = parser.parse_args()
    for path in prepare(args.slug, args.transcript.read_text(encoding="utf-8-sig")):
        print(path)
