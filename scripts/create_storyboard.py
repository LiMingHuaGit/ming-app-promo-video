#!/usr/bin/env python3
"""Create a product-specific Excalidraw storyboard while preserving the canonical layout."""

from __future__ import annotations

import argparse
import hashlib
import json
import time
from pathlib import Path


SCENE_TEXT_IDS = {
    1: "50IWz1kQHI6alTQ5-g4Mk",
    2: "vMRKfxEMQ5ZOqHXE7LNhN",
    3: "3lcvekmyzmZiMx8pmSf5B",
    4: "OwSTQP6T9LhirI-9eBip-",
    5: "XdctL9znWw3eO8Fy4BBUH",
    6: "Ofx2ePmf_VIlqVkocWjEG",
    7: "IyeptrViM6bcZ2Ls1KDwZ",
    8: "RTRIf6O4rY6WPKX12gAIN",
    9: "l3CB2Y4cRxLIiRaIuYyLC",
}

DISPLAY_TEXT_IDS = {
    4: "EmFd03Gz7ADCwS9OEawrV",
    5: "z1Iu30rDhatKX65w26F5T",
    6: "K2SbbpQPvlmfYRKj3E1ks",
    7: "yAo_w6yu_3Iv9hMCKecAM",
    8: "kpHQoxA6nPx7yiuI96LQn",
    9: "ZpWekkDbknZZlGrV63V6j",
}

PHONE_TEXT_IDS = (
    "7Bfmt-lOgp9N1Xpl7-rWa",
    "o-sPlUAhc69AHFIYjTIzU",
    "GrgmRw8KVAqOZKYb-kT67",
    "admV6ile1h-JY1v2myob-",
    "ux8poFhNmikUUqFTHLqdl",
    "PIqIeZDVXP_3qy9lKcKCF",
    "89dDfFcWPlu5XIi4gtb7P",
    "kp_lYp0BWax5DFfE8Eoh5",
    "4KOlAmcDRehm5qRfx_QFb",
    "3tF4akG-s5_eN4oiYK-PP",
    "J9UUqmJ9I9Ts2JahbvOUO",
    "trnP9Kfcns-YjRDT74_1y",
    "S_JBpiKIhFFG_2AQazJDD",
    "xEeoz2SgFk1C6pTV5kFlx",
    "YINkxZ7v0Y8YUfWZ1YjvV",
)


