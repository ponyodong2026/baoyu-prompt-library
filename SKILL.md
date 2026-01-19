# Prompt Library

Browse, search, and use high-quality AI prompts from Guizang's collection.

## Features

- 📚 Browse 16+ image generation prompts
- 🎬 Video generation prompts
- 🔍 Search prompts by keyword
- 🎨 Direct image generation using prompts
- 🌐 Support for multiple AI models (Seedream, Nano Banana Pro, etc.)

## Usage

### List all prompts
```bash
/baoyu-prompt-library list
/baoyu-prompt-library list --category image
/baoyu-prompt-library list --category video
```

### Search prompts
```bash
/baoyu-prompt-library search "PPT"
/baoyu-prompt-library search "城市"
/baoyu-prompt-library search "poster" --category image
```

### View prompt details
```bash
/baoyu-prompt-library view "云端岛屿城市海报"
/baoyu-prompt-library view "Anthropic 风格的PPT生成"
```

### Generate image using prompt
```bash
/baoyu-prompt-library generate "云端岛屿城市海报" --input "北京" --output beijing-sky.png
/baoyu-prompt-library generate "Anthropic 风格的PPT生成" --input article.md --output ppt-slides/
```

## Prompt Categories

### Image Prompts (16+)
- Happy New Year Poster
- Merry Christmas Poster
- 云端岛屿城市海报
- 任意领域从夯到拉打分
- 屏幕使用时长可视化海报
- 影视剧、小说、游戏场景海报
- 影视剧、小说、游戏武器海报
- 矢量插画风格PPT生成
- 诺基亚手机照片滤镜
- 邪恶大香蕉吐槽世间万物
- Anthropic 风格的PPT生成
- 天气移轴 Q 版模型
- 渐变拟物玻璃卡片风格 PPT
- 玻璃瓶微缩地点模型
- 社交媒体信息展示卡片
- 3D信息图

### Video Prompts (1+)
- 首尾帧视频生成提示词

## Options

| Option | Description |
|--------|-------------|
| `list` | List all available prompts |
| `search <keyword>` | Search prompts by keyword |
| `view <name>` | View detailed prompt information |
| `generate <name>` | Generate image/video using the prompt |
| `--category <type>` | Filter by category (image/video) |
| `--input <data>` | Input data for prompt variables |
| `--output <path>` | Output file path |
| `--model <name>` | AI model to use (default: auto-detect from prompt) |

## Prompt Structure

### Markdown Prompts (.md)
```markdown
## Prompt Title

### 适用模型
- Model 1
- Model 2

### 提示词
[Detailed prompt description...]
```

### JSON Prompts (.json)
```json
{
  "applicable_models": ["Model1", "Model2"],
  "subject": {...},
  "accessories": {...},
  "constraints": {...}
}
```

## Integration with Image Generation

This skill integrates with `baoyu-gemini-web` for direct image generation:

```bash
# Generate using Gemini Web
/baoyu-prompt-library generate "云端岛屿城市海报" --input "上海" --output shanghai.png --backend gemini-web
```

## Examples

### Example 1: List all PPT-related prompts
```bash
/baoyu-prompt-library search "PPT"
```

### Example 2: Generate a city poster
```bash
/baoyu-prompt-library generate "云端岛屿城市海报" --input "成都" --output chengdu-sky.png
```

### Example 3: View Anthropic-style PPT prompt
```bash
/baoyu-prompt-library view "Anthropic 风格的PPT生成"
```

## File Structure

```
~/.claude/skills/baoyu-prompt-library/
├── SKILL.md
├── package.json
├── scripts/
│   ├── main.ts
│   ├── types.ts
│   ├── prompt-manager.ts
│   └── image-generator.ts
└── prompts/
    ├── image/
    │   ├── *.md
    │   └── *.json
    └── video/
        └── *.md
```

## Credits

All prompts are created by Guizang (归藏).

Original repository: https://github.com/op7418/guizang-s-prompt

## License

MIT
