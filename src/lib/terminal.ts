import { FileNode } from '@/types';

export interface TerminalState {
  currentPath: string;
  env: Record<string, string>;
  history: string[];
  historyIndex: number;
}

export function createTerminalState(): TerminalState {
  return {
    currentPath: '/',
    env: {
      USER: 'user',
      HOME: '/',
      PWD: '/',
      SHELL: '/bin/bash',
      TERM: 'xterm-256color',
      LANG: 'en_US.UTF-8',
      PATH: '/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin',
      EDITOR: 'nano',
      HOSTNAME: 'ubuntu',
    },
    history: [],
    historyIndex: -1,
  };
}

// Find a node by its path in the file tree
function findNode(files: FileNode[], path: string): FileNode | null {
  if (path === '/' || path === '') {
    return null; // Root is special - it's the files array itself
  }

  // Normalize the path
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  
  // Try direct path match first
  for (const file of files) {
    if (file.path === normalizedPath) {
      return file;
    }
    if (file.children) {
      const found = findNodeInChildren(file.children, normalizedPath);
      if (found) return found;
    }
  }

  // Try matching by walking the path
  const parts = normalizedPath.split('/').filter(Boolean);
  let current: FileNode[] = files;
  let node: FileNode | null = null;

  for (const part of parts) {
    node = current.find(f => f.name === part) || null;
    if (!node) return null;
    if (node.children) {
      current = node.children;
    }
  }
  return node;
}

function findNodeInChildren(children: FileNode[], path: string): FileNode | null {
  for (const child of children) {
    if (child.path === path) {
      return child;
    }
    if (child.children) {
      const found = findNodeInChildren(child.children, path);
      if (found) return found;
    }
  }
  return null;
}

function resolvePath(currentPath: string, targetPath: string): string {
  // Handle home directory
  if (targetPath === '~' || targetPath.startsWith('~/')) {
    targetPath = targetPath === '~' ? '/' : targetPath.slice(1);
  }

  // Absolute path
  if (targetPath.startsWith('/')) {
    return normalizePath(targetPath);
  }
  
  // Relative path
  const currentParts = currentPath.split('/').filter(Boolean);
  const targetParts = targetPath.split('/');

  for (const part of targetParts) {
    if (part === '..') {
      currentParts.pop();
    } else if (part !== '.' && part !== '') {
      currentParts.push(part);
    }
  }

  const result = '/' + currentParts.join('/');
  return result === '/' ? '/' : result;
}

function normalizePath(path: string): string {
  const parts = path.split('/').filter(Boolean);
  const result: string[] = [];

  for (const part of parts) {
    if (part === '..') {
      result.pop();
    } else if (part !== '.') {
      result.push(part);
    }
  }

  return '/' + result.join('/');
}

function getDirectoryContents(files: FileNode[], path: string): FileNode[] {
  if (path === '/' || path === '') {
    return files;
  }

  const node = findNode(files, path);
  if (node && node.type === 'folder' && node.children) {
    return node.children;
  }
  return [];
}

function formatFileList(files: FileNode[], options: { long?: boolean; all?: boolean } = {}): string {
  let items = [...files];
  
  if (!options.all) {
    items = items.filter(f => !f.name.startsWith('.'));
  }

  // Sort: folders first, then alphabetically
  items.sort((a, b) => {
    if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
    return a.name.localeCompare(b.name);
  });

  if (items.length === 0) {
    return '';
  }

  if (options.long) {
    const lines = items.map(f => {
      const type = f.type === 'folder' ? 'd' : '-';
      const perms = f.type === 'folder' ? 'rwxr-xr-x' : 'rw-r--r--';
      const size = f.content?.length || 4096;
      const date = 'Nov 27 12:00';
      const name = f.type === 'folder' ? `\x1b[1;34m${f.name}\x1b[0m` : f.name;
      return `${type}${perms}  1 user user ${String(size).padStart(6)} ${date} ${name}`;
    });
    return lines.join('\n');
  }

  return items.map(f => 
    f.type === 'folder' ? `\x1b[1;34m${f.name}\x1b[0m` : f.name
  ).join('  ');
}

