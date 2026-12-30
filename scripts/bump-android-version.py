#!/usr/bin/env python3
"""Sync Android with the mobile catalog. Use --check for a read-only release gate."""
import argparse
import json
from pathlib import Path
import re


def one(pattern, source, name):
    matches = list(re.finditer(pattern, source, re.MULTILINE))
    if len(matches) != 1:
        raise ValueError(f"Expected exactly one {name}")
    return matches[0]


def updated_gradle(source, version, build):
    if not re.fullmatch(r"\d+\.\d+\.\d+", version) or not 0 < build <= 2100000000:
        raise ValueError("Expected a three-part release version and a valid Android build number")
    name = one(r'^[ \t]*versionName[ \t]+"(\d+\.\d+\.\d+)"[ \t]*\r?$', source, "versionName")
    code = one(r'^[ \t]*versionCode[ \t]+(\d+)[ \t]*\r?$', source, "versionCode")
    previous = name[1]
    if tuple(map(int, version.split("."))) < tuple(map(int, previous.split("."))) or build < int(code[1]):
        raise ValueError("Refusing to downgrade the Android release")
    if version != previous and build == int(code[1]):
        raise ValueError("Increase APP_BUILD when changing the release version")
    # Replace from right to left so original offsets and line endings survive.
    for match, value in sorted([(name, version), (code, str(build))], key=lambda x: x[0].start(), reverse=True):
        source = source[:match.start(1)] + value + source[match.end(1):]
    return source


def sync(root, check):
    version = json.loads((root / "package.json").read_text(encoding="utf-8"))["version"]
    catalog = (root / "src/lib/catalog.ts").read_text(encoding="utf-8")
    if one(r'^export const APP_VERSION = "([^"]+)";', catalog, "APP_VERSION")[1] != version:
        raise ValueError("package.json and APP_VERSION disagree")
    build = int(one(r"^export const APP_BUILD = (\d+);", catalog, "APP_BUILD")[1])
    target = root / "android/app/build.gradle"
    source = target.read_bytes().decode("utf-8")
    result = updated_gradle(source, version, build)
    if source != result:
        if check:
            raise ValueError("Android version is stale. Run scripts/bump-android-version.py")
        target.write_bytes(result.encode("utf-8"))
    return version, build


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    try:
        version, build = sync(Path(__file__).resolve().parents[1], parser.parse_args().check)
    except (ValueError, KeyError, OSError) as err:
        parser.error(str(err))
    print(f"Android {version} (build {build}) matches the mobile catalog")
