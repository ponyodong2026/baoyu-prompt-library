import { existsSync, mkdirSync, writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { spawnSync } from 'child_process';
import type { GenerateOptions, MarkdownPrompt, JsonPrompt } from './types';
import { PromptManager } from './prompt-manager';

export class ImageGenerator {
  private manager: PromptManager;
  private geminiWebPath: string;

  constructor(manager: PromptManager, skillsBaseDir: string) {
    this.manager = manager;
    this.geminiWebPath = join(skillsBaseDir, 'baoyu-gemini-web', 'scripts', 'main.ts');
  }

  /**
   * Generate image using a prompt
   */
  async generate(options: GenerateOptions): Promise<void> {
    const { promptName, input, output, model, backend = 'gemini-web' } = options;

    // Get prompt
    const prompt = this.manager.read(promptName);
    if (!prompt) {
      throw new Error(`Prompt not found: ${promptName}`);
    }

    // Prepare prompt text
    let promptText = '';

    if ('content' in prompt) {
      promptText = prompt.content;
      // Replace placeholders
      if (input) {
        promptText = promptText.replace(/\[城市名称\]/g, input);
        promptText = promptText.replace(/\[.*?\]/g, input);
      }
    } else {
      // JSON prompt - convert to text description
      promptText = this.jsonToPromptText(prompt, input);
    }

    // Ensure output directory exists
    const outputDir = dirname(output);
    if (!existsSync(outputDir)) {
      mkdirSync(outputDir, { recursive: true });
    }

    // Save prompt to temp file
    const tempPromptFile = join('/tmp', `prompt-${Date.now()}.md`);
    writeFileSync(tempPromptFile, promptText, 'utf-8');

    console.log(`\n🎨 Generating image using prompt: ${promptName}\n`);
    console.log(`📝 Prompt preview:\n${promptText.slice(0, 300)}...\n`);

    // Generate using Gemini Web
    if (backend === 'gemini-web') {
      await this.generateWithGeminiWeb(tempPromptFile, output, model);
    } else {
      throw new Error(`Unsupported backend: ${backend}`);
    }

    console.log(`\n✅ Image generated: ${output}\n`);
  }

  /**
   * Generate using Gemini Web
   */
  private async generateWithGeminiWeb(
    promptFile: string,
    output: string,
    model?: string
  ): Promise<void> {
    if (!existsSync(this.geminiWebPath)) {
      throw new Error('Gemini Web skill not found. Please install baoyu-gemini-web first.');
    }

    const args = ['run', this.geminiWebPath, '--promptfiles', promptFile, '--image', output];

    if (model) {
      args.push('--model', model);
    }

    const result = spawnSync('bun', args, {
      stdio: 'inherit',
      cwd: dirname(this.geminiWebPath)
    });

    if (result.status !== 0) {
      throw new Error(`Image generation failed with exit code: ${result.status}`);
    }
  }

  /**
   * Convert JSON prompt to text
   */
  private jsonToPromptText(prompt: JsonPrompt, input?: string): string {
    let text = '';

    // Subject
    if (prompt.subject) {
      if (typeof prompt.subject === 'string') {
        text += prompt.subject;
      } else {
        // Handle IP_Name replacement
        if (prompt.subject.IP_Name && input) {
          prompt.subject.IP_Name = input;
        }
        text += JSON.stringify(prompt.subject, null, 2);
      }
    }

    // Description
    if (prompt.subject?.description) {
      text += '\n\n' + prompt.subject.description;
      if (input) {
        text = text.replace(/\[IP Name\]/gi, input);
      }
    }

    // Photography/Style
    if (prompt.photography) {
      text += '\n\nPhotography Style:\n';
      text += Object.entries(prompt.photography)
        .map(([key, value]) => `${key}: ${value}`)
        .join('\n');
    }

    // Background
    if (prompt.background?.setting) {
      text += '\n\nBackground: ' + prompt.background.setting;
    }

    // The Vibe
    if (prompt.the_vibe?.mood) {
      text += '\n\nMood: ' + prompt.the_vibe.mood;
    }

    // Constraints
    if (prompt.constraints?.must_keep) {
      text += '\n\nMust keep: ' + prompt.constraints.must_keep.join(', ');
    }

    if (prompt.constraints?.avoid) {
      text += '\n\nAvoid: ' + prompt.constraints.avoid.join(', ');
    }

    // Negative prompt
    if (prompt.negative_prompt) {
      text += '\n\nNegative prompt: ' + prompt.negative_prompt.join(', ');
    }

    return text;
  }
}
