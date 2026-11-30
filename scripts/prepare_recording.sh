#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 2 || $# -gt 3 ]]; then
  echo "usage: $0 <portrait-recording> <project-directory> [fps=60]" >&2
  exit 2
fi

INPUT="$1"
PROJECT="$2"
FPS="${3:-60}"
FFMPEG_BIN="${FFMPEG_BIN:-$(command -v ffmpeg)}"
FFPROBE_BIN="${FFPROBE_BIN:-$(command -v ffprobe)}"
FRAMES="$PROJECT/public/ui/frames"

if [[ ! -f "$INPUT" ]]; then
  echo "recording not found: $INPUT" >&2
  exit 1
fi
if [[ ! -d "$PROJECT" ]]; then
  echo "project not found: $PROJECT" >&2
  exit 1
fi

mkdir -p "$FRAMES"
if find "$FRAMES" -maxdepth 1 -name '*.png' -print -quit | grep -q .; then
  if [[ -f "$FRAMES/.demo-assets" ]]; then
    find "$FRAMES" -maxdepth 1 -type f -name '*.png' -delete
    find "$FRAMES" -maxdepth 1 -type f -name '.demo-assets' -delete
  else
    echo "frame directory is not empty: $FRAMES" >&2
    exit 1
  fi
fi

"$FFPROBE_BIN" -v error -show_entries format=duration -show_entries stream=width,height,r_frame_rate,codec_name -of json "$INPUT"
cp "$INPUT" "$PROJECT/public/ui/source-recording.mp4"
"$FFMPEG_BIN" -hide_banner -loglevel error -i "$INPUT" -vf "fps=$FPS" -start_number 1 "$FRAMES/%06d.png"
"$FFMPEG_BIN" -hide_banner -loglevel error -i "$INPUT" \
  -vf "fps=0.5,scale=160:-2,tile=6x6" -frames:v 1 \
  -pix_fmt yuvj420p -strict unofficial -q:v 5 \
  "$PROJECT/input-recording-contact-sheet.jpg"
if [[ ! -s "$PROJECT/input-recording-contact-sheet.jpg" ]]; then
  echo "contact sheet was not created; provide a recording at least 2 seconds long" >&2
  exit 1
fi
echo "prepared recording frames and compressed contact sheet"

