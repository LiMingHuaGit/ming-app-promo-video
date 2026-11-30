# Environment Gate

Resolve the directory containing `SKILL.md` as `SKILL_DIR`, then run the environment check before inspecting assets or scaffolding a project:

```bash
bash "$SKILL_DIR/scripts/check_environment.sh"
```

Use `--product` for user-product production. Add `--generated-audio` when the request includes Python-generated music:

```bash
bash "$SKILL_DIR/scripts/check_environment.sh" --product
bash "$SKILL_DIR/scripts/check_environment.sh" --product --generated-audio
```

## Required

- Node.js 18 or newer, npm and npx — required for Remotion installation and rendering.
- ffmpeg and ffprobe — required for demo materialization, audio mixing, encoding and validation.
- Python 3 — required for user-product configuration, soundtrack recommendation and generated music; optional only for a pure bundled-demo reproduction.

## Optional QA

`numpy`, `scipy` and `soundfile` enable audio-lag and true-peak analysis. Without them, rendering can continue, but the final result cannot claim verified sync or true peak.

Report all missing dependencies, whether an installer is available, and the concrete impact before installing anything. Do not silently install dependencies. If a required dependency is missing, pause project work until the user authorizes installation or chooses a reduced path. For this machine, use `ming-local-dependency-manager` when available for PATH, proxy and mirror guidance.
