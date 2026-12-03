#!/usr/bin/env python3
"""Stage the site into _site/ and generate writeups/index.json.
Skips files starting with _ or . and any write-up with `status: Draft`."""
import json, re, shutil, pathlib, time

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "_site"
SRC = ROOT / "writeups"


def parse(text):
    parts = text.split("---", 2)
    if not text.startswith("---") or len(parts) < 3:
        return {}
    meta = {}
    for line in parts[1].splitlines():
        k, sep, v = line.partition(":")
        if not sep or not k.strip():
            continue
        v = v.strip()
        if v.startswith("[") and v.endswith("]"):
            v = [x.strip().strip("\"'") for x in v[1:-1].split(",") if x.strip()]
        else:
            v = v.strip("\"'")
        meta[k.strip().lower()] = v
    return meta


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    (OUT / "writeups").mkdir(parents=True)
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    v = str(int(time.time()))  # cache-bust so browsers pick up new CSS/JS after a deploy
    for f in ("assets/style.css", "assets/app.js"):
        html = html.replace(f, f + "?v=" + v)
    (OUT / "index.html").write_text(html, encoding="utf-8")
    shutil.copytree(ROOT / "assets", OUT / "assets")
    shutil.copytree(ROOT / "data", OUT / "data")
    (OUT / ".nojekyll").touch()
    items = []
    for p in sorted(SRC.rglob("*")):
        if not p.is_file() or p.name.startswith(("_", ".")) or p.name == "index.json":
            continue
        rel = p.relative_to(SRC)
        if p.suffix == ".md" and len(rel.parts) == 1:
            meta = parse(p.read_text(encoding="utf-8"))
            if str(meta.get("status", "")).lower() == "draft":
                print("skip draft:", rel)
                continue
            if not re.fullmatch(r"[A-Za-z0-9][\w.-]*", p.stem):
                print("skip (use kebab-case filename):", rel)
                continue
            items.append({"slug": p.stem, **meta})
        dest = OUT / "writeups" / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(p, dest)
    items.sort(key=lambda i: str(i.get("date", "")), reverse=True)
    manifest = json.dumps(items, indent=2)
    (OUT / "writeups" / "index.json").write_text(manifest, encoding="utf-8")
    (SRC / "index.json").write_text(manifest, encoding="utf-8")  # commit this for branch deploys
    print(f"built {len(items)} write-up(s) -> {OUT}")


if __name__ == "__main__":
    main()
