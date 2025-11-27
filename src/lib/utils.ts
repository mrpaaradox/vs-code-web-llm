import { clsx, type ClassValue } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function getLanguageFromFilename(filename: string): string {
  const ext = filename.split('.').pop()?.toLowerCase();
  
  const languageMap: Record<string, string> = {
    js: 'javascript',
    jsx: 'javascript',
    ts: 'typescript',
    tsx: 'typescript',
    py: 'python',
    rb: 'ruby',
    go: 'go',
    rs: 'rust',
    java: 'java',
    cpp: 'cpp',
    c: 'c',
    cs: 'csharp',
    php: 'php',
    swift: 'swift',
    kt: 'kotlin',
    scala: 'scala',
    html: 'html',
    css: 'css',
    scss: 'scss',
    sass: 'sass',
    less: 'less',
    json: 'json',
    xml: 'xml',
    yaml: 'yaml',
    yml: 'yaml',
    md: 'markdown',
    sql: 'sql',
    sh: 'shell',
    bash: 'shell',
    zsh: 'shell',
    dockerfile: 'dockerfile',
    vue: 'vue',
    svelte: 'svelte',
  };

  return languageMap[ext || ''] || 'plaintext';
}

export function getFileIcon(filename: string, type: 'file' | 'folder'): { icon: string; color: string } {
  if (type === 'folder') {
    return { icon: 'folder', color: '#dcb67a' };
  }

  const ext = filename.split('.').pop()?.toLowerCase();
  const name = filename.toLowerCase();

  // Special file names
  if (name === 'package.json') return { icon: 'npm', color: '#cb3837' };
  if (name === 'tsconfig.json') return { icon: 'typescript', color: '#3178c6' };
  if (name === '.gitignore') return { icon: 'git', color: '#f05032' };
  if (name === 'dockerfile') return { icon: 'docker', color: '#2496ed' };
  if (name === 'readme.md') return { icon: 'markdown', color: '#083fa1' };

  const iconMap: Record<string, { icon: string; color: string }> = {
    js: { icon: 'javascript', color: '#f7df1e' },
    jsx: { icon: 'react', color: '#61dafb' },
    ts: { icon: 'typescript', color: '#3178c6' },
    tsx: { icon: 'react', color: '#61dafb' },
    py: { icon: 'python', color: '#3776ab' },
    go: { icon: 'go', color: '#00add8' },
    rs: { icon: 'rust', color: '#dea584' },
    html: { icon: 'html', color: '#e34f26' },
    css: { icon: 'css', color: '#1572b6' },
    scss: { icon: 'sass', color: '#cc6699' },
    json: { icon: 'json', color: '#cbcb41' },
    md: { icon: 'markdown', color: '#083fa1' },
    yaml: { icon: 'yaml', color: '#cb171e' },
    yml: { icon: 'yaml', color: '#cb171e' },
    svg: { icon: 'svg', color: '#ffb13b' },
    png: { icon: 'image', color: '#a074c4' },
    jpg: { icon: 'image', color: '#a074c4' },
    gif: { icon: 'image', color: '#a074c4' },
  };

  return iconMap[ext || ''] || { icon: 'file', color: '#858585' };
}

