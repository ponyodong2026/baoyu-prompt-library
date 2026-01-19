#!/usr/bin/env bun

import { parseArgs } from 'util';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { PromptManager } from './prompt-manager';
import { ImageGenerator } from './image-generator';
import type { ListOptions, ViewOptions, GenerateOptions } from './types';

// Get base directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const BASE_DIR = join(__dirname, '..');
const SKILLS_DIR = join(BASE_DIR, '..');

// Initialize managers
const manager = new PromptManager(BASE_DIR);
const generator = new ImageGenerator(manager, SKILLS_DIR);

// Parse command line arguments
const args = process.argv.slice(2);

// If no arguments, show help
if (args.length === 0) {
  showHelp();
  process.exit(0);
}

// Parse command
const command = args[0];

try {
  switch (command) {
    case 'list':
      await handleList(args.slice(1));
      break;

    case 'search':
      await handleSearch(args.slice(1));
      break;

    case 'view':
      await handleView(args.slice(1));
      break;

    case 'generate':
      await handleGenerate(args.slice(1));
      break;

    case 'stats':
      await handleStats();
      break;

    case 'help':
    case '--help':
    case '-h':
      showHelp();
      break;

    default:
      console.error(`Unknown command: ${command}`);
      console.error('Run with --help to see available commands');
      process.exit(1);
  }
} catch (error) {
  console.error('Error:', error instanceof Error ? error.message : error);
  process.exit(1);
}

/**
 * Handle list command
 */
async function handleList(args: string[]): Promise<void> {
  const { values } = parseArgs({
    args,
    options: {
      category: { type: 'string' },
      format: { type: 'string' }
    },
    strict: false
  });

  const options: ListOptions = {
    category: values.category as any,
    format: (values.format as any) || 'table'
  };

  const prompts = manager.list(options);

  if (options.format === 'json') {
    console.log(JSON.stringify(prompts, null, 2));
    return;
  }

  if (prompts.length === 0) {
    console.log('No prompts found.');
    return;
  }

  console.log(`\n📚 Prompt Library (${prompts.length} prompts)\n`);
  console.log('━'.repeat(80));

  for (const prompt of prompts) {
    const icon = prompt.category === 'image' ? '🖼️ ' : '🎬 ';
    const models = prompt.models.length > 0 ? ` [${prompt.models.join(', ')}]` : '';
    console.log(`${icon} ${prompt.name}${models}`);
  }

  console.log('━'.repeat(80));
  console.log(`\nUse "view <name>" to see prompt details\n`);
}

/**
 * Handle search command
 */
async function handleSearch(args: string[]): Promise<void> {
  if (args.length === 0) {
    console.error('Usage: search <keyword> [--category image|video]');
    process.exit(1);
  }

  const { values, positionals } = parseArgs({
    args,
    options: {
      category: { type: 'string' }
    },
    strict: false,
    allowPositionals: true
  });

  const keyword = positionals[0];
  const category = values.category as any;

  const results = manager.search(keyword, category);

  if (results.length === 0) {
    console.log(`No prompts found matching "${keyword}"`);
    return;
  }

  console.log(`\n🔍 Search results for "${keyword}" (${results.length} found)\n`);
  console.log('━'.repeat(80));

  for (const result of results) {
    const icon = result.prompt.category === 'image' ? '🖼️ ' : '🎬 ';
    const score = '⭐'.repeat(Math.min(5, Math.ceil(result.score / 3)));
    const matched = result.matchedFields.join(', ');
    console.log(`${icon} ${result.prompt.name} ${score}`);
    console.log(`   Matched: ${matched}`);
    if (result.prompt.models.length > 0) {
      console.log(`   Models: ${result.prompt.models.join(', ')}`);
    }
    console.log();
  }

  console.log('━'.repeat(80));
  console.log(`\nUse "view <name>" to see full prompt details\n`);
}

/**
 * Handle view command
 */
async function handleView(args: string[]): Promise<void> {
  if (args.length === 0) {
    console.error('Usage: view <name> [--format pretty|raw|json]');
    process.exit(1);
  }

  const { values, positionals } = parseArgs({
    args,
    options: {
      format: { type: 'string' }
    },
    strict: false,
    allowPositionals: true
  });

  const name = positionals.join(' ');
  const options: ViewOptions = {
    format: (values.format as any) || 'pretty'
  };

  const output = manager.format(name, options);
  console.log('\n' + output + '\n');
}

/**
 * Handle generate command
 */
async function handleGenerate(args: string[]): Promise<void> {
  if (args.length === 0) {
    console.error('Usage: generate <name> --output <path> [--input <data>] [--model <name>]');
    process.exit(1);
  }

  const { values, positionals } = parseArgs({
    args,
    options: {
      output: { type: 'string' },
      input: { type: 'string' },
      model: { type: 'string' },
      backend: { type: 'string' }
    },
    strict: false,
    allowPositionals: true
  });

  if (!values.output) {
    console.error('Error: --output is required');
    process.exit(1);
  }

  const name = positionals.join(' ');

  const options: GenerateOptions = {
    promptName: name,
    output: values.output as string,
    input: values.input as string,
    model: values.model as string,
    backend: (values.backend as any) || 'gemini-web'
  };

  await generator.generate(options);
}

/**
 * Handle stats command
 */
async function handleStats(): Promise<void> {
  const stats = manager.stats();

  console.log('\n📊 Prompt Library Statistics\n');
  console.log('━'.repeat(80));
  console.log(`Total prompts: ${stats.total}\n`);

  console.log('By Category:');
  for (const [category, count] of Object.entries(stats.byCategory)) {
    const icon = category === 'image' ? '🖼️ ' : category === 'video' ? '🎬 ' : '📝 ';
    console.log(`  ${icon} ${category}: ${count}`);
  }

  console.log('\nBy Format:');
  for (const [format, count] of Object.entries(stats.byFormat)) {
    const icon = format === 'json' ? '📦 ' : '📄 ';
    console.log(`  ${icon} ${format}: ${count}`);
  }

  console.log('━'.repeat(80) + '\n');
}

/**
 * Show help message
 */
function showHelp(): void {
  console.log(`
📚 Prompt Library - Browse and use Guizang's AI prompts

USAGE:
  baoyu-prompt-library <command> [options]

COMMANDS:
  list                          List all prompts
  search <keyword>              Search prompts by keyword
  view <name>                   View prompt details
  generate <name>               Generate image using prompt
  stats                         Show library statistics
  help                          Show this help message

OPTIONS:
  --category <type>             Filter by category (image/video)
  --format <type>               Output format (table/json/pretty/raw)
  --input <data>                Input data for prompt variables
  --output <path>               Output file path (required for generate)
  --model <name>                AI model to use
  --backend <name>              Generation backend (gemini-web)

EXAMPLES:
  # List all prompts
  baoyu-prompt-library list

  # List only image prompts
  baoyu-prompt-library list --category image

  # Search for PPT-related prompts
  baoyu-prompt-library search "PPT"

  # View a specific prompt
  baoyu-prompt-library view "云端岛屿城市海报"

  # Generate an image
  baoyu-prompt-library generate "云端岛屿城市海报" \\
    --input "北京" \\
    --output beijing-sky.png

  # Show statistics
  baoyu-prompt-library stats

CREDITS:
  All prompts created by Guizang (归藏)
  Repository: https://github.com/op7418/guizang-s-prompt
`);
}
