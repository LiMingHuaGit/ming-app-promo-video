#!/usr/bin/env python3
"""Configure demo/cat behavior and install a supplied product icon."""

from __future__ import annotations

import argparse
import json
import re
import shutil
from pathlib import Path

from recommend_audio_style import recommendation


CAT_WORDS = ("cat", "cats", "kitten", "kittens", "kitty", "feline", "meow")
CAT_CJK_TERMS = ("猫", "猫咪", "小猫", "喵")


def mentions_cat(text: str) -> bool:
    normalized = text.lower()
    english = re.search(r"(?:^|[^a-z])(?:" + "|".join(CAT_WORDS) + r")(?:[^a-z]|$)", normalized)
    return english is not None or any(term in normalized for term in CAT_CJK_TERMS)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mode", choices=("demo", "product"), required=True)
    parser.add_argument("--cat-elements", choices=("auto", "keep", "remove"), default="auto")
    parser.add_argument("--description", default="")
    parser.add_argument("--app-name")
    parser.add_argument("--tagline")
    parser.add_argument("--icon", type=Path)
    parser.add_argument("--audio-preset", help="Use a non-default generated preset only after explicit user confirmation")
    parser.add_argument("--project", type=Path)
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    project = (args.project or Path(__file__).resolve().parent.parent).resolve()
    config_path = project / "product-config.json"
    config = json.loads(config_path.read_text(encoding="utf-8"))
    audio_style_path = project / "audio-style.json"
    audio_style = json.loads(audio_style_path.read_text(encoding="utf-8"))

    if args.mode == "demo":
        config.update({
            "mode": "demo",
            "catElements": True,
            "appName": "betterMeAndCat",
            "tagline": "A little more cat in every day.",
            "appIcon": "brand/appicon-real.png",
            "soundEffects": {"catMeow": True},
        })
        audio_style["source"] = "demo-canonical"
        decision = "keep"
    else:
        if not args.app_name:
            raise SystemExit("--app-name is required in product mode")
        if not args.icon or not args.icon.is_file():
            raise SystemExit("--icon must point to the user's app icon in product mode")

        text = " ".join((args.app_name, args.tagline or "", args.description)).lower()
        if args.cat_elements == "auto":
            has_cat = mentions_cat(text)
            decision = "keep" if has_cat else "remove"
        else:
            has_cat = args.cat_elements == "keep"
            decision = args.cat_elements

        suffix = args.icon.suffix.lower() or ".png"
        icon_name = f"product-app-icon{suffix}"
        icon_target = project / "public/brand" / icon_name
        icon_target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(args.icon, icon_target)
        config.update({
            "mode": "product",
            "catElements": has_cat,
            "appName": args.app_name,
            "tagline": args.tagline or "",
            "appIcon": f"brand/{icon_name}",
            "soundEffects": {"catMeow": has_cat},
        })

        audio = recommendation(
            args.app_name or "",
            args.description,
            project / "audio-presets.json",
        )
        if args.audio_preset:
            presets = json.loads((project / "audio-presets.json").read_text(encoding="utf-8"))
            if args.audio_preset not in presets:
                raise SystemExit(f"unknown --audio-preset: {args.audio_preset}")
            audio_style["source"] = "generated"
            audio_style.setdefault("generated", {})["preset"] = args.audio_preset
            audio_selection = f"generated-confirmed:{args.audio_preset}"
        else:
            audio_style["source"] = "demo-canonical"
            audio_selection = "demo-canonical-default"

    config_path.write_text(json.dumps(config, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    audio_style_path.write_text(json.dumps(audio_style, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        "PRODUCT_CONFIGURED"
        f"|mode={config['mode']}"
        f"|cat_elements={str(config['catElements']).lower()}"
        f"|decision={decision}"
        f"|icon={config['appIcon']}"
    )
    if config["mode"] == "product":
        print("NEXT_REQUIRED|replace demo scene copy and page/frame map with user-approved product content")
        demo = audio_style["demo_canonical"]
        if args.audio_preset:
            print(f"AUDIO_SELECTED|source=generated|preset={args.audio_preset}|confirmation=explicit")
        else:
            print(
                "AUDIO_DEFAULT"
                "|source=demo-canonical"
                f"|generator={demo['generator']}"
                f"|seed={demo['seed']}"
                f"|cues={demo['cues']}"
                "|duration=33.0"
            )
        print(
            "AUDIO_GENERATED_OPTION"
            f"|preset={audio['preset']}"
            f"|bpm={audio['bpm']}"
            f"|scale={audio['scale']}"
            f"|energy={audio['energy']}"
            f"|drum_level={audio['drum_level']}"
            f"|lead_level={audio['lead_level']}"
            f"|stereo_width={audio['stereo_width']}"
            f"|reason={audio['reason']}"
        )
        print(f"AUDIO_SELECTION|{audio_selection}")
        if not args.audio_preset:
            print("AUDIO_OVERRIDE_REQUIRES_CONFIRMATION|rerun_with=--audio-preset PRESET")
    else:
        demo = audio_style["demo_canonical"]
        print(
            "AUDIO_DEFAULT"
            "|source=demo-canonical"
            f"|generator={demo['generator']}"
            f"|seed={demo['seed']}"
            f"|cues={demo['cues']}"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
