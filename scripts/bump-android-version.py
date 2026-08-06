#!/usr/bin/env python3
import re
from pathlib import Path

p = Path(__file__).resolve().parents[1] / "android" / "app" / "build.gradle"
t = p.read_text(encoding="utf-8")
t = re.sub(r"versionCode\s+\d+", "versionCode 7", t)
t = re.sub(r'versionName\s+"[^"]+"', 'versionName "0.4.0"', t)
p.write_text(t, encoding="utf-8")
print("updated", p)
for line in t.splitlines():
    if "versionCode" in line or "versionName" in line:
        print(line.strip())
