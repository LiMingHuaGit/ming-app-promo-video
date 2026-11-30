<div align="center">
  <a href="https://ming-app-promo-video.liminghua.fyi/">
    <img src="./landing/public/og.jpg" alt="ming-app-promo-video——把 App 录屏变成有镜头语言的 3D 宣传视频" width="100%" />
  </a>
</div>

当前 Skill 版本：`1.1.0`。每次调用都会检查公开仓库中的 `VERSION`；发现新版本时提醒用户，但不会自动覆盖 cc-switch 真源。

<div align="center">
  <h1>ming-app-promo-video</h1>
  <p><strong>把真实 App 录屏，变成有镜头语言的 3D 宣传视频。</strong></p>
  <p>一个开源 Agent Skill：使用 Remotion、Three.js 与 Excalidraw，完成 16:9 / 9:16 宣传片的分镜、编排、审核与高清交付。</p>
  <p>
    <a href="./README.md">English</a> ·
    <a href="https://ming-app-promo-video.liminghua.fyi/">产品落地页</a> ·
    <a href="./SKILL.md">Skill 入口</a> ·
    <a href="./SECURITY_AUDIT.md">安全审计</a>
  </p>
  <p>
    <img alt="MIT 许可证" src="https://img.shields.io/badge/license-MIT-101014?style=flat-square" />
    <img alt="支持 16:9 与 9:16" src="https://img.shields.io/badge/formats-16%3A9%20%2B%209%3A16-ff4f8b?style=flat-square" />
    <img alt="Remotion 与 Three.js" src="https://img.shields.io/badge/render-Remotion%20%2B%20Three.js-e8e9ed?style=flat-square&labelColor=101014" />
    <img alt="安全审计通过" src="https://img.shields.io/badge/security-0%20known%20vulnerabilities-39b76d?style=flat-square" />
  </p>
</div>

## 可以产出什么

