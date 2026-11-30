#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
FFMPEG_BIN="${FFMPEG_BIN:-$(command -v ffmpeg)}"
TEMP_MAIN=""
cleanup() {
  if [[ -n "$TEMP_MAIN" && -d "$TEMP_MAIN" ]]; then
    find "$TEMP_MAIN" -mindepth 1 -delete
    rmdir "$TEMP_MAIN"
  fi
}
trap cleanup EXIT

check_destination() {
  local destination="$1"
  local expected_count="$2"
  local label="$3"

  mkdir -p "$destination"
  local existing_count
  existing_count="$(find "$destination" -maxdepth 1 -type f -name '*.png' | wc -l | tr -d ' ')"
  if [[ "$existing_count" -eq "$expected_count" && -f "$destination/.demo-assets" ]]; then
    return 0
  fi
  if [[ "$existing_count" -ne 0 ]]; then
    echo "$label frame directory is not empty: $destination" >&2
    exit 1
  fi
  return 1
}

materialize_main_frames() {
  local source_video="$1"
  local destination="$2"

  if check_destination "$destination" 950 main; then
    return
  fi

  TEMP_MAIN="$(mktemp -d /tmp/app-promo-main-demo.XXXXXX)"
  "$FFMPEG_BIN" -hide_banner -loglevel error -y -i "$source_video" \
    -start_number 1 -compression_level 9 "$TEMP_MAIN/%06d.png"

  local packed_index=1
  local original_frame
  copy_mapped_frame() {
    local original="$1"
    cp "$TEMP_MAIN/$(printf '%06d' "$packed_index").png" "$destination/$(printf '%06d' "$original").png"
    packed_index=$((packed_index + 1))
  }

  for ((original_frame = 145; original_frame <= 250; original_frame++)); do copy_mapped_frame "$original_frame"; done
  for ((original_frame = 355; original_frame <= 900; original_frame++)); do copy_mapped_frame "$original_frame"; done
  for original_frame in 941 1001 1061 1081 1140 1220; do copy_mapped_frame "$original_frame"; done
  for ((original_frame = 1300; original_frame <= 1590; original_frame++)); do copy_mapped_frame "$original_frame"; done
  copy_mapped_frame 1800

  if [[ "$packed_index" -ne 951 ]]; then
    echo "main demo mapping consumed $((packed_index - 1)) frames; expected 950" >&2
    exit 1
  fi

  find "$TEMP_MAIN" -mindepth 1 -delete
  rmdir "$TEMP_MAIN"
  TEMP_MAIN=""

  local created_count
  created_count="$(find "$destination" -maxdepth 1 -type f -name '*.png' | wc -l | tr -d ' ')"
  if [[ "$created_count" -ne 950 ]]; then
    echo "main demo extraction created $created_count frames; expected 950" >&2
    exit 1
  fi
  touch "$destination/.demo-assets"
}

materialize_frames() {
  local source_video="$1"
  local destination="$2"
  local expected_count="$3"
  local label="$4"

  if check_destination "$destination" "$expected_count" "$label"; then
    return
  fi

  "$FFMPEG_BIN" -hide_banner -loglevel error -y -i "$source_video" \
    -start_number 1 -compression_level 9 "$destination/%06d.png"

  local created_count
  created_count="$(find "$destination" -maxdepth 1 -type f -name '*.png' | wc -l | tr -d ' ')"
  if [[ "$created_count" -ne "$expected_count" ]]; then
    echo "$label demo extraction created $created_count frames; expected $expected_count" >&2
    exit 1
  fi
  touch "$destination/.demo-assets"
}

materialize_main_frames \
  "$PROJECT_ROOT/public/demo-recordings/main-ui-demo.mp4" \
  "$PROJECT_ROOT/public/ui/frames"

materialize_frames \
  "$PROJECT_ROOT/public/demo-recordings/mine-ui-demo.mp4" \
  "$PROJECT_ROOT/public/ui/user-recordings/mine" \
  95 \
  mine

audio_source="demo"
if [[ -f "$PROJECT_ROOT/audio-style.json" ]] && grep -Eq '"source"[[:space:]]*:[[:space:]]*"generated"' "$PROJECT_ROOT/audio-style.json"; then
  if ! command -v python3 >/dev/null; then
    echo "audio-style.json requests generated music, but python3 is unavailable" >&2
    exit 1
  fi
  audio_source="generated"
fi

if [[ ! -f "$PROJECT_ROOT/public/audio/soundtrack.wav" && "$audio_source" == "generated" ]]; then
  python3 "$PROJECT_ROOT/scripts/generate_soundtrack.py" \
    --config "$PROJECT_ROOT/audio-style.json" \
    --output "$PROJECT_ROOT/public/audio/soundtrack.wav" \
    --force
elif [[ ! -f "$PROJECT_ROOT/public/audio/soundtrack.wav" ]]; then
  mkdir -p "$PROJECT_ROOT/public/audio"
  "$FFMPEG_BIN" -hide_banner -loglevel error -y \
    -i "$PROJECT_ROOT/public/demo-recordings/demo-soundtrack.mp3" \
    -ar 48000 -ac 2 -c:a pcm_s16le \
    "$PROJECT_ROOT/public/audio/soundtrack.wav"
fi

printf 'DEMO_ASSETS_READY|main=950|mine=95|audio=%s\n' "$audio_source"
