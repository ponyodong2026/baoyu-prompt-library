import { existsSync, readdirSync, readFileSync } from 'fs';
import { join, basename, extname, dirname } from 'path';
import type {
  PromptMetadata,
  MarkdownPrompt,
  JsonPrompt,
  SearchResult,
  ListOptions,
  ViewOptions
} from './types';

export class PromptManager {
  private promptsDir: string;
  private promptCache: Map<string, PromptMetadata> = new Map();

  constructor(baseDir: string) {
    this.promptsDir = join(baseDir, 'prompts');
    this.indexPrompts();
  }

  /**
   * Index all prompts in the prompts directory
   */
  private indexPrompts(): void {
    const categories = ['image', 'video', 'text'];

    for (const category of categories) {
      const categoryDir = join(this.promptsDir, category);
      if (!existsSync(categoryDir)) continue;

      const files = readdirSync(categoryDir);
      for (const file of files) {
        if (file.startsWith('.')) continue;

        const ext = extname(file);
        if (ext !== '.md' && ext !== '.json') continue;

        const filePath = join(categoryDir, file);
        const name = basename(file, ext);

        try {
          const metadata = this.extractMetadata(name, category as any, filePath, ext);
          this.promptCache.set(name, metadata);
        } catch (error) {
          console.error(`Failed to index ${file}:`, error);
        }
      }
    }
  }

  /**
   * Extract metadata from a prompt file
   */
  private extractMetadata(
    name: string,
    category: 'image' | 'video' | 'text',
    filePath: string,
    ext: string
  ): PromptMetadata {
    const format = ext === '.json' ? 'json' : 'markdown';
    const content = readFileSync(filePath, 'utf-8');

    let models: string[] = [];

    if (format === 'json') {
      try {
        const json = JSON.parse(content);
        models = json.applicable_models || [];
      } catch (e) {
        // Invalid JSON
      }
    } else {
      // Parse markdown to extract models
      const modelMatch = content.match(/###\s*适[配用]+模型\s*\n([\s\S]*?)(?:\n###|\n##|$)/);
      if (modelMatch) {
        models = modelMatch[1]
          .split('\n')
          .map(line => line.trim().replace(/^-\s*/, ''))
          .filter(line => line.length > 0);
      }
    }

    return {
      name,
      category,
      filePath,
      format,
      models
    };
  }

  /**
   * List all prompts
   */
  list(options: ListOptions = {}): PromptMetadata[] {
    let prompts = Array.from(this.promptCache.values());

    if (options.category) {
      prompts = prompts.filter(p => p.category === options.category);
    }

    return prompts.sort((a, b) => a.name.localeCompare(b.name));
  }

  /**
   * Search prompts by keyword
   */
  search(keyword: string, category?: 'image' | 'video' | 'text'): SearchResult[] {
    const results: SearchResult[] = [];
    const lowerKeyword = keyword.toLowerCase();

    for (const prompt of this.promptCache.values()) {
      if (category && prompt.category !== category) continue;

      const matchedFields: string[] = [];
      let score = 0;

      // Check name
      if (prompt.name.toLowerCase().includes(lowerKeyword)) {
        matchedFields.push('name');
        score += 10;
      }

      // Check models
      if (prompt.models.some(m => m.toLowerCase().includes(lowerKeyword))) {
        matchedFields.push('models');
        score += 5;
      }

      // Check file content
      const content = readFileSync(prompt.filePath, 'utf-8').toLowerCase();
      if (content.includes(lowerKeyword)) {
        matchedFields.push('content');
        score += 1;
      }

      if (matchedFields.length > 0) {
        results.push({ prompt, score, matchedFields });
      }
    }

    return results.sort((a, b) => b.score - a.score);
  }

  /**
   * Get a specific prompt by name
   */
  get(name: string): PromptMetadata | undefined {
    // Exact match
    if (this.promptCache.has(name)) {
      return this.promptCache.get(name);
    }

    // Fuzzy match
    for (const [key, value] of this.promptCache.entries()) {
      if (key.toLowerCase().includes(name.toLowerCase())) {
        return value;
      }
    }

    return undefined;
  }

  /**
   * Read and parse a prompt file
   */
  read(name: string): MarkdownPrompt | JsonPrompt | null {
    const metadata = this.get(name);
    if (!metadata) return null;

    const content = readFileSync(metadata.filePath, 'utf-8');

    if (metadata.format === 'json') {
      try {
        return JSON.parse(content) as JsonPrompt;
      } catch (e) {
        console.error(`Failed to parse JSON prompt: ${name}`);
        return null;
      }
    } else {
      return this.parseMarkdown(content);
    }
  }

  /**
   * Parse markdown prompt
   */
  private parseMarkdown(content: string): MarkdownPrompt {
    const titleMatch = content.match(/##\s+(.+)/);
    const title = titleMatch ? titleMatch[1].trim() : 'Untitled';

    const modelMatch = content.match(/###\s*适[配用]+模型\s*\n([\s\S]*?)(?:\n###|\n##|$)/);
    const models = modelMatch
      ? modelMatch[1]
          .split('\n')
          .map(line => line.trim().replace(/^-\s*/, ''))
          .filter(line => line.length > 0)
      : [];

    const promptMatch = content.match(/###\s*提示词\s*\n([\s\S]*?)(?:\n###|\n##|$)/);
    const promptContent = promptMatch ? promptMatch[1].trim() : content;

    return {
      title,
      models,
      content: promptContent,
      raw: content
    };
  }

  /**
   * Format prompt for display
   */
  format(name: string, options: ViewOptions = {}): string {
    const prompt = this.read(name);
    if (!prompt) return `Prompt not found: ${name}`;

    if (options.format === 'json') {
      return JSON.stringify(prompt, null, 2);
    }

    if (options.format === 'raw') {
      return 'raw' in prompt ? prompt.raw : JSON.stringify(prompt, null, 2);
    }

    // Pretty format (default)
    const metadata = this.get(name);
    if (!metadata) return '';

    let output = '';
    output += `📝 ${metadata.name}\n`;
    output += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;
    output += `📂 Category: ${metadata.category}\n`;
    output += `🎨 Models: ${metadata.models.join(', ') || 'Not specified'}\n`;
    output += `📄 Format: ${metadata.format}\n\n`;
    output += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n`;

    if ('content' in prompt) {
      output += `${prompt.content}\n`;
    } else {
      output += JSON.stringify(prompt, null, 2);
    }

    return output;
  }

  /**
   * Get statistics
   */
  stats(): { total: number; byCategory: Record<string, number>; byFormat: Record<string, number> } {
    const byCategory: Record<string, number> = {};
    const byFormat: Record<string, number> = {};

    for (const prompt of this.promptCache.values()) {
      byCategory[prompt.category] = (byCategory[prompt.category] || 0) + 1;
      byFormat[prompt.format] = (byFormat[prompt.format] || 0) + 1;
    }

    return {
      total: this.promptCache.size,
      byCategory,
      byFormat
    };
  }
}