// Get completions for tab
export function getCompletions(
  input: string,
  state: TerminalState,
  files: FileNode[]
): string[] {
  const parts = input.split(' ');
  
  // Command completion
  if (parts.length <= 1) {
    const commands = [
      'l', 'ls', 'cd', 'pwd', 'cat', 'head', 'tail', 'echo', 'grep', 'find',
      'mkdir', 'touch', 'rm', 'cp', 'mv', 'clear', 'history', 'help',
      'tree', 'wc', 'whoami', 'hostname', 'date', 'env', 'export',
      'which', 'type', 'man', 'exit', 'uname', 'uptime', 'ps', 'top',
      'df', 'free', 'id', 'groups', 'du', 'basename', 'dirname',
      'git', 'npm', 'node', 'python', 'python3', 'apt', 'sudo'
    ];
    return commands.filter(c => c.startsWith(input));
  }

  // Path completion
  const lastPart = parts[parts.length - 1];
  const pathParts = lastPart.split('/');
  const partialName = pathParts.pop() || '';
  const basePath = pathParts.length > 0 
    ? resolvePath(state.currentPath, pathParts.join('/'))
    : state.currentPath;

  const contents = getDirectoryContents(files, basePath);
  const matches = contents
    .filter(f => f.name.startsWith(partialName))
    .map(f => {
      const prefix = pathParts.length > 0 ? pathParts.join('/') + '/' : '';
      const suffix = f.type === 'folder' ? '/' : '';
      return prefix + f.name + suffix;
    });

  return matches;
}

