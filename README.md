# ming-app-promo-video

Open-source Agent Skill for producing polished 16:9 and 9:16 Remotion app-promo videos from real App recordings.

The Skill includes:

- A reusable nine-scene Excalidraw storyboard template.
- Horizontal and vertical Remotion/Three.js production templates.
- Low-resolution demo recordings and the assets required for a first structural render.
- Product/demo routing, multilingual copy routing, recording splitting, optional procedural music, and delivery checks.

The maintained Skill entrypoint is [`SKILL.md`](SKILL.md). Provenance and external acknowledgements are recorded in [`SOURCE.md`](SOURCE.md). The publication-time privacy, secret, dependency, and asset-risk review is recorded in [`SECURITY_AUDIT.md`](SECURITY_AUDIT.md). The product landing page is available at [ming-app-promo-video.liminghua.fyi](https://ming-app-promo-video.liminghua.fyi/).

This Skill references and draws inspiration from [Leonxlnx/claude-launchvideo](https://github.com/Leonxlnx/claude-launchvideo). Thanks to Leonxlnx and the project contributors for sharing their work under the MIT License.

## Install

```bash
git clone https://github.com/LiMingHuaGit/ming-app-promo-video.git
ln -s "$PWD/ming-app-promo-video" ~/.codex/skills/ming-app-promo-video
```

Use `~/.claude/skills/ming-app-promo-video` as the link target for Claude Code. If cc-switch manages your Skills, import this repository as a local or GitHub Skill instead of creating a second unmanaged copy.

## License

Source code and Skill instructions are released under the [MIT License](LICENSE). See [ASSET_NOTICE.md](ASSET_NOTICE.md) for the bundled demo media and branding terms.
