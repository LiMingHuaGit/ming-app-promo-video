#!/usr/bin/env python3
"""Recommend a maintained procedural-music preset from an app description."""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path


RULES = (
    (
        "minimal-ambient",
        ("meditation", "mindfulness", "sleep", "breathing", "calm", "冥想", "睡眠", "呼吸", "助眠", "放松"),
        "calm wellness experiences benefit from sparse pads and no drums",
    ),
    (
        "soft-lofi",
        ("focus", "reading", "reader", "study", "journal", "notes", "writing", "专注", "阅读", "学习", "日记", "笔记", "写作"),
        "focused or reflective apps benefit from a mellow, unobtrusive pulse",
    ),
    (
        "playful-chiptune",
        ("game", "pixel", "retro", "kids", "children", "arcade", "游戏", "像素", "复古", "儿童", "闯关"),
        "playful game-like products can support brighter rhythm and pixel energy",
    ),
    (
        "cinematic-pulse",
        ("finance", "security", "enterprise", "analytics", "developer", "business", "b2b", "金融", "财务", "安全", "企业", "数据分析", "开发者", "商务"),
        "trust-oriented or professional products benefit from a restrained, confident pulse",
    ),
    (
        "bright-pop",
        ("fitness", "workout", "travel", "social", "photo", "shopping", "delivery", "event", "健身", "运动", "旅行", "社交", "摄影", "购物", "配送", "活动"),
        "energetic consumer products benefit from a clear upbeat launch rhythm",
    ),
    (
        "warm-playful",
        ("habit", "wellness", "lifestyle", "pet", "cat", "family", "习惯", "健康", "生活", "宠物", "猫", "家庭"),
        "friendly daily-use products benefit from warm synths and light percussion",
    ),
)


def recommend_style(text: str) -> tuple[str, str]:
    normalized = text.lower()
    for preset, terms, reason in RULES:
        if any(
            (term in normalized) if not term.isascii()
            else re.search(rf"(?<![a-z]){re.escape(term)}(?![a-z])", normalized) is not None
            for term in terms
        ):
            return preset, reason
    return "warm-playful", "a warm, friendly product-demo bed is the safest neutral starting point"


def energy_label(drum_level: float) -> str:
    if drum_level >= 0.18:
        return "high"
    if drum_level >= 0.13:
        return "medium"
    if drum_level > 0:
        return "low"
    return "calm"


def recommendation(app_name: str, description: str, presets_path: Path) -> dict:
    presets = json.loads(presets_path.read_text(encoding="utf-8"))
    preset_name, reason = recommend_style(f"{app_name} {description}")
    preset = presets[preset_name]
    return {
        "default_source": "demo-canonical",
        "default_asset": "public/audio/soundtrack.wav",
        "generated_optional": True,
        "preset": preset_name,
        "bpm": preset["bpm"],
        "scale": preset["scale"],
        "energy": energy_label(float(preset.get("drum_level", 0.0))),
        "drum_level": preset.get("drum_level", 0.0),
        "lead_level": preset.get("lead_level", 0.0),
        "stereo_width": preset.get("stereo_width", 0.0),
        "reason": reason,
    }


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--app-name", default="")
    parser.add_argument("--description", default="")
    parser.add_argument("--presets", type=Path)
    parser.add_argument("--json", action="store_true")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    project = Path(__file__).resolve().parent.parent
    result = recommendation(
        args.app_name,
        args.description,
        args.presets or project / "audio-presets.json",
    )
    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print(
            "AUDIO_DEFAULT"
            f"|source={result['default_source']}"
            f"|asset={result['default_asset']}"
        )
        print(
            "AUDIO_GENERATED_OPTION"
            f"|preset={result['preset']}"
            f"|bpm={result['bpm']}"
            f"|scale={result['scale']}"
            f"|energy={result['energy']}"
            f"|drum_level={result['drum_level']}"
            f"|lead_level={result['lead_level']}"
            f"|stereo_width={result['stereo_width']}"
            f"|reason={result['reason']}"
        )
        print("AUDIO_SELECTION|demo_canonical_by_default; generated_preset_requires_explicit_confirmation")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
