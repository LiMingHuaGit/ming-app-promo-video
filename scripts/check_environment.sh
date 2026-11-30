#!/usr/bin/env bash
set -u

generated_audio=0
product_mode=0
while [[ $# -gt 0 ]]; do
  case "$1" in
    --generated-audio) generated_audio=1 ;;
    --product) product_mode=1 ;;
    *)
      echo "usage: $0 [--product] [--generated-audio]" >&2
      exit 2
      ;;
  esac
  shift
done

required_missing=0
optional_missing=0
brew_available=0
python_available=0
python_command=""
audio_qa_python=""
command -v brew >/dev/null 2>&1 && brew_available=1

report() {
  printf '%-10s %-22s %s\n' "$1" "$2" "$3"
}

check_command() {
  local name=$1
  local impact=$2
  local install_hint=$3
  if command -v "$name" >/dev/null 2>&1; then
    report REQUIRED "$name=OK" "$(command -v "$name")"
  else
    report REQUIRED "$name=MISSING" "impact=$impact; install=$install_hint"
    required_missing=$((required_missing + 1))
  fi
}

if command -v node >/dev/null 2>&1; then
  node_version="$(node --version 2>/dev/null || true)"
  node_major="${node_version#v}"
  node_major="${node_major%%.*}"
  if [[ "$node_major" =~ ^[0-9]+$ ]] && (( node_major >= 18 )); then
    report REQUIRED "node=OK" "$node_version $(command -v node)"
  else
    report REQUIRED "node=UNSUPPORTED" "found=${node_version:-unknown}; need>=18; install=nvm or Homebrew"
    required_missing=$((required_missing + 1))
  fi
else
  install="manual"
  (( brew_available )) && install="brew install node"
  [[ -n "${NVM_DIR:-}" ]] && install="nvm install 24"
  report REQUIRED "node=MISSING" "impact=Remotion cannot install or render; install=$install"
  required_missing=$((required_missing + 1))
fi

check_command npm "dependencies cannot be installed" "install Node.js with npm"
check_command npx "Remotion CLI cannot run" "install Node.js with npm"

ffmpeg_install="manual"
(( brew_available )) && ffmpeg_install="brew install ffmpeg"
check_command ffmpeg "demo assets, audio mixing and final encoding are blocked" "$ffmpeg_install"
check_command ffprobe "video and audio validation are blocked" "$ffmpeg_install"

if command -v python3 >/dev/null 2>&1; then
  python_available=1
  python_command="$(command -v python3)"
  python_requirement=OPTIONAL
  (( generated_audio || product_mode )) && python_requirement=REQUIRED
  report "$python_requirement" "python3=OK" "$(python3 --version 2>&1) $python_command"
else
  python_install="manual"
  (( brew_available )) && python_install="brew install python"
  if (( generated_audio || product_mode )); then
    report REQUIRED "python3=MISSING" "impact=product configuration, music recommendation or procedural generation is blocked; install=$python_install"
    required_missing=$((required_missing + 1))
  else
    report OPTIONAL "python3=MISSING" "impact=procedural music and deep sync/peak QA are unavailable; install=$python_install"
    optional_missing=$((optional_missing + 1))
  fi
fi

if (( python_available )); then
  if "$python_command" -c 'import numpy, scipy, soundfile' >/dev/null 2>&1; then
    audio_qa_python="$python_command"
  elif command -v conda >/dev/null 2>&1; then
    conda_base="$(conda info --base 2>/dev/null || true)"
    if [[ -n "$conda_base" && -x "$conda_base/bin/python3" ]] && "$conda_base/bin/python3" -c 'import numpy, scipy, soundfile' >/dev/null 2>&1; then
      audio_qa_python="$conda_base/bin/python3"
    fi
  fi

  if [[ -n "$audio_qa_python" ]]; then
    report OPTIONAL "audio-qa=OK" "numpy scipy soundfile via $audio_qa_python"
  else
    pip_install="python3 -m pip install numpy scipy soundfile"
    if ! python3 -m pip --version >/dev/null 2>&1; then
      pip_install="install pip, then numpy scipy soundfile"
    fi
    report OPTIONAL "audio-qa=MISSING" "impact=render continues but sync/true-peak analysis is skipped; install=$pip_install"
    optional_missing=$((optional_missing + 1))
  fi
fi

if (( brew_available )); then
  report INFO "installer=AVAILABLE" "Homebrew $(command -v brew)"
else
  report INFO "installer=LIMITED" "Homebrew not found; Node/Python managers may still be available"
fi

printf 'ENVIRONMENT_SUMMARY|required_missing=%d|optional_missing=%d|product_mode=%d|generated_audio=%d\n' \
  "$required_missing" "$optional_missing" "$product_mode" "$generated_audio"

if (( required_missing > 0 )); then
  exit 2
fi
