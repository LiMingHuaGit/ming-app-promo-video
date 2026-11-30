#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 2 || $# -gt 3 ]]; then
  echo "usage: $0 <video> <output.jpg> [seconds-per-frame=1]" >&2
  exit 2
fi

INPUT="$1"
OUTPUT="$2"
STEP="${3:-1}"
FFMPEG_BIN="${FFMPEG_BIN:-$(command -v ffmpeg)}"

mkdir -p "$(dirname "$OUTPUT")"
"$FFMPEG_BIN" -hide_banner -loglevel error -y -i "$INPUT" \
  -vf "fps=1/$STEP,scale=240:-2,tile=6x10" -frames:v 1 \
  -pix_fmt yuvj420p -strict unofficial -q:v 5 "$OUTPUT"
if [[ ! -s "$OUTPUT" ]]; then
  echo "review sheet was not created; reduce seconds-per-frame or use a longer video" >&2
  exit 1
fi
echo "created compressed review sheet: $OUTPUT"

