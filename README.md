# 📚 Prompt Library Skill

Browse, search, and use high-quality AI prompts from Guizang's collection.

## ✨ Features

- 📚 **17+ Premium Prompts**: Curated collection of image and video generation prompts
- 🔍 **Smart Search**: Find prompts by keyword with intelligent scoring
- 👀 **Preview**: View detailed prompt information before using
- 🎨 **Direct Generation**: Generate images using prompts with Gemini Web integration
- 📊 **Statistics**: Track your prompt library usage

## 🚀 Quick Start

### Installation

This skill is designed to work with Claude Code. Place it in your Claude skills directory:

```bash
~/.claude/skills/baoyu-prompt-library/
```

### Basic Usage

```bash
# List all prompts
/baoyu-prompt-library list

# Search for specific prompts
/baoyu-prompt-library search "PPT"

# View a prompt
/baoyu-prompt-library view "云端岛屿城市海报"

# Generate image (requires baoyu-gemini-web skill)
/baoyu-prompt-library generate "云端岛屿城市海报" \
  --input "北京" \
  --output beijing-sky.png
```

## 📖 Commands

### `list` - Browse all prompts

```bash
# List all prompts
/baoyu-prompt-library list

# Filter by category
/baoyu-prompt-library list --category image
/baoyu-prompt-library list --category video
```

### `search` - Find prompts

```bash
# Search by keyword
/baoyu-prompt-library search "城市"
/baoyu-prompt-library search "PPT" --category image
```

### `view` - View prompt details

```bash
# View in pretty format (default)
/baoyu-prompt-library view "Anthropic 风格的PPT生成"

# View raw content
/baoyu-prompt-library view "云端岛屿城市海报" --format raw

# View as JSON
/baoyu-prompt-library view "HappyNewYearPoster" --format json
```

### `generate` - Create images

```bash
# Basic generation
/baoyu-prompt-library generate "云端岛屿城市海报" \
  --input "上海" \
  --output shanghai.png

# Specify model
/baoyu-prompt-library generate "社交媒体信息展示卡片" \
  --input "My Content" \
  --output card.png \
  --model gemini-2.5-pro
```

### `stats` - View statistics

```bash
/baoyu-prompt-library stats
```

## 📦 Available Prompts

### 🖼️ Image Prompts (16)

1. **Happy New Year Poster** - Festive 3D felt-style New Year cards
2. **Merry Christmas Poster** - Christmas greeting card designs
3. **云端岛屿城市海报** - Floating island city posters
4. **任意领域从夯到拉打分** - Domain rating visualization
5. **屏幕使用时长可视化海报** - Screen time visualization posters
6. **影视剧、小说、游戏场景海报** - Scene posters for media content
7. **影视剧、小说、游戏武器海报** - Weapon posters for media content
8. **矢量插画风格PPT生成** - Vector illustration PPT slides
9. **诺基亚手机照片滤镜** - Nokia phone photo filter style
10. **邪恶大香蕉吐槽世间万物** - Evil banana roasting memes
11. **Anthropic 风格的PPT生成** - Anthropic-style PPT design
12. **天气移轴 Q 版模型** - Weather tilt-shift Q-version models
13. **渐变拟物玻璃卡片风格 PPT** - Gradient glass card PPT
14. **玻璃瓶微缩地点模型** - Glass bottle miniature locations
15. **社交媒体信息展示卡片** - Social media info cards
16. **3D信息图** - 3D infographics

### 🎬 Video Prompts (1)

1. **首尾帧视频生成提示词** - First/last frame video generation

## 🎨 Supported AI Models

- Seedream
- Nano Banana Pro
- GPT-Image
- Gemini Web (via baoyu-gemini-web skill)

## 🔧 Requirements

- **Bun runtime**: For running TypeScript scripts
- **baoyu-gemini-web skill**: For image generation functionality (optional)

## 📁 File Structure

```
baoyu-prompt-library/
├── SKILL.md                  # Skill documentation
├── README.md                 # This file
├── package.json              # Project configuration
├── scripts/
│   ├── main.ts              # CLI entry point
│   ├── types.ts             # Type definitions
│   ├── prompt-manager.ts    # Prompt management logic
│   └── image-generator.ts   # Image generation integration
└── prompts/
    ├── image/               # Image generation prompts
    │   ├── *.md            # Markdown prompts
    │   └── *.json          # JSON prompts
    └── video/               # Video generation prompts
        └── *.md
```

## 🎯 Use Cases

### 1. Quick Prompt Discovery

```bash
# Find all poster-related prompts
/baoyu-prompt-library search "海报"

# Find PPT generation prompts
/baoyu-prompt-library search "PPT"
```

### 2. Generate Marketing Materials

```bash
# Create a city poster for marketing
/baoyu-prompt-library generate "云端岛屿城市海报" \
  --input "深圳" \
  --output marketing/shenzhen-poster.png
```

### 3. Create Presentations

```bash
# Generate Anthropic-style PPT slides
/baoyu-prompt-library generate "Anthropic 风格的PPT生成" \
  --input article.md \
  --output slides/
```

### 4. Social Media Content

```bash
# Create social media info cards
/baoyu-prompt-library generate "社交媒体信息展示卡片" \
  --input "Product Launch 🚀" \
  --output social-card.png
```

## 🤝 Contributing

Prompts in this library are curated from [Guizang's Prompt Repository](https://github.com/op7418/guizang-s-prompt).

To add new prompts:

1. Place `.md` or `.json` prompt files in `prompts/image/` or `prompts/video/`
2. Follow the existing format structure
3. The skill will automatically index new prompts on next run

## 📄 Prompt Format

### Markdown Format

```markdown
## Prompt Title

### 适用模型
- Model 1
- Model 2

### 提示词
[Your detailed prompt description here]
```

### JSON Format

```json
{
  "applicable_models": ["Model1", "Model2"],
  "subject": {
    "description": "..."
  },
  "constraints": {
    "must_keep": [],
    "avoid": []
  }
}
```

## 📜 Credits

- **Prompt Creator**: Guizang (归藏)
- **Original Repository**: https://github.com/op7418/guizang-s-prompt
- **Skill Developer**: Baoyu

## 📄 License

MIT License

---

**Made with ❤️ for Claude Code users**
