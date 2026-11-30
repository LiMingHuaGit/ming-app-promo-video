#!/usr/bin/env python3
"""Split a merged app recording into reviewed feature clips and make a compressed contact sheet."""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
from pathlib import Path


SAFE_ID = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_-]*$")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--plan", type=Path, required=True)
    parser.add_argument("--source", type=Path)
    parser.add_argument("--output-dir", type=Path, required=True)
    parser.add_argument("--force", action="store_true")
    return parser.parse_args()


def run(command: list[str]) -> None:
    subprocess.run(command, check=True)


def probe(path: Path) -> dict:
    result = subprocess.run(
        [
            "ffprobe", "-v", "error", "-show_streams", "-show_format",
            "-of", "json", str(path),
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    data = json.loads(result.stdout)
    video = next((stream for stream in data["streams"] if stream["codec_type"] == "video"), None)
    if video is None:
        raise SystemExit(f"no video stream: {path}")
    rate = video.get("avg_frame_rate", "0/1")
    numerator, denominator = (int(value) for value in rate.split("/"))
    return {
        "duration": float(data["format"]["duration"]),
        "width": int(video["width"]),
        "height": int(video["height"]),
        "fps": numerator / denominator if denominator else 0.0,
        "audio": any(stream["codec_type"] == "audio" for stream in data["streams"]),
    }


def make_contact_sheet(thumbnails: list[Path], output: Path) -> None:
    if len(thumbnails) == 1:
        shutil.copy2(thumbnails[0], output)
        return

    columns = min(3, len(thumbnails))
    cell_width = 220
    cell_height = 360
    inputs: list[str] = []
    filters: list[str] = []
    labels: list[str] = []
    layout: list[str] = []
    for index, thumbnail in enumerate(thumbnails):
        inputs.extend(["-i", str(thumbnail)])
        label = f"v{index}"
        labels.append(f"[{label}]")
        filters.append(
            f"[{index}:v]scale=180:320:force_original_aspect_ratio=decrease,"
            f"pad={cell_width}:{cell_height}:(ow-iw)/2:(oh-ih)/2:white[{label}]"
        )
        layout.append(f"{(index % columns) * cell_width}_{(index // columns) * cell_height}")

    filters.append(
        "".join(labels)
        + f"xstack=inputs={len(thumbnails)}:layout={'|'.join(layout)}:fill=white[out]"
    )
    run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        *inputs,
        "-filter_complex", ";".join(filters),
        "-map", "[out]", "-frames:v", "1", "-q:v", "6", str(output),
    ])


def main() -> int:
    args = parse_args()
    plan = json.loads(args.plan.read_text(encoding="utf-8"))
    source_value = args.source or plan.get("source")
    if not source_value:
        raise SystemExit("provide --source or plan.source")
    source = Path(source_value).expanduser().resolve()
    if not source.is_file():
        raise SystemExit(f"source recording not found: {source}")

    segments = plan.get("segments")
    if not isinstance(segments, list) or not segments:
        raise SystemExit("plan.segments must contain at least one segment")

    source_info = probe(source)
    output_dir = args.output_dir.resolve()
    clips_dir = output_dir / "clips"
    thumbnails_dir = output_dir / "thumbnails"
    clips_dir.mkdir(parents=True, exist_ok=True)
    thumbnails_dir.mkdir(parents=True, exist_ok=True)

    manifest_segments = []
    thumbnails: list[Path] = []
    previous_end = -1.0
    for index, segment in enumerate(segments, start=1):
        segment_id = str(segment.get("id", "")).strip()
        if not SAFE_ID.fullmatch(segment_id):
            raise SystemExit(f"segment {index} has unsafe id: {segment_id!r}")
        start = float(segment["start"])
        end = float(segment["end"])
        if start < 0 or end <= start or end > source_info["duration"] + 0.05:
            raise SystemExit(
                f"segment {segment_id} has invalid range {start:.3f}-{end:.3f}; "
                f"source duration is {source_info['duration']:.3f}"
            )
        if start < previous_end - 0.001:
            raise SystemExit(f"segment {segment_id} overlaps the previous segment")
        previous_end = end

        clip = clips_dir / f"{index:02d}-{segment_id}.mp4"
        thumbnail = thumbnails_dir / f"{index:02d}-{segment_id}.jpg"
        if not args.force and (clip.exists() or thumbnail.exists()):
            raise SystemExit(f"output exists; use --force to replace: {clip} or {thumbnail}")

        duration = end - start
        run([
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
            "-ss", f"{start:.6f}", "-i", str(source), "-t", f"{duration:.6f}",
            "-map", "0:v:0", "-map", "0:a?", "-sn", "-dn",
            "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
            "-movflags", "+faststart", "-avoid_negative_ts", "make_zero", str(clip),
        ])
        clip_info = probe(clip)
        run([
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
            "-ss", f"{max(0.0, clip_info['duration'] / 2):.6f}", "-i", str(clip),
            "-frames:v", "1",
            "-vf", "scale=180:320:force_original_aspect_ratio=decrease,pad=220:360:(ow-iw)/2:(oh-ih)/2:white",
            "-q:v", "6", str(thumbnail),
        ])
        thumbnails.append(thumbnail)
        manifest_segments.append({
            "order": index,
            "id": segment_id,
            "label": str(segment.get("label", segment_id)),
            "purpose": str(segment.get("purpose", "")),
            "source_start": start,
            "source_end": end,
            "duration": clip_info["duration"],
            "clip": str(clip),
            "thumbnail": str(thumbnail),
            "video": {
                "width": clip_info["width"],
                "height": clip_info["height"],
                "fps": clip_info["fps"],
                "audio": clip_info["audio"],
            },
        })

    contact_sheet = output_dir / "split-contact-sheet.jpg"
    if contact_sheet.exists() and not args.force:
        raise SystemExit(f"output exists; use --force to replace: {contact_sheet}")
    make_contact_sheet(thumbnails, contact_sheet)

    manifest = {
        "source": str(source),
        "source_video": source_info,
        "segment_count": len(manifest_segments),
        "segments": manifest_segments,
        "contact_sheet": str(contact_sheet),
    }
    manifest_path = output_dir / "split-manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        "RECORDING_SPLIT_COMPLETE"
        f"|segments={len(manifest_segments)}"
        f"|manifest={manifest_path}"
        f"|contact_sheet={contact_sheet}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
