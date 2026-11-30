#!/usr/bin/env bash
set -euo pipefail

OUT="${1:-out/app-promo-vertical-preview.mp4}"
MODE="${2:-preview}"
TMP="$(mktemp -d /tmp/app-promo-vertical.XXXXXX)"
cleanup() {
  find "$TMP" -mindepth 1 -delete
  rmdir "$TMP"
}
trap cleanup EXIT

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
FFMPEG_BIN="${FFMPEG_BIN:-$(command -v ffmpeg)}"
if [[ -z "${PYTHON_BIN:-}" ]]; then
  if [[ -x /opt/miniconda3/bin/python3 ]] && /opt/miniconda3/bin/python3 -c 'import numpy, scipy, soundfile' 2>/dev/null; then
    PYTHON_BIN=/opt/miniconda3/bin/python3
  elif command -v python3 >/dev/null && python3 -c 'import numpy, scipy, soundfile' 2>/dev/null; then
    PYTHON_BIN="$(command -v python3)"
  else
    PYTHON_BIN=""
  fi
fi

mkdir -p "$(dirname "$OUT")"
CAT_MEOW="$(node -p "require('./product-config.json').soundEffects.catMeow ? '1' : '0'")"
"${PYTHON_BIN:-python3}" "$SCRIPT_DIR/prepare_soundtrack.py"

if [[ "$MODE" == "preview" ]]; then
  npx remotion render BetterCatStoryboardV7Vertical "$TMP/raw.mp4" \
    --muted --codec=h264 --crf=22 --pixel-format=yuv420p \
    --x264-preset=veryfast --scale=0.5 --log=error
else
  npx remotion render BetterCatStoryboardV7Vertical "$TMP/raw.mp4" \
    --muted --codec=h264 --crf=18 --pixel-format=yuv420p \
    --x264-preset=medium --log=error
fi

if [[ "$CAT_MEOW" == "1" ]]; then
  "$FFMPEG_BIN" -hide_banner -loglevel error -y \
    -i "$TMP/raw.mp4" -i public/audio/soundtrack.wav -i public/audio/cat-meow-r9.mp3 \
    -filter_complex "[1:a]volume='if(between(t,1.38,1.58),1-0.28*(t-1.38)/0.20,if(between(t,1.58,2.82),0.72,if(between(t,2.82,3.02),0.72+0.28*(t-2.82)/0.20,1)))':eval=frame[music];[2:a]adelay=1533|1533,volume=0.82[meow];[music][meow]amix=inputs=2:duration=first:dropout_transition=0,alimiter=limit=0.82:level=false:latency=true[aout]" \
    -map 0:v:0 -map "[aout]" \
    -vf "scale=in_range=full:out_range=tv,format=yuv420p" \
    -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p \
    -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
    -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "$OUT"
else
  "$FFMPEG_BIN" -hide_banner -loglevel error -y \
    -i "$TMP/raw.mp4" -i public/audio/soundtrack.wav \
    -filter_complex "[1:a]alimiter=limit=0.82:level=false:latency=true[aout]" \
    -map 0:v:0 -map "[aout]" \
    -vf "scale=in_range=full:out_range=tv,format=yuv420p" \
    -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p \
    -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
    -c:a aac -b:a 320k -ar 48000 -movflags +faststart -shortest "$OUT"
fi

if [[ "$MODE" == "preview" ]]; then
  sh "$SCRIPT_DIR/check_video.sh" "$OUT" 540 960 60 32.9 33.1 1
else
  sh "$SCRIPT_DIR/check_video.sh" "$OUT" 1080 1920 60 32.9 33.1 1
fi

if [[ -n "$PYTHON_BIN" ]]; then
  "$PYTHON_BIN" "$SCRIPT_DIR/check-sync.py" "$OUT"
else
  echo "warn    sync/true-peak analysis skipped; install requirements.txt to enable it" >&2
fi
printf 'APP_PROMO_VERTICAL_COMPLETE|mode=%s|output=%s\n' "$MODE" "$OUT"
