export interface FileNode {
  id: string;
  name: string;
  type: 'file' | 'folder';
  path: string;
  children?: FileNode[];
  content?: string;
  language?: string;
  isExpanded?: boolean;
}

export interface Tab {
  id: string;
  name: string;
  path: string;
  content: string;
  language: string;
  isDirty: boolean;
}

export interface TerminalLine {
  id: string;
  type: 'input' | 'output' | 'error';
  content: string;
  timestamp: Date;
}

export interface Extension {
  id: string;
  name: string;
  displayName: string;
  publisher: string;
  publisherDisplayName: string;
  description: string;
  version: string;
  icon: string;
  category: ExtensionCategory;
  tags: string[];
  rating: number;
  ratingCount: number;
  downloads: number;
  verified: boolean;
  trending?: boolean;
  featured?: boolean;
}

export type ExtensionCategory = 
  | 'Language Packs'
  | 'Linters'
  | 'Themes'
  | 'Formatters'
  | 'Snippets'
  | 'Debuggers'
  | 'Keymaps'
  | 'SCM Providers'
  | 'Other';

export type ActivityItem = 'explorer' | 'search' | 'git' | 'debug' | 'extensions' | 'marketplace';

export type PanelType = 'terminal' | 'problems' | 'output' | 'debug';

