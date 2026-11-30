#!/usr/bin/env python3
"""Check the public repository VERSION without modifying the installed Skill."""

from __future__ import annotations

import argparse
import re
import urllib.error
import urllib.request
from pathlib import Path


DEFAULT_REMOTE = "https://raw.githubusercontent.com/LiMingHuaGit/ming-app-promo-video/main/VERSION"
REPOSITORY = "https://github.com/LiMingHuaGit/ming-app-promo-video"


def parse_version(value: str) -> tuple[int, ...]:
    match = re.fullmatch(r"v?(\d+(?:\.\d+)*)", value.strip())
    if not match:
        raise ValueError(f"invalid version: {value!r}")
    return tuple(int(part) for part in match.group(1).split("."))


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--remote-url", default=DEFAULT_REMOTE)
    parser.add_argument("--timeout", type=float, default=4.0)
    args = parser.parse_args()

    skill_dir = Path(__file__).resolve().parent.parent
    local_text = (skill_dir / "VERSION").read_text(encoding="utf-8").strip()
    try:
        local = parse_version(local_text)
    except ValueError as exc:
        print(f"SKILL_UPDATE_CHECK_SKIPPED|reason=invalid_local_version|detail={exc}")
        return 0

    try:
        request = urllib.request.Request(
            args.remote_url,
            headers={
                "User-Agent": "ming-app-promo-video-update-check",
                "Cache-Control": "no-cache",
            },
        )
        with urllib.request.urlopen(request, timeout=args.timeout) as response:
            remote_text = response.read(128).decode("utf-8").strip()
        remote = parse_version(remote_text)
    except (OSError, UnicodeError, ValueError, urllib.error.URLError) as exc:
        print(f"SKILL_UPDATE_CHECK_SKIPPED|local={local_text}|reason=online_check_failed|detail={type(exc).__name__}")
        return 0

    if remote > local:
        print(f"SKILL_UPDATE_AVAILABLE|local={local_text}|latest={remote_text}|repository={REPOSITORY}")
    elif remote == local:
        print(f"SKILL_UP_TO_DATE|local={local_text}|latest={remote_text}")
    else:
        print(
            "SKILL_LOCAL_NEWER"
            f"|local={local_text}"
            f"|latest={remote_text}"
            f"|repository={REPOSITORY}"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
