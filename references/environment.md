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
- Python 3 — required for demo and product soundtrack generation, product configuration and soundtrack recommendation.

## Audio QA

`numpy`, `scipy`, `soundfile` and `pyloudnorm` are required for canonical demo synthesis, normalized fingerprint verification, background-music variation, audio-lag and true-peak analysis. Product renders must also reject persistent static tonal hum.

Report all missing dependencies, whether an installer is available, and the concrete impact before installing anything. Do not silently install dependencies. If a required dependency is missing, pause project work until the user authorizes installation or chooses a reduced path. For this machine, use `ming-local-dependency-manager` when available for PATH, proxy and mirror guidance.
