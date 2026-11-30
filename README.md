<div align="center">
  <a href="https://ming-app-promo-video.liminghua.fyi/">
    <img src="./landing/public/og.jpg" alt="ming-app-promo-video — Turn app recordings into cinematic 3D launch videos" width="100%" />
  </a>
</div>

Current Skill version: `1.1.1`. Each invocation checks the public `VERSION` file and reports when an update is available; it never updates the cc-switch source automatically.

<div align="center">
  <h1>ming-app-promo-video</h1>
  <p><strong>Turn real app recordings into cinematic 3D launch videos.</strong></p>
  <p>An open-source Agent Skill for storyboarding, composing, reviewing, and delivering polished 16:9 and 9:16 app-promo films with Remotion, Three.js, and Excalidraw.</p>
  <p>
    <a href="./README.zh-CN.md">简体中文</a> ·
    <a href="https://ming-app-promo-video.liminghua.fyi/">Live site</a> ·
    <a href="./SKILL.md">Skill entrypoint</a> ·
    <a href="./SECURITY_AUDIT.md">Security audit</a>
  </p>
  <p>
    <img alt="License MIT" src="https://img.shields.io/badge/license-MIT-101014?style=flat-square" />
    <img alt="Formats 16:9 and 9:16" src="https://img.shields.io/badge/formats-16%3A9%20%2B%209%3A16-ff4f8b?style=flat-square" />
    <img alt="Remotion and Three.js" src="https://img.shields.io/badge/render-Remotion%20%2B%20Three.js-e8e9ed?style=flat-square&labelColor=101014" />
    <img alt="Security audit passed" src="https://img.shields.io/badge/security-0%20known%20vulnerabilities-39b76d?style=flat-square" />
  </p>
</div>

## What it produces

| Horizontal launch film | Vertical social film |
| --- | --- |
| [![16:9 horizontal promo preview](./landing/public/assets/horizontal-poster.webp)](https://ming-app-promo-video.liminghua.fyi/#showcase) | [![9:16 vertical promo preview](./landing/public/assets/vertical-poster.webp)](https://ming-app-promo-video.liminghua.fyi/#showcase) |
| Website heroes, launch presentations, and desktop viewing | Social feeds, product teasers, and mobile-first distribution |

The supplied app UI stays inside a real 3D phone. The Skill does not redraw, recolor, or invent the product interface.

## Production workflow

| Stage | What happens | Reviewable output |
| --- | --- | --- |
| `01 / ENV GATE` | Check Node.js, FFmpeg, Python, and optional audio-QA dependencies before project work. | Missing-dependency report with impact and installation options |
| `02 / INPUT AUDIT` | Review recordings through compressed contact sheets. Split one or two merged recordings into named feature clips when needed. | Split manifest, clip table, and compressed review sheet |
| `03 / STORYBOARD` | Adapt the bundled nine-shot Excalidraw canvas to the product, language, approved copy, and feature highlights. | Editable `.excalidraw` storyboard and `STORYBOARD_PLAN.json` |
| `04 / 3D COMPOSE` | Place real UI frames inside a Three.js phone; choreograph screen slides, direct cuts, copy, and device rotation. | Half-resolution horizontal or vertical preview |
| `05 / PRODUCT MODE` | Keep the complete cat demo when reproducing the canonical sample, or remove cat visuals, copy, sound, and branding for non-cat products. | Product-specific scene and asset configuration |
| `06 / DELIVERY QA` | Inspect transition strips, safe areas, duration, frame rate, audio, sync, and peak before rendering HD. | Final video, `SPEC.md`, `VERIFY.md`, and used-assets archive |

## What to prepare

Product mode normally needs six recording groups—not nine separate files:

1. Home or primary page.
2. Core feature 1.
3. Core feature 2.
4. Core feature 3 or a high-value detail/live state.
5. Progress, history, analytics, or recap.
6. Final action and closing page.

Also provide the app icon, exact product name and tagline, three to five approved highlights, target language, and desired format. One continuous recording is acceptable: the Skill can split and present it for review before storyboarding.

See the complete [material preparation checklist](./references/material-preparation.md) and [input contract](./references/input-contract.md).

## Quick start

### Install as a Skill

```bash
git clone https://github.com/LiMingHuaGit/ming-app-promo-video.git ~/ming-app-promo-video

# Codex
ln -s ~/ming-app-promo-video ~/.codex/skills/ming-app-promo-video

# Claude Code
ln -s ~/ming-app-promo-video ~/.claude/skills/ming-app-promo-video
```

If cc-switch manages your Skills, import this GitHub repository instead of creating another unmanaged copy.

### Render the bundled structural demo

```bash
cd ~/ming-app-promo-video
bash scripts/check_environment.sh
bash scripts/scaffold_project.sh ./demo-project
cd demo-project
npm ci
npm run render:preview
```

The bundled assets are intentionally low-resolution and contain only the frames used by the canonical films. They are sufficient for structural reproduction, not for claiming a user-branded final production.

### Create a product film

Invoke the Skill in Codex or Claude Code and supply the product materials:

```text
$ming-app-promo-video

Create a 16:9 and 9:16 promo for my app. Here are the recordings,
icon, approved copy, product highlights, and target language.
```

The Skill will report missing dependencies and materials before editing or rendering.

## Demo mode vs. product mode

- **Demo reproduction** keeps the yarn-and-cat opening, cat widgets, meow, demo icon, demo copy, and canonical regenerated soundtrack.
- **Product mode** uses the supplied branding and recordings. If cats are not genuinely part of the product, the Skill removes mascot visuals, cat-only copy/widgets, meow audio, and the demo icon automatically.
- Every demo and product path regenerates the approved 33-second betterMeAndCat/Tessel soundtrack from deterministic synthesis code, cue data and seed `7`. A different generated preset is opt-in only. Every render refreshes the soundtrack and rejects persistent static tonal hum.

Read [product-mode.md](./references/product-mode.md) and [audio-generation.md](./references/audio-generation.md) for the maintained behavior.

## Repository map

```text
ming-app-promo-video/
├── SKILL.md                         # Agent workflow and routing
├── references/                      # Product, storyboard, audio, and QA guidance
├── scripts/                         # Environment, scaffold, storyboard, and split helpers
├── assets/
│   ├── storyboard-template/         # Editable nine-shot Excalidraw source
│   └── remotion-template/           # Horizontal + vertical Remotion/Three.js kit
├── landing/                         # Bilingual product landing page
├── SECURITY_AUDIT.md                # Secret, privacy, dependency, and asset review
└── ASSET_NOTICE.md                  # Demo media and branding terms
```

## Quality and safety

- High-resolution source images are not loaded for review by default; the workflow creates and inspects compressed thumbnails or contact sheets first.
- `gitleaks` found no credentials or private keys in the published repository.
- The maintained npm lockfile reports zero known vulnerabilities at publication time.
- The previously undocumented meow recording was replaced with a deterministic synthetic asset generated by [`generate_cat_meow.py`](./assets/remotion-template/scripts/generate_cat_meow.py).
- Read the complete [security and privacy audit](./SECURITY_AUDIT.md).

## Acknowledgements

This Skill references and draws inspiration from [Leonxlnx/claude-launchvideo](https://github.com/Leonxlnx/claude-launchvideo). Thanks to Leonxlnx and the project contributors for sharing their work under the MIT License.

## License

Source code, scripts, and Skill instructions are released under the [MIT License](./LICENSE). See [ASSET_NOTICE.md](./ASSET_NOTICE.md) for the bundled demo media and branding terms.
