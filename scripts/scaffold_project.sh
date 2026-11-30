#!/usr/bin/env bash
set -euo pipefail

if [[ $# -ne 1 ]]; then
  echo "usage: $0 <new-project-directory>" >&2
  exit 2
fi

DEST="$1"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
TEMPLATE="$(cd "$SCRIPT_DIR/../assets/remotion-template" && pwd)"

if [[ -e "$DEST" ]]; then
  echo "destination already exists: $DEST" >&2
  exit 1
fi

mkdir -p "$DEST"
cp -R "$TEMPLATE/." "$DEST/"
"$DEST/scripts/materialize-demo-assets.sh"
echo "created app-promo project: $DEST"

