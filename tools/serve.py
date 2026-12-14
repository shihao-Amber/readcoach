#!/usr/bin/env python3
"""ReadCoach 本地服务：静态站 + inbox 上传接口。

用法：
    python tools/serve.py [--port 8765] [--host 127.0.0.1]

只监听本机。上传文件保存在仓库的 inbox/ 目录。
"""
from __future__ import annotations

import argparse
import base64
import binascii
import json
import re
from datetime import datetime
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import quote, urlparse

ROOT = Path(__file__).resolve().parent.parent
INBOX = ROOT / "inbox"
MAX_BODY = 20 * 1024 * 1024
MAX_FILE = 10 * 1024 * 1024
TEXT_EXTS = {
    ".md", ".markdown", ".txt", ".json", ".csv", ".html", ".htm",
    ".css", ".js", ".svg", ".xml", ".yaml", ".yml", ".py", ".log",
}
IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp", ".gif"}
ALLOWED_EXTS = TEXT_EXTS | IMAGE_EXTS


def safe_name(raw: str) -> str:
    name = str(raw).strip().replace("\\", "/").split("/")[-1]
    name = re.sub(r'[<>:"|?*\x00-\x1f]', "_", name).strip(" .")
    if not name or name in {".", ".."}:
        raise ValueError("文件名无效")
    if not Path(name).suffix:
        raise ValueError("文件缺少扩展名")
    return name


def slugify(title: str) -> str:
    slug = re.sub(r"[^\w\u4e00-\u9fff-]+", "-", title, flags=re.UNICODE).strip("-")
    return slug[:60] or "note"


def unique_path(name: str) -> Path:
    stem, suffix = Path(name).stem, Path(name).suffix
    target = INBOX / f"{stem}{suffix}"
    index = 1
    while target.exists():
        target = INBOX / f"{stem}-{index}{suffix}"
        index += 1
    return target


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    def log_message(self, fmt, *args):
        if "/api/uploads" in getattr(self, "path", ""):
            return
        super().log_message(fmt, *args)

    def _json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/api/uploads":
            self._list_uploads()
            return
        if path.startswith("/api/"):
            self._json(404, {"ok": False, "error": "not found"})
            return
        super().do_GET()

    def do_POST(self):
        path = urlparse(self.path).path
        if path == "/api/upload":
            self._handle_upload()
            return
        self._json(404, {"ok": False, "error": "not found"})

    def _list_uploads(self) -> None:
        INBOX.mkdir(exist_ok=True)
        items = []
        for item in sorted(INBOX.iterdir(), key=lambda p: p.stat().st_mtime, reverse=True):
            if not item.is_file() or item.name.startswith("."):
                continue
            stat = item.stat()
            items.append({
                "name": item.name,
                "size": stat.st_size,
                "modified": datetime.fromtimestamp(stat.st_mtime).strftime("%Y-%m-%d %H:%M"),
                "url": "/inbox/" + quote(item.name),
            })
        self._json(200, {"ok": True, "items": items})

    def _read_json(self) -> dict:
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError as exc:
            raise ValueError("Content-Length 无效") from exc
        if length <= 0:
            raise ValueError("请求为空")
        if length > MAX_BODY:
            raise ValueError("请求过大（上限 20 MB）")
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
        except Exception as exc:
            raise ValueError("JSON 解析失败") from exc
        if not isinstance(data, dict):
            raise ValueError("JSON 格式无效")
        return data

    def _handle_upload(self) -> None:
        try:
            body = self._read_json()
            INBOX.mkdir(exist_ok=True)
            kind = body.get("kind", "file")

            if kind == "note":
                title = str(body.get("title") or "").strip()
                content = str(body.get("content") or "").strip()
                if not title:
                    raise ValueError("笔记标题不能为空")
                if not content:
                    raise ValueError("笔记内容不能为空")
                if len(content.encode("utf-8")) > MAX_FILE:
                    raise ValueError("笔记超过 10 MB 上限")
                timestamp = datetime.now()
                file_name = f"{timestamp:%Y%m%d-%H%M%S}-{slugify(title)}.md"
                target = unique_path(file_name)
                target.write_text(
                    f"# {title}\n\n_保存于 {timestamp:%Y-%m-%d %H:%M}_\n\n{content}\n",
                    encoding="utf-8",
                )
            else:
                name = safe_name(body.get("name") or "")
                ext = Path(name).suffix.lower()
                if ext not in ALLOWED_EXTS:
                    raise ValueError(f"不支持的文件类型：{ext or '无扩展名'}")
                encoding = str(body.get("encoding") or "utf8")
                content = body.get("content")
                if content is None:
                    raise ValueError("缺少文件内容")
                if encoding == "base64":
                    try:
                        data = base64.b64decode(str(content), validate=True)
                    except (binascii.Error, ValueError) as exc:
                        raise ValueError("base64 内容无效") from exc
                elif encoding == "utf8":
                    data = str(content).encode("utf-8")
                else:
                    raise ValueError("encoding 只能是 utf8 或 base64")
                if len(data) > MAX_FILE:
                    raise ValueError("文件超过 10 MB 上限")
                target = unique_path(name)
                target.write_bytes(data)

            self._json(200, {
                "ok": True,
                "name": target.name,
                "url": "/inbox/" + quote(target.name),
            })
        except ValueError as exc:
            self._json(400, {"ok": False, "error": str(exc)})
        except OSError as exc:
            self._json(500, {"ok": False, "error": f"保存失败：{exc}"})


def main() -> None:
    parser = argparse.ArgumentParser(description="ReadCoach local server")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8765)
    args = parser.parse_args()

    INBOX.mkdir(exist_ok=True)
    server = ThreadingHTTPServer((args.host, args.port), Handler)
    print(f"ReadCoach running at http://{args.host}:{args.port}/", flush=True)
    print(f"upload page: http://{args.host}:{args.port}/upload.html", flush=True)
    print(f"inbox: {INBOX}", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nstopped")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
