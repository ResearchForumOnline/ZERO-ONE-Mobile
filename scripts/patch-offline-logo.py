#!/usr/bin/env python3
from pathlib import Path

p = Path(__file__).resolve().parents[1] / "public" / "offline.html"
t = p.read_text(encoding="utf-8")
if "logo.png" in t:
    print("offline already has logo")
else:
    needle = '<div class="card">'
    insert = (
        '<div class="card">\n'
        '    <img src="./logo.png" alt="ZERO ONE" width="72" height="72" '
        'style="display:block;margin:0 auto 12px;'
        'filter:drop-shadow(0 0 18px rgba(169,112,255,.35))" />'
    )
    if needle not in t:
        raise SystemExit("card div not found")
    t = t.replace(needle, insert, 1)
    p.write_text(t, encoding="utf-8")
    print("offline.html updated")