export function executeTerminalCommand(
  command: string,
  state: TerminalState,
  files: FileNode[]
): { output: string; newState: TerminalState; isError?: boolean } {
  const trimmedCommand = command.trim();
  if (!trimmedCommand) {
    return { output: '', newState: state };
  }

  // Add to history
  const newHistory = [...state.history, trimmedCommand];
  let newState = { ...state, history: newHistory, historyIndex: -1 };

  // Parse command and arguments
  const parts = trimmedCommand.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) || [];
  const cmd = parts[0]?.toLowerCase();
  const args = parts.slice(1).map(a => a.replace(/^["']|["']$/g, ''));

  // Handle pipes (simplified)
  if (trimmedCommand.includes(' | ')) {
    const pipeCommands = trimmedCommand.split(' | ').map(c => c.trim());
    let lastOutput = '';
    
    for (const pipeCmd of pipeCommands) {
      const result = executeTerminalCommand(pipeCmd, newState, files);
      lastOutput = result.output;
      newState = result.newState;
    }
    
    return { output: lastOutput, newState };
  }

  // Handle && and ||
  if (trimmedCommand.includes(' && ')) {
    const andCommands = trimmedCommand.split(' && ').map(c => c.trim());
    let output = '';
    
    for (const andCmd of andCommands) {
      const result = executeTerminalCommand(andCmd, newState, files);
      output += (output && result.output ? '\n' : '') + result.output;
      newState = result.newState;
      if (result.isError) break;
    }
    
    return { output, newState };
  }

  switch (cmd) {
    case 'help':
      return {
        output: `GNU bash, version 5.1.16(1)-release
Available commands:
  File Operations:
    ls [-la]           List directory contents
    cd <dir>           Change directory
    pwd                Print working directory
    cat <file>         Display file contents
    head [-n N] <file> Display first N lines
    tail [-n N] <file> Display last N lines
    touch <file>       Create empty file
    mkdir <dir>        Create directory
    rm [-rf] <path>    Remove file/directory
    cp <src> <dest>    Copy file
    mv <src> <dest>    Move/rename file
    find <pattern>     Find files
    grep <pattern>     Search in files
    wc [-lwc] <file>   Word/line/char count
    tree               Show directory tree

  System:
    echo <text>        Print text
    whoami             Current user
    hostname           System hostname
    date               Current date/time
    uptime             System uptime
    uname [-a]         System information
    env                Environment variables
    export VAR=val     Set environment variable
    which <cmd>        Locate command
    type <cmd>         Describe command

  Navigation:
    history            Command history
    clear              Clear terminal

  Other:
    man <cmd>          Manual (help) for command
    exit               Exit shell (clears terminal)`,
        newState,
      };

    case 'l':
    case 'ls': {
      const isLAlias = cmd === 'l';
      const showAll = isLAlias || args.includes('-a') || args.includes('-la') || args.includes('-al') || args.includes('-all');
      const showLong = isLAlias || args.includes('-l') || args.includes('-la') || args.includes('-al') || args.includes('-ll');
      const pathArg = args.find(a => !a.startsWith('-'));
      const targetPath = pathArg ? resolvePath(state.currentPath, pathArg) : state.currentPath;
      
      // Check if target is a file
      const node = findNode(files, targetPath);
      if (node && node.type === 'file') {
        return { output: node.name, newState };
      }
      
      const contents = getDirectoryContents(files, targetPath);
      
      if (contents.length === 0 && pathArg) {
        if (!node) {
          return { output: `ls: cannot access '${pathArg}': No such file or directory`, newState, isError: true };
        }
      }
      
      const output = formatFileList(contents, { long: showLong, all: showAll });
      return { output: output || '', newState };
    }

    case 'cd': {
      const target = args[0];
      
      // cd with no args goes to home (root in our case)
      if (!target || target === '~') {
        newState = { ...newState, currentPath: '/', env: { ...newState.env, PWD: '/' } };
        return { output: '', newState };
      }

      // cd - goes to previous directory (simplified - just go to root)
      if (target === '-') {
        newState = { ...newState, currentPath: '/', env: { ...newState.env, PWD: '/' } };
        return { output: '/', newState };
      }
      
      const newPath = resolvePath(state.currentPath, target);
      
      // Root is always valid
      if (newPath === '/') {
        newState = { ...newState, currentPath: '/', env: { ...newState.env, PWD: '/' } };
        return { output: '', newState };
      }
      
      const node = findNode(files, newPath);
      if (!node) {
        return { output: `bash: cd: ${target}: No such file or directory`, newState, isError: true };
      }
      if (node.type !== 'folder') {
        return { output: `bash: cd: ${target}: Not a directory`, newState, isError: true };
      }
      
      newState = { ...newState, currentPath: newPath, env: { ...newState.env, PWD: newPath } };
      return { output: '', newState };
    }

    case 'pwd':
      return { output: state.currentPath, newState };

    case 'cat': {
      if (args.length === 0) {
        return { output: 'cat: missing file operand', newState, isError: true };
      }
      
      const outputs: string[] = [];
      let hasError = false;
      
      for (const arg of args) {
        const filePath = resolvePath(state.currentPath, arg);
        const node = findNode(files, filePath);
        
        if (!node) {
          outputs.push(`cat: ${arg}: No such file or directory`);
          hasError = true;
        } else if (node.type === 'folder') {
          outputs.push(`cat: ${arg}: Is a directory`);
          hasError = true;
        } else {
          outputs.push(node.content || '');
        }
      }
      
      return { output: outputs.join('\n'), newState, isError: hasError };
    }

    case 'head': {
      let lines = 10;
      let fileArg = args[0];
      
      if (args[0] === '-n' && args[1]) {
        lines = parseInt(args[1]) || 10;
        fileArg = args[2];
      } else if (args[0]?.startsWith('-n')) {
        lines = parseInt(args[0].slice(2)) || 10;
        fileArg = args[1];
      } else if (args[0]?.match(/^-\d+$/)) {
        lines = parseInt(args[0].slice(1)) || 10;
        fileArg = args[1];
      }
      
      if (!fileArg) {
        return { output: 'head: missing file operand', newState, isError: true };
      }
      
      const filePath = resolvePath(state.currentPath, fileArg);
      const node = findNode(files, filePath);
      
      if (!node) {
        return { output: `head: cannot open '${fileArg}' for reading: No such file or directory`, newState, isError: true };
      }
      if (node.type === 'folder') {
        return { output: `head: error reading '${fileArg}': Is a directory`, newState, isError: true };
      }
      
      const content = node.content || '';
      const fileLines = content.split('\n').slice(0, lines);
      return { output: fileLines.join('\n'), newState };
    }

    case 'tail': {
      let lines = 10;
      let fileArg = args[0];
      
      if (args[0] === '-n' && args[1]) {
        lines = parseInt(args[1]) || 10;
        fileArg = args[2];
      } else if (args[0]?.startsWith('-n')) {
        lines = parseInt(args[0].slice(2)) || 10;
        fileArg = args[1];
      } else if (args[0]?.match(/^-\d+$/)) {
        lines = parseInt(args[0].slice(1)) || 10;
        fileArg = args[1];
      }
      
      if (!fileArg) {
        return { output: 'tail: missing file operand', newState, isError: true };
      }
      
      const filePath = resolvePath(state.currentPath, fileArg);
      const node = findNode(files, filePath);
      
      if (!node) {
        return { output: `tail: cannot open '${fileArg}' for reading: No such file or directory`, newState, isError: true };
      }
      if (node.type === 'folder') {
        return { output: `tail: error reading '${fileArg}': Is a directory`, newState, isError: true };
      }
      
      const content = node.content || '';
      const fileLines = content.split('\n').slice(-lines);
      return { output: fileLines.join('\n'), newState };
    }

    case 'echo': {
      let text = args.join(' ');
      // Handle -n flag (no newline)
      const noNewline = text.startsWith('-n ');
      if (noNewline) {
        text = text.slice(3);
      }
      // Handle -e flag (interpret escapes)
      const interpretEscapes = text.startsWith('-e ');
      if (interpretEscapes) {
        text = text.slice(3);
        text = text.replace(/\\n/g, '\n').replace(/\\t/g, '\t');
      }
      // Handle environment variable expansion
      text = text.replace(/\$(\w+)/g, (_, varName) => state.env[varName] || '');
      text = text.replace(/\$\{(\w+)\}/g, (_, varName) => state.env[varName] || '');
      return { output: text, newState };
    }

    case 'whoami':
      return { output: state.env.USER, newState };

    case 'hostname':
      return { output: state.env.HOSTNAME, newState };

    case 'date': {
      const now = new Date();
      return { output: now.toString(), newState };
    }

    case 'uptime': {
      const uptime = Math.floor(Math.random() * 30) + 1;
      const load = [0.15, 0.10, 0.05];
      return { 
        output: ` ${new Date().toLocaleTimeString()} up ${uptime} days, 1 user, load average: ${load.join(', ')}`, 
        newState 
      };
    }

    case 'uname': {
      if (args.includes('-a')) {
        return { output: 'Linux ubuntu 5.15.0-generic #1 SMP x86_64 GNU/Linux', newState };
      }
      if (args.includes('-r')) {
        return { output: '5.15.0-generic', newState };
      }
      if (args.includes('-m')) {
        return { output: 'x86_64', newState };
      }
      return { output: 'Linux', newState };
    }

    case 'env':
      return { 
        output: Object.entries(state.env).map(([k, v]) => `${k}=${v}`).join('\n'), 
        newState 
      };

    case 'export': {
      if (args.length === 0) {
        return { 
          output: Object.entries(state.env).map(([k, v]) => `declare -x ${k}="${v}"`).join('\n'), 
          newState 
        };
      }
      const assignment = args[0];
      if (!assignment.includes('=')) {
        return { output: `export: \`${assignment}': not a valid identifier`, newState, isError: true };
      }
      const [varName, ...valueParts] = assignment.split('=');
      const value = valueParts.join('=').replace(/^["']|["']$/g, '');
      newState = { ...newState, env: { ...newState.env, [varName]: value } };
      return { output: '', newState };
    }

    case 'which': {
      const cmdToFind = args[0];
      if (!cmdToFind) {
        return { output: '', newState };
      }
      const knownCommands = ['ls', 'cat', 'echo', 'grep', 'find', 'mkdir', 'rm', 'cp', 'mv', 'touch', 'head', 'tail', 'wc', 'tree'];
      if (knownCommands.includes(cmdToFind)) {
        return { output: `/usr/bin/${cmdToFind}`, newState };
      }
      return { output: '', newState, isError: true };
    }

    case 'type': {
      const cmdToFind = args[0];
      if (!cmdToFind) {
        return { output: 'type: missing argument', newState, isError: true };
      }
      const builtins = ['cd', 'export', 'history', 'exit', 'pwd', 'echo'];
      if (builtins.includes(cmdToFind)) {
        return { output: `${cmdToFind} is a shell builtin`, newState };
      }
      return { output: `${cmdToFind} is /usr/bin/${cmdToFind}`, newState };
    }

    case 'mkdir': {
      if (args.length === 0) {
        return { output: 'mkdir: missing operand', newState, isError: true };
      }
      // In a real implementation, this would create the directory
      return { output: '', newState };
    }

    case 'touch': {
      if (args.length === 0) {
        return { output: 'touch: missing file operand', newState, isError: true };
      }
      return { output: '', newState };
    }

    case 'rm': {
      if (args.length === 0) {
        return { output: 'rm: missing operand', newState, isError: true };
      }
      return { output: '', newState };
    }

    case 'cp': {
      if (args.length < 2) {
        return { output: 'cp: missing destination file operand', newState, isError: true };
      }
      return { output: '', newState };
    }

    case 'mv': {
      if (args.length < 2) {
        return { output: 'mv: missing destination file operand', newState, isError: true };
      }
      return { output: '', newState };
    }

    case 'find': {
      const searchPath = args.find(a => !a.startsWith('-')) || '.';
      const namePattern = args[args.indexOf('-name') + 1] || args[args.indexOf('-iname') + 1] || '*';
      const results: string[] = [];
      
      function searchFiles(nodes: FileNode[], basePath: string) {
        for (const node of nodes) {
          const nodePath = basePath === '/' ? `/${node.name}` : `${basePath}/${node.name}`;
          const pattern = namePattern.replace(/\*/g, '.*').replace(/\?/g, '.');
          const regex = new RegExp(`^${pattern}$`, 'i');
          
          if (regex.test(node.name)) {
            results.push(nodePath);
          }
          if (node.children) {
            searchFiles(node.children, nodePath);
          }
        }
      }
      
      const startPath = resolvePath(state.currentPath, searchPath);
      if (startPath === '/') {
        searchFiles(files, '');
      } else {
        const node = findNode(files, startPath);
        if (node && node.type === 'folder' && node.children) {
          searchFiles(node.children, startPath);
        }
      }
      
      return { output: results.join('\n'), newState };
    }

    case 'grep': {
      if (args.length === 0) {
        return { output: 'grep: missing pattern', newState, isError: true };
      }
      
      const pattern = args[0];
      const results: string[] = [];
      const recursive = args.includes('-r') || args.includes('-R');
      const ignoreCase = args.includes('-i');
      const lineNumbers = args.includes('-n');
      const fileArgs = args.filter(a => !a.startsWith('-') && a !== pattern);
      
      function searchInFile(node: FileNode, nodePath: string) {
        if (node.type === 'file' && node.content) {
          const lines = node.content.split('\n');
          const regex = new RegExp(pattern, ignoreCase ? 'gi' : 'g');
          
          lines.forEach((line, i) => {
            if (regex.test(line)) {
              const lineNum = lineNumbers ? `${i + 1}:` : '';
              const highlighted = line.replace(regex, '\x1b[1;31m$&\x1b[0m');
              results.push(`\x1b[35m${nodePath}\x1b[0m:${lineNum}${highlighted}`);
            }
          });
        }
      }
      
      function searchRecursive(nodes: FileNode[], basePath: string) {
        for (const node of nodes) {
          const nodePath = basePath === '/' ? `/${node.name}` : `${basePath}/${node.name}`;
          if (node.type === 'file') {
            searchInFile(node, nodePath);
          } else if (node.children) {
            searchRecursive(node.children, nodePath);
          }
        }
      }
      
      if (fileArgs.length > 0) {
        for (const fileArg of fileArgs) {
          const filePath = resolvePath(state.currentPath, fileArg);
          const node = findNode(files, filePath);
          if (node) {
            if (node.type === 'file') {
              searchInFile(node, filePath);
            } else if (node.children && recursive) {
              searchRecursive(node.children, filePath);
            }
          }
        }
      } else if (recursive) {
        if (state.currentPath === '/') {
          searchRecursive(files, '');
        } else {
          const node = findNode(files, state.currentPath);
          if (node && node.type === 'folder' && node.children) {
            searchRecursive(node.children, state.currentPath);
          }
        }
      }
      
      return { output: results.join('\n'), newState };
    }

    case 'wc': {
      const fileArg = args.find(a => !a.startsWith('-'));
      if (!fileArg) {
        return { output: 'wc: missing file operand', newState, isError: true };
      }
      
      const filePath = resolvePath(state.currentPath, fileArg);
      const node = findNode(files, filePath);
      
      if (!node) {
        return { output: `wc: ${fileArg}: No such file or directory`, newState, isError: true };
      }
      if (node.type === 'folder') {
        return { output: `wc: ${fileArg}: Is a directory`, newState, isError: true };
      }
      
      const content = node.content || '';
      const lineCount = content.split('\n').length;
      const wordCount = content.split(/\s+/).filter(Boolean).length;
      const charCount = content.length;
      
      if (args.includes('-l')) {
        return { output: `${lineCount} ${fileArg}`, newState };
      }
      if (args.includes('-w')) {
        return { output: `${wordCount} ${fileArg}`, newState };
      }
      if (args.includes('-c') || args.includes('-m')) {
        return { output: `${charCount} ${fileArg}`, newState };
      }
      
      return { output: ` ${lineCount}  ${wordCount} ${charCount} ${fileArg}`, newState };
    }

    case 'history':
      return { 
        output: state.history.map((cmd, i) => `  ${String(i + 1).padStart(4)}  ${cmd}`).join('\n'), 
        newState 
      };

    case 'clear':
      return { output: '\x1b[CLEAR]', newState };

    case 'exit':
      return { output: '\x1b[CLEAR]', newState };

    case 'man': {
      const topic = args[0];
      if (!topic) {
        return { output: 'What manual page do you want?', newState };
      }
      return { 
        output: `${topic.toUpperCase()}(1)                   User Commands                   ${topic.toUpperCase()}(1)

NAME
       ${topic} - ${topic} command

SYNOPSIS
       ${topic} [OPTIONS]... [ARGS]...

DESCRIPTION
       Run '${topic} --help' or 'help' for more information.
       This is a simulated terminal environment.

SEE ALSO
       help(1)

Ubuntu                          November 2024                     ${topic.toUpperCase()}(1)`, 
        newState 
      };
    }

    case 'tree': {
      const startPath = args[0] ? resolvePath(state.currentPath, args[0]) : state.currentPath;
      let output = startPath === '/' ? '.' : startPath.split('/').pop() || '.';
      let fileCount = 0;
      let dirCount = 0;

      function buildTree(nodes: FileNode[], prefix: string): string {
        let result = '';
        const sorted = [...nodes].sort((a, b) => {
          if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
          return a.name.localeCompare(b.name);
        });

        sorted.forEach((node, i) => {
          const isLast = i === sorted.length - 1;
          const connector = isLast ? '└── ' : '├── ';
          const name = node.type === 'folder' ? `\x1b[1;34m${node.name}\x1b[0m` : node.name;
          result += `\n${prefix}${connector}${name}`;
          
          if (node.type === 'folder') {
            dirCount++;
            if (node.children && node.children.length > 0) {
              const newPrefix = prefix + (isLast ? '    ' : '│   ');
              result += buildTree(node.children, newPrefix);
            }
          } else {
            fileCount++;
          }
        });

        return result;
      }

      const contents = getDirectoryContents(files, startPath);
      output += buildTree(contents, '');
      output += `\n\n${dirCount} directories, ${fileCount} files`;
      
      return { output, newState };
    }

    case 'printf': {
      const format = args[0] || '';
      const values = args.slice(1);
      let output = format;
      
      output = output.replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\r/g, '\r');
      
      let valueIndex = 0;
      output = output.replace(/%s/g, () => values[valueIndex++] || '');
      output = output.replace(/%d/g, () => values[valueIndex++] || '0');
      
      return { output, newState };
    }

    case 'seq': {
      let start = 1;
      let end = 10;
      let step = 1;
      
      if (args.length === 1) {
        end = parseInt(args[0]) || 10;
      } else if (args.length === 2) {
        start = parseInt(args[0]) || 1;
        end = parseInt(args[1]) || 10;
      } else if (args.length >= 3) {
        start = parseInt(args[0]) || 1;
        step = parseInt(args[1]) || 1;
        end = parseInt(args[2]) || 10;
      }
      
      const numbers: number[] = [];
      for (let i = start; step > 0 ? i <= end : i >= end; i += step) {
        numbers.push(i);
        if (numbers.length > 1000) break; // Safety limit
      }
      
      return { output: numbers.join('\n'), newState };
    }

    case 'df': {
      return { 
        output: `Filesystem     1K-blocks      Used Available Use% Mounted on
/dev/sda1      103081248  42158624  55657024  44% /
tmpfs            8167396         0   8167396   0% /dev/shm
/dev/sda2       51200000  12800000  38400000  25% /home`, 
        newState 
      };
    }

    case 'free': {
      if (args.includes('-h')) {
        return { 
          output: `              total        used        free      shared  buff/cache   available
Mem:           15Gi       4.6Gi       7.9Gi       229Mi       3.1Gi        10Gi
Swap:         2.0Gi          0B       2.0Gi`, 
          newState 
        };
      }
      return { 
        output: `              total        used        free      shared  buff/cache   available
Mem:       16334792     4823456     8234567      234567     3276769    11034567
Swap:       2097152           0     2097152`, 
        newState 
      };
    }

    case 'ps': {
      if (args.includes('aux')) {
        return { 
          output: `USER       PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND
root         1  0.0  0.1  22528 13456 ?        Ss   Nov26   0:02 /sbin/init
user       234  0.3  0.8 567890 123456 pts/0   Sl   10:30   0:15 node server.js
user       567  0.0  0.0  10000  3000 pts/0   R+   12:00   0:00 ps aux`, 
          newState 
        };
      }
      return { 
        output: `  PID TTY          TIME CMD
    1 pts/0    00:00:00 bash
  234 pts/0    00:00:15 node
  567 pts/0    00:00:00 ps`, 
        newState 
      };
    }

    case 'top': {
      return { 
        output: `top - ${new Date().toLocaleTimeString()} up 5 days, 3:42, 1 user, load average: 0.15, 0.10, 0.05
Tasks:  89 total,   1 running,  88 sleeping,   0 stopped,   0 zombie
%Cpu(s):  2.3 us,  0.7 sy,  0.0 ni, 96.7 id,  0.3 wa,  0.0 hi,  0.0 si
MiB Mem :  15952.0 total,   8042.5 free,   4710.3 used,   3199.2 buff/cache
MiB Swap:   2048.0 total,   2048.0 free,      0.0 used.  10763.7 avail Mem

  PID USER      PR  NI    VIRT    RES    SHR S  %CPU  %MEM     TIME+ COMMAND
    1 root      20   0   22528  13456   9876 S   0.0   0.1   0:02.34 systemd
  234 user      20   0  567890 123456  45678 S   0.3   0.8   0:15.67 node`, 
        newState 
      };
    }

    case 'id':
      return { output: `uid=1000(${state.env.USER}) gid=1000(${state.env.USER}) groups=1000(${state.env.USER}),4(adm),27(sudo)`, newState };

    case 'groups':
      return { output: `${state.env.USER} : ${state.env.USER} adm sudo`, newState };

    case 'du': {
      const human = args.includes('-h');
      // const summarize = args.includes('-s'); // For future use
      
      function calcSize(nodes: FileNode[]): number {
        let size = 0;
        for (const node of nodes) {
          if (node.type === 'file') {
            size += node.content?.length || 0;
          } else if (node.children) {
            size += calcSize(node.children);
          }
        }
        return size;
      }

      const total = calcSize(files);
      const sizeStr = human ? `${Math.round(total / 1024)}K` : String(total);
      
      return { output: `${sizeStr}\t.`, newState };
    }

    case 'basename': {
      const path = args[0];
      if (!path) {
        return { output: 'basename: missing operand', newState, isError: true };
      }
      const parts = path.split('/').filter(Boolean);
      return { output: parts[parts.length - 1] || '', newState };
    }

    case 'dirname': {
      const path = args[0];
      if (!path) {
        return { output: 'dirname: missing operand', newState, isError: true };
      }
      const parts = path.split('/');
      parts.pop();
      return { output: parts.join('/') || '/', newState };
    }

    case 'realpath': {
      const path = args[0];
      if (!path) {
        return { output: 'realpath: missing operand', newState, isError: true };
      }
      return { output: resolvePath(state.currentPath, path), newState };
    }

    case 'true':
      return { output: '', newState };

    case 'false':
      return { output: '', newState, isError: true };

    case 'sleep':
      return { output: '', newState };

    case 'sudo': {
      if (args.length === 0) {
        return { output: 'usage: sudo command', newState, isError: true };
      }
      return executeTerminalCommand(args.join(' '), newState, files);
    }

    case 'apt':
    case 'apt-get': {
      const subCmd = args[0];
      if (subCmd === 'update') {
        return { 
          output: `Hit:1 http://archive.ubuntu.com/ubuntu jammy InRelease
Hit:2 http://security.ubuntu.com/ubuntu jammy-security InRelease
Reading package lists... Done`, 
          newState 
        };
      }
      if (subCmd === 'upgrade') {
        return { output: '0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.', newState };
      }
      if (subCmd === 'install') {
        return { output: `Reading package lists... Done\nBuilding dependency tree... Done\n${args[1] || 'package'} is already the newest version.`, newState };
      }
      return { output: `E: Invalid operation ${subCmd || ''}`, newState, isError: true };
    }

    case 'npm': {
      const subCmd = args[0];
      if (subCmd === 'install' || subCmd === 'i') {
        return { output: 'up to date, audited 358 packages in 2s\n\nfound 0 vulnerabilities', newState };
      }
      if (subCmd === 'run') {
        return { output: `> ${args[1] || 'start'}\n> node index.js\n\nServer running...`, newState };
      }
      if (subCmd === '-v' || subCmd === '--version') {
        return { output: '10.2.0', newState };
      }
      return { output: 'npm <command>\n\nUsage: npm install, npm run <script>', newState };
    }

    case 'node': {
      if (args[0] === '-v' || args[0] === '--version') {
        return { output: 'v20.10.0', newState };
      }
      if (args[0] === '-e') {
        const expr = args.slice(1).join(' ');
        if (expr.includes('console.log')) {
          const match = expr.match(/console\.log\(([^)]+)\)/);
          if (match) {
            let value = match[1].trim();
            value = value.replace(/^['"]|['"]$/g, '');
            return { output: value, newState };
          }
        }
        return { output: '', newState };
      }
      return { output: 'Welcome to Node.js v20.10.0.\nType ".help" for more information.\n> ', newState };
    }

    case 'python':
    case 'python3': {
      if (args[0] === '--version' || args[0] === '-V') {
        return { output: 'Python 3.11.4', newState };
      }
      if (args[0] === '-c') {
        const code = args.slice(1).join(' ');
        if (code.includes('print')) {
          const match = code.match(/print\(([^)]+)\)/);
          if (match) {
            let value = match[1].trim();
            value = value.replace(/^['"]|['"]$/g, '');
            return { output: value, newState };
          }
        }
        return { output: '', newState };
      }
      return { output: 'Python 3.11.4 (default, Jun  7 2023, 00:00:00)\n>>> ', newState };
    }

    case 'git': {
      const subCmd = args[0];
      if (subCmd === 'status') {
        return { 
          output: `On branch main
Your branch is up to date with 'origin/main'.

nothing to commit, working tree clean`, 
          newState 
        };
      }
      if (subCmd === 'branch') {
        if (args.includes('-a')) {
          return { output: '* main\n  remotes/origin/main', newState };
        }
        return { output: '* main', newState };
      }
      if (subCmd === 'log') {
        return { 
          output: `commit abc123def456789 (HEAD -> main, origin/main)
Author: User <user@example.com>
Date:   Thu Nov 27 12:00:00 2024 +0000

    Initial commit`, 
          newState 
        };
      }
      if (subCmd === '--version') {
        return { output: 'git version 2.39.2', newState };
      }
      return { output: 'usage: git <command> [<args>]', newState };
    }

    case 'curl': {
      const url = args.find(a => a.startsWith('http'));
      if (!url) {
        return { output: 'curl: no URL specified', newState, isError: true };
      }
      return { output: `<!DOCTYPE html>\n<html>\n<head><title>Example</title></head>\n<body>Simulated response from ${url}</body>\n</html>`, newState };
    }

    case 'wget': {
      const url = args.find(a => a.startsWith('http'));
      if (!url) {
        return { output: 'wget: no URL specified', newState, isError: true };
      }
      return { output: `--2024-11-27 12:00:00--  ${url}\nResolving... connected.\nHTTP request sent, awaiting response... 200 OK\nSaving to: 'index.html'\nindex.html          100%[===================>]     1.2K  --.-KB/s    in 0s`, newState };
    }

    case 'ping': {
      const host = args[0];
      if (!host) {
        return { output: 'ping: missing host operand', newState, isError: true };
      }
      return { output: `PING ${host} (127.0.0.1) 56(84) bytes of data.\n64 bytes from ${host} (127.0.0.1): icmp_seq=1 ttl=64 time=0.042 ms\n64 bytes from ${host} (127.0.0.1): icmp_seq=2 ttl=64 time=0.038 ms\n\n--- ${host} ping statistics ---\n2 packets transmitted, 2 received, 0% packet loss, time 1001ms`, newState };
    }

    case 'cal': {
      const now = new Date();
      const month = now.toLocaleString('en-US', { month: 'long' });
      const year = now.getFullYear();
      return { 
        output: `     ${month} ${year}\nSu Mo Tu We Th Fr Sa\n                1  2\n 3  4  5  6  7  8  9\n10 11 12 13 14 15 16\n17 18 19 20 21 22 23\n24 25 26 27 28 29 30`, 
        newState 
      };
    }

    default:
      return { 
        output: `${cmd}: command not found`, 
        newState, 
        isError: true 
      };
  }
}
