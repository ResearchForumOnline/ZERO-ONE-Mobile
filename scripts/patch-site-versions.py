#!/usr/bin/env python3
from pathlib import Path

site = Path(r"C:\Users\Administrator\ZERO-ONE-Desktop\site\talktoai-zero-one")
status_src = Path(r"C:\Users\Administrator\ZERO-ONE-Mobile\release-mobile\status.json")

for rel in ("index.html", "install/index.html"):
    p = site / rel
    if not p.exists():
        print("missing", p)
        continue
    t = p.read_text(encoding="utf-8")
    o = t
    t = t.replace("0.3.0", "0.3.1")
    t = t.replace("v0.1.1", "v0.3.1")
    t = t.replace('softwareVersion":"0.1.1', 'softwareVersion":"0.3.1')
    if t != o:
        p.write_text(t, encoding="utf-8")
        print("patched", rel)
    else:
        print("nochange", rel)

if status_src.exists():
    (site / "status.json").write_text(status_src.read_text(encoding="utf-8"), encoding="utf-8")
    print("status copied")
