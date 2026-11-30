#!/usr/bin/env python3
"""Refresh the configured soundtrack and run background-music variation QA."""

from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path


def audio_python() -> str:
    candidates = [os.environ.get("PYTHON_BIN"), sys.executable, "/opt/miniconda3/bin/python3"]
    checked: set[str] = set()
    for candidate in candidates:
        if not candidate or candidate in checked or not Path(candidate).is_file():
            continue
        checked.add(candidate)
        result = subprocess.run(
            [candidate, "-c", "import numpy, scipy, soundfile, pyloudnorm"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        if result.returncode == 0:
            return candidate
    raise SystemExit(
        "soundtrack generation requires a Python interpreter with numpy, scipy, "
        "soundfile and pyloudnorm; set PYTHON_BIN or install the packages"
    )


def main() -> int:
    project = Path(__file__).resolve().parent.parent
    style_path = project / "audio-style.json"
    product_path = project / "product-config.json"
    output = project / "public/audio/soundtrack.wav"
    style = json.loads(style_path.read_text(encoding="utf-8"))
    source = style.get("source", "demo")
    output.parent.mkdir(parents=True, exist_ok=True)
    python = audio_python()

    if source == "demo-canonical":
        environment = dict(os.environ)
        environment["SOUNDTRACK_OUT"] = str(output)
        subprocess.run([
            python,
            str(project / "scripts/generate_demo_soundtrack.py"),
        ], check=True, env=environment)
    elif source == "generated":
        subprocess.run([
            python,
            str(project / "scripts/generate_soundtrack.py"),
            "--config", str(style_path),
            "--output", str(output),
            "--force",
        ], check=True)
    else:
        raise SystemExit(f"unsupported audio source: {source}")

    check_command = [
        python,
        str(project / "scripts/check_background_music.py"),
        "--audio", str(output),
        "--product-config", str(product_path),
    ]
    if source == "demo-canonical":
        check_command.extend(["--canonical-config", str(style_path)])
    subprocess.run(check_command, check=True)
    print(f"AUDIO_PREPARED|source={source}|output={output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