def parse_args() -> argparse.Namespace:
    skill_root = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--template",
        type=Path,
        default=skill_root / "assets/storyboard-template/app-promo-storyboard-template.excalidraw",
    )
    parser.add_argument("--plan", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--force", action="store_true")
    return parser.parse_args()


def text_width_units(text: str) -> float:
    units = 0.0
    for char in text:
        if char.isspace():
            units += 0.35
        elif ord(char) > 127:
            units += 1.0
        elif char.isalnum():
            units += 0.56
        else:
            units += 0.48
    return max(1.0, units)


def detect_language(text: str, fallback: str = "en") -> str:
    if any("\u3040" <= char <= "\u30ff" for char in text):
        return "ja"
    if any("\uac00" <= char <= "\ud7af" for char in text):
        return "ko"
    if any("\u0600" <= char <= "\u06ff" for char in text):
        return "ar"
    if any("\u0400" <= char <= "\u04ff" for char in text):
        return "ru"
    if any("\u0900" <= char <= "\u097f" for char in text):
        return "hi"
    if any("\u3400" <= char <= "\u9fff" for char in text):
        return "zh-Hans"
    if any(char.isalpha() for char in text):
        return "en"
    return fallback


def resolve_language(value: object, text: str, fallback: str) -> str:
    explicit = str(value or "auto").strip()
    if explicit and explicit.lower() != "auto":
        return explicit
    return detect_language(text, fallback)


def update_text(element: dict, text: str, now_ms: int) -> None:
    lines = text.splitlines() or [""]
    font_size = float(element.get("fontSize", 20))
    line_height = float(element.get("lineHeight", 1.25))
    element["text"] = text
    element["originalText"] = text
    element["width"] = max(text_width_units(line) for line in lines) * font_size * 0.92
    element["height"] = len(lines) * font_size * line_height
    element["version"] = int(element.get("version", 0)) + 1
    digest = hashlib.sha256(f"{element['id']}\0{text}".encode("utf-8")).digest()
    element["versionNonce"] = int.from_bytes(digest[:4], "big") & 0x7FFFFFFF
    element["updated"] = now_ms


def main() -> int:
    args = parse_args()
    if args.output.exists() and not args.force:
        raise SystemExit(f"output exists; use --force to replace it: {args.output}")

    storyboard = json.loads(args.template.read_text(encoding="utf-8"))
    if storyboard.get("type") != "excalidraw":
        raise SystemExit("template is not an Excalidraw document")
    if storyboard.get("files"):
        raise SystemExit("template contains embedded files; use the maintained file-free storyboard template")

    plan = json.loads(args.plan.read_text(encoding="utf-8"))
    scenes = plan.get("scenes")
    if not isinstance(scenes, list):
        raise SystemExit("plan.scenes must be a list containing scenes 1 through 9")
    scene_by_number = {int(scene["number"]): scene for scene in scenes}
    if set(scene_by_number) != set(SCENE_TEXT_IDS):
        raise SystemExit("plan.scenes must contain each scene number 1 through 9 exactly once")

    phone_labels = plan.get("phone_labels", [])
    if not isinstance(phone_labels, list) or len(phone_labels) > len(PHONE_TEXT_IDS):
        raise SystemExit(f"plan.phone_labels must be a list of at most {len(PHONE_TEXT_IDS)} strings")

    document_text = " ".join(str(scene.get("description", "")) for scene in scenes)
    video_text = " ".join(
        [str(scene.get("display_text", "")) for scene in scenes]
        + [str(label) for label in phone_labels]
    )
    document_language = resolve_language(
        plan.get("document_language", plan.get("language")),
        document_text,
        "en",
    )
    video_language = resolve_language(
        plan.get("video_language"),
        video_text,
        document_language,
    )

    elements = {element.get("id"): element for element in storyboard.get("elements", [])}
    required_ids = set(SCENE_TEXT_IDS.values()) | set(DISPLAY_TEXT_IDS.values()) | set(PHONE_TEXT_IDS)
    missing = sorted(required_ids - set(elements))
    if missing:
        raise SystemExit(f"template is missing maintained element ids: {', '.join(missing)}")

    now_ms = int(time.time() * 1000)
    replacements = 0
    for number, element_id in SCENE_TEXT_IDS.items():
        description = str(scene_by_number[number].get("description", "")).strip()
        if not description:
            raise SystemExit(f"scene {number} requires a non-empty description")
        update_text(elements[element_id], f"{number} {description}", now_ms)
        replacements += 1

        display_text = scene_by_number[number].get("display_text")
        if number in DISPLAY_TEXT_IDS and display_text is not None:
            update_text(elements[DISPLAY_TEXT_IDS[number]], str(display_text).strip(), now_ms)
            replacements += 1

    for element_id, label in zip(PHONE_TEXT_IDS, phone_labels):
        if str(label).strip():
            update_text(elements[element_id], str(label).strip(), now_ms)
            replacements += 1

    app_name = str(plan.get("app_name", "")).strip()
    if app_name and not scene_by_number[9].get("display_text"):
        update_text(elements[DISPLAY_TEXT_IDS[9]], app_name, now_ms)
        replacements += 1

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(storyboard, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        "STORYBOARD_CREATED"
        f"|output={args.output.resolve()}"
        f"|elements={len(storyboard.get('elements', []))}"
        f"|replacements={replacements}"
        f"|document_language={document_language}"
        f"|video_language={video_language}"
        "|geometry=preserved"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
