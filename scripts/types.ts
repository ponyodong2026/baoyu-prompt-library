// Type definitions for prompt library

export interface PromptMetadata {
  name: string;
  category: 'image' | 'video' | 'text';
  filePath: string;
  format: 'markdown' | 'json';
  models: string[];
  description?: string;
}

export interface MarkdownPrompt {
  title: string;
  models: string[];
  content: string;
  raw: string;
}

export interface JsonPrompt {
  applicable_models: string[];
  subject: any;
  accessories?: any;
  photography?: any;
  background?: any;
  the_vibe?: any;
  constraints?: any;
  negative_prompt?: string[];
  [key: string]: any;
}

export interface SearchResult {
  prompt: PromptMetadata;
  score: number;
  matchedFields: string[];
}

export interface GenerateOptions {
  promptName: string;
  input?: string;
  output: string;
  model?: string;
  backend?: 'gemini-web' | 'auto';
}

export interface ListOptions {
  category?: 'image' | 'video' | 'text';
  format?: 'table' | 'json' | 'simple';
}

export interface ViewOptions {
  format?: 'pretty' | 'raw' | 'json';
}
