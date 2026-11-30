# Security and Privacy Audit

- Audit date: 2026-11-30
- Intended visibility: Private GitHub backup
- Scope: Skill instructions, scripts, references, Remotion source, lockfile, demo media, images, audio, storyboard, and 3D model

## Results

- Secret scanning: `gitleaks 8.30.1` reported 0 findings across the repository.
- Pattern scanning: No API keys, access tokens, private keys, passwords, credential files, personal email addresses, or machine-specific absolute user paths were found.
- Metadata review: No author, owner, GPS, or location metadata was found in bundled media. Two generated contact sheets contain only FFmpeg software comments.
- Visual privacy review: Compressed contact sheets of both bundled demo recordings showed only BetterMeAndCat demo UI and the example cat name `Orange`; no personal email address, phone number, real name, or account identifier was visible.
- Script behavior: The maintained scripts operate on explicit local inputs and outputs. No credential access, keychain access, telemetry, upload, remote API call, or hidden network transmission was found. Rendering and validation invoke local Node.js, Python, FFmpeg, and FFprobe tools.
- Syntax and validation: Python compilation, shell syntax checks, Skill validation, and TypeScript type checking passed.
- Dependency audit: The original lockfile reported 12 advisories: 1 critical, 10 high, and 1 moderate. Compatible lockfile updates moved Remotion to 4.0.547 and patched Next.js, Sharp, Zod, source-map-js, and fast-uri. A fresh `npm ci` and `npm audit` then reported 0 vulnerabilities.
- Git hygiene: `.DS_Store`, dependency folders, generated frames, recordings, renders, contact sheets, logs, environment files, and generated audio outputs are excluded from future commits.

## Residual risks

- The repository bundles product recordings, an App icon, cat animation assets, audio, and a 3D phone model. These are not credential leaks, but their redistribution rights must be confirmed before changing the repository from private to public.
- The repository has no declared repository-wide public license. Keep it private unless the owner chooses a license and confirms all bundled assets are compatible with that license.
- The Skill acknowledges and draws inspiration from `Leonxlnx/claude-launchvideo`, which is published under the MIT License. The acknowledgement is a conceptual/reference attribution, not a claim that this Skill was installed from that repository.
- Scripts that accept output directories can write generated files to user-selected locations. Review command arguments before running them on untrusted plans or paths.

## Verification commands

```bash
gitleaks dir . --no-banner --redact
npm audit --package-lock-only --registry=https://registry.npmjs.org
npm ci --registry=https://registry.npmjs.org
npm run typecheck
python3 -m py_compile scripts/*.py assets/remotion-template/scripts/*.py
bash -n scripts/*.sh assets/remotion-template/scripts/*.sh
```