| 横屏发布版 | 竖屏信息流版 |
| --- | --- |
| [![16:9 横屏宣传视频预览](./landing/public/assets/horizontal-poster.webp)](https://ming-app-promo-video.liminghua.fyi/#showcase) | [![9:16 竖屏宣传视频预览](./landing/public/assets/vertical-poster.webp)](https://ming-app-promo-video.liminghua.fyi/#showcase) |
| 适合官网 Hero、产品发布、桌面演示 | 适合社交信息流、产品预告、移动端分发 |

用户提供的真实 App 页面会被放进 3D 手机模型中。Skill 不会重绘、改色或凭空创造产品 UI。

## 制作流程

| 阶段 | 处理内容 | 可审阅产物 |
| --- | --- | --- |
| `01 / ENV GATE` | 开工前检查 Node.js、FFmpeg、Python 与可选音频 QA 依赖。 | 缺失依赖、安装能力与具体影响报告 |
| `02 / INPUT AUDIT` | 通过压缩联系表审核录屏；必要时把一两个合并录屏拆成命名功能片段。 | 拆分清单、时间区间表、压缩审核图 |
| `03 / STORYBOARD` | 根据产品、目标语言、已确认文案与功能亮点改造内置九镜头 Excalidraw 画布。 | 可编辑 `.excalidraw` 分镜与 `STORYBOARD_PLAN.json` |
| `04 / 3D COMPOSE` | 把真实页面放进 Three.js 手机，编排页面滑动、直接切换、文案和机身旋转。 | 横屏或竖屏半分辨率预览 |
| `05 / PRODUCT MODE` | 复刻 Demo 时保留完整猫咪元素；非猫产品自动移除猫动画、文案、音频与品牌素材。 | 产品专属场景与素材配置 |
| `06 / DELIVERY QA` | 检查转场动作条、安全区、时长、帧率、音频、同步与峰值后再渲染高清。 | 正式视频、`SPEC.md`、`VERIFY.md` 与实际使用素材归档 |

## 需要准备什么

产品模式通常需要六组录屏，而不是九个独立文件：

1. 首页或产品主页面。
2. 核心功能 1。
3. 核心功能 2。
4. 核心功能 3，或高价值详情/实时状态。
5. 进步、历史、统计或回顾页面。
6. 最终操作与收尾页面。

另外需要 App 图标、准确产品名与 tagline、三到五条已确认产品亮点、目标语言和目标画幅。也可以只提供一段连续录屏：Skill 会先拆分并展示结果，再进入分镜阶段。

完整要求见[素材准备清单](./references/material-preparation.md)与[输入契约](./references/input-contract.md)。

## 快速开始

### 安装 Skill

```bash
git clone https://github.com/LiMingHuaGit/ming-app-promo-video.git ~/ming-app-promo-video

# Codex
ln -s ~/ming-app-promo-video ~/.codex/skills/ming-app-promo-video

# Claude Code
ln -s ~/ming-app-promo-video ~/.claude/skills/ming-app-promo-video
```

如果你的 Skill 由 cc-switch 管理，应直接导入这个 GitHub 仓库，不要再创建一份不受管理的重复副本。

### 渲染内置低清结构 Demo

```bash
cd ~/ming-app-promo-video
bash scripts/check_environment.sh
bash scripts/scaffold_project.sh ./demo-project
cd demo-project
npm ci
npm run render:preview
```

内置素材是低分辨率版本，并且只保留标准成片实际使用的录屏帧。它足以复刻结构，但不能冒充用户品牌的最终正式成片。

### 生成产品宣传视频

在 Codex 或 Claude Code 中调用 Skill，并提供产品素材：

```text
$ming-app-promo-video

请为我的 App 制作 16:9 和 9:16 宣传视频。
这里是录屏、图标、确认文案、产品亮点和目标语言。
```

Skill 会在编辑或渲染之前先说明缺失的依赖与素材。

## Demo 模式与产品模式

- **Demo 复刻**保留毛线球与猫咪开场、猫组件、猫叫、示例图标、示例文案，以及由代码重新生成的标准背景音乐。
- **产品模式**使用用户提供的品牌与录屏。如果猫咪与产品无关，会自动移除猫动画、猫专属文案/组件、猫叫和示例图标。
- 所有 Demo 与产品路径默认使用确定性合成代码、节拍数据和种子 `7`，重新生成已通过验收的 33 秒 betterMeAndCat/Tessel 配乐；只有用户明确确认时才切换其他生成预设。每次渲染都会刷新音轨并拒绝持续静态嗡声。

详细规则见 [product-mode.md](./references/product-mode.md) 与 [audio-generation.md](./references/audio-generation.md)。

## 仓库结构

```text
ming-app-promo-video/
├── SKILL.md                         # Agent 工作流与路由入口
├── references/                      # 产品、分镜、音频与 QA 规则
├── scripts/                         # 环境、脚手架、分镜与录屏拆分工具
├── assets/
│   ├── storyboard-template/         # 可编辑九镜头 Excalidraw 源文件
│   └── remotion-template/           # 横屏＋竖屏 Remotion/Three.js 工程
├── landing/                         # 中英文产品落地页
├── SECURITY_AUDIT.md                # 密钥、隐私、依赖与素材风险审计
└── ASSET_NOTICE.md                  # Demo 媒体与品牌素材说明
```

## 质量与安全

- 默认不会读取高清原始图片；审核前先生成并读取压缩缩略图或联系表。
- `gitleaks` 未在公开仓库中发现凭据或私钥。
- 发布时维护的 npm 锁文件已知漏洞数量为 0。
- 原先无法证明来源的猫叫录音已替换为 [`generate_cat_meow.py`](./assets/remotion-template/scripts/generate_cat_meow.py) 生成的确定性合成音效。
- 完整结果见[安全与隐私审计](./SECURITY_AUDIT.md)。

## 致谢

本 Skill 参考并借鉴了 [Leonxlnx/claude-launchvideo](https://github.com/Leonxlnx/claude-launchvideo)。感谢 Leonxlnx 与项目贡献者以 MIT License 公开分享他们的工作。

## 许可证

源代码、脚本与 Skill 指令使用 [MIT License](./LICENSE)。内置 Demo 媒体与品牌素材条款见 [ASSET_NOTICE.md](./ASSET_NOTICE.md)。
