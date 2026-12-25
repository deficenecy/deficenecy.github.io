#!/usr/bin/env python3
"""يحط رابط موقعك في كل الملفات (مهم لصورة المشاركة و Google).
الاستخدام:  python3 tools/set-domain.py https://your-site.vercel.app
"""
import re, sys
from pathlib import Path

if len(sys.argv) != 2 or not re.fullmatch(r"https://[^\s\"'<>]+", sys.argv[1]):
    sys.exit("اكتب الرابط كامل، مثال: python3 tools/set-domain.py https://your-site.vercel.app")

root = Path(__file__).resolve().parent.parent
new = sys.argv[1].rstrip("/")
old = re.search(r'rel="canonical" href="(.+?)/"', (root / "index.html").read_text("utf-8")).group(1)
for name in ("index.html", "en/index.html", "sitemap.xml", "robots.txt"):
    f = root / name
    f.write_text(f.read_text("utf-8").replace(old, new), "utf-8")
print("تم:", old, "->", new)
