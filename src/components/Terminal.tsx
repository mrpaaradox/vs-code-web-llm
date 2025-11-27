"use client";

import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  Terminal as TerminalIcon,
  AlertCircle,
  FileOutput,
  Bug,
  X,
  Plus,
  Maximize2,
  Trash2,
  MoreHorizontal,
} from 'lucide-react';
import { useEditor } from '@/context/EditorContext';
import { PanelType } from '@/types';
import { cn } from '@/lib/utils';
import { executeTerminalCommand, createTerminalState, getCompletions, TerminalState } from '@/lib/terminal';

interface PanelTabProps {
  type: PanelType;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

function PanelTab({ type, label, icon, badge }: PanelTabProps) {
  const { activePanel, setActivePanel } = useEditor();
  const isActive = activePanel === type;

  return (
    <button
      className={cn(
        "flex items-center gap-1.5 px-3 py-1.5 text-[11px] uppercase tracking-wider transition-colors",
        isActive
          ? "text-[var(--text-active)] border-t-2 border-[var(--accent-primary)] -mt-[2px]"
          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      )}
      onClick={() => setActivePanel(type)}
    >
      {icon}
      {label}
      {badge !== undefined && badge > 0 && (
        <span className="ml-1 px-1.5 py-0.5 bg-[var(--accent-primary)] text-white text-[10px] rounded-full">
          {badge}
        </span>
      )}
    </button>
  );
}

interface TerminalLine {
  id: string;
  content: string;
  isError?: boolean;
  isPrompt?: boolean;
}

// Parse ANSI codes to React elements
function parseAnsiToReact(text: string, isError?: boolean): React.ReactNode {
  if (!text) return null;

  // Define color mappings
  const colorClasses: Record<string, string> = {
    '\x1b[0m': '',
    '\x1b[1;34m': 'text-blue-400 font-bold',
    '\x1b[1;31m': 'text-red-400 font-bold',
    '\x1b[31m': 'text-red-400',
    '\x1b[32m': 'text-green-400',
    '\x1b[33m': 'text-yellow-400',
    '\x1b[34m': 'text-blue-400',
    '\x1b[35m': 'text-purple-400',
    '\x1b[36m': 'text-cyan-400',
    '\x1b[37m': 'text-white',
  };

  // Split text by ANSI codes
  const ansiRegex = /\x1b\[[0-9;]*m/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let currentClass = isError ? 'text-red-400' : '';
  let match;
  let keyIndex = 0;

  while ((match = ansiRegex.exec(text)) !== null) {
    // Add text before the ANSI code
    if (match.index > lastIndex) {
      const textPart = text.slice(lastIndex, match.index);
      parts.push(
        currentClass ? (
          <span key={keyIndex++} className={currentClass}>{textPart}</span>
        ) : (
          textPart
        )
      );
    }

    // Update current class based on ANSI code
    const code = match[0];
    if (code === '\x1b[0m') {
      currentClass = isError ? 'text-red-400' : '';
    } else if (colorClasses[code]) {
      currentClass = colorClasses[code];
    }

    lastIndex = match.index + match[0].length;
  }

  // Add remaining text
  if (lastIndex < text.length) {
    const textPart = text.slice(lastIndex);
    parts.push(
      currentClass ? (
        <span key={keyIndex++} className={currentClass}>{textPart}</span>
      ) : (
        textPart
      )
    );
  }

  return parts.length > 0 ? parts : text;
}

function TerminalContent() {
  const { files } = useEditor();
  const [lines, setLines] = useState<TerminalLine[]>([
    { id: 'welcome-1', content: 'Welcome to Ubuntu 22.04.3 LTS (GNU/Linux 5.15.0-generic x86_64)' },
    { id: 'welcome-2', content: '' },
    { id: 'welcome-3', content: ' * Documentation:  https://help.ubuntu.com' },
    { id: 'welcome-4', content: ' * Management:     https://landscape.canonical.com' },
    { id: 'welcome-5', content: ' * Support:        https://ubuntu.com/advantage' },
    { id: 'welcome-6', content: '' },
    { id: 'welcome-7', content: 'Type "help" for available commands.' },
    { id: 'welcome-8', content: '' },
  ]);
  const [input, setInput] = useState('');
  const [terminalState, setTerminalState] = useState<TerminalState>(() => createTerminalState());
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [savedInput, setSavedInput] = useState('');
  
  const terminalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom when lines change
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [lines]);

  // Focus input on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const getPrompt = useCallback(() => {
    const user = terminalState.env.USER;
    const host = terminalState.env.HOSTNAME;
    let path = terminalState.currentPath;
    
    // Replace home with ~
    if (path === '/') {
      path = '~';
    } else if (path.startsWith('/')) {
      path = '~' + path;
    }
    
    return { user, host, path };
  }, [terminalState.env.USER, terminalState.env.HOSTNAME, terminalState.currentPath]);

  const executeCommand = useCallback((cmd: string) => {
    const { user, host, path } = getPrompt();
    const promptStr = `${user}@${host}:${path}$ ${cmd}`;
    
    const commandLine: TerminalLine = {
      id: `cmd-${Date.now()}`,
      content: promptStr,
      isPrompt: true,
    };

    const result = executeTerminalCommand(cmd, terminalState, files);
    
    if (result.output === '\x1b[CLEAR]') {
      setLines([]);
    } else {
      const outputLines: TerminalLine[] = result.output
        ? result.output.split('\n').map((line, i) => ({
            id: `out-${Date.now()}-${i}`,
            content: line,
            isError: result.isError,
          }))
        : [];

      setLines(prev => [...prev, commandLine, ...outputLines]);
    }

    setTerminalState(result.newState);
    setInput('');
    setHistoryIndex(-1);
    setSavedInput('');
  }, [getPrompt, terminalState, files]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      executeCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const history = terminalState.history;
      if (history.length > 0) {
        if (historyIndex === -1) {
          setSavedInput(input);
        }
        const newIndex = historyIndex === -1 
          ? history.length - 1 
          : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        setInput(history[newIndex] || '');
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const history = terminalState.history;
      if (historyIndex !== -1) {
        const newIndex = historyIndex + 1;
        if (newIndex >= history.length) {
          setHistoryIndex(-1);
          setInput(savedInput);
        } else {
          setHistoryIndex(newIndex);
          setInput(history[newIndex] || '');
        }
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const completions = getCompletions(input, terminalState, files);
      
      if (completions.length === 1) {
        // Single match - complete it
        const parts = input.split(' ');
        parts[parts.length - 1] = completions[0];
        setInput(parts.join(' '));
      } else if (completions.length > 1) {
        // Multiple matches - show them
        const { user, host, path } = getPrompt();
        const promptStr = `${user}@${host}:${path}$ ${input}`;
        
        setLines(prev => [
          ...prev,
          { id: `tab-prompt-${Date.now()}`, content: promptStr, isPrompt: true },
          { id: `tab-${Date.now()}`, content: completions.join('  ') },
        ]);
        
        // Find common prefix
        const commonPrefix = completions.reduce((prefix, completion) => {
          while (!completion.startsWith(prefix)) {
            prefix = prefix.slice(0, -1);
          }
          return prefix;
        }, completions[0]);
        
        if (commonPrefix.length > (input.split(' ').pop()?.length || 0)) {
          const parts = input.split(' ');
          parts[parts.length - 1] = commonPrefix;
          setInput(parts.join(' '));
        }
      }
    } else if (e.ctrlKey && e.key === 'c') {
      e.preventDefault();
      const { user, host, path } = getPrompt();
      setLines(prev => [...prev, { 
        id: `int-${Date.now()}`, 
        content: `${user}@${host}:${path}$ ${input}^C`,
        isPrompt: true,
      }]);
      setInput('');
      setHistoryIndex(-1);
      setSavedInput('');
    } else if (e.ctrlKey && e.key === 'l') {
      e.preventDefault();
      setLines([]);
    } else if (e.ctrlKey && e.key === 'a') {
      e.preventDefault();
      inputRef.current?.setSelectionRange(0, 0);
    } else if (e.ctrlKey && e.key === 'e') {
      e.preventDefault();
      inputRef.current?.setSelectionRange(input.length, input.length);
    } else if (e.ctrlKey && e.key === 'u') {
      e.preventDefault();
      setInput('');
    } else if (e.ctrlKey && e.key === 'k') {
      e.preventDefault();
      const cursorPos = inputRef.current?.selectionStart || 0;
      setInput(input.slice(0, cursorPos));
    } else if (e.ctrlKey && e.key === 'w') {
      e.preventDefault();
      // Delete last word
      const newInput = input.replace(/\s*\S+\s*$/, '');
      setInput(newInput);
    }
  };

  const handleTerminalClick = () => {
    inputRef.current?.focus();
  };

  const handleClear = () => {
    setLines([]);
  };

  const { user, host, path } = getPrompt();

  return (
    <div 
      className="h-full flex flex-col font-mono text-sm bg-[#1a1a1a] cursor-text select-text"
      onClick={handleTerminalClick}
    >
      <div 
        ref={terminalRef}
        className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-2"
      >
        {lines.map((line) => (
          <div 
            key={line.id}
            className={cn(
              "whitespace-pre-wrap break-words leading-5",
              line.isPrompt && "text-[#98c379]"
            )}
          >
            {parseAnsiToReact(line.content, line.isError)}
          </div>
        ))}
        
        {/* Current input line */}
        <div className="flex items-center leading-5 whitespace-pre">
          <span className="text-[#61afef]">{user}</span>
          <span className="text-white">@</span>
          <span className="text-[#61afef]">{host}</span>
          <span className="text-white">:</span>
          <span className="text-[#c678dd]">{path}</span>
          <span className="text-white">$ </span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setHistoryIndex(-1);
            }}
            onKeyDown={handleKeyDown}
            className="flex-1 min-w-0 bg-transparent outline-none text-[#abb2bf] caret-[#528bff] selection:bg-[#3e4451]"
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
          />
        </div>
      </div>

      {/* Clear button */}
      <button 
        onClick={handleClear}
        className="absolute bottom-3 right-3 p-1.5 hover:bg-white/10 rounded opacity-40 hover:opacity-100 transition-opacity z-10"
        title="Clear Terminal (Ctrl+L)"
      >
        <Trash2 size={14} className="text-gray-400" />
      </button>
    </div>
  );
}

function ProblemsContent() {
  return (
    <div className="h-full flex items-center justify-center text-[var(--text-secondary)]">
      <div className="text-center">
        <AlertCircle size={32} className="mx-auto mb-2 opacity-40" />
        <p>No problems detected</p>
      </div>
    </div>
  );
}

function OutputContent() {
  return (
    <div className="h-full flex items-center justify-center text-[var(--text-secondary)]">
      <div className="text-center">
        <FileOutput size={32} className="mx-auto mb-2 opacity-40" />
        <p>No output</p>
      </div>
    </div>
  );
}

function DebugConsoleContent() {
  return (
    <div className="h-full flex items-center justify-center text-[var(--text-secondary)]">
      <div className="text-center">
        <Bug size={32} className="mx-auto mb-2 opacity-40" />
        <p>Debug console</p>
        <p className="text-xs mt-1">Start debugging to see output</p>
      </div>
    </div>
  );
}

export function Panel() {
  const { isPanelOpen, panelHeight, togglePanel, activePanel, setPanelHeight } = useEditor();

  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    const startY = e.clientY;
    const startHeight = panelHeight;

    const onMouseMove = (e: MouseEvent) => {
      const delta = startY - e.clientY;
      setPanelHeight(startHeight + delta);
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  if (!isPanelOpen) {
    return null;
  }

  const renderContent = () => {
    switch (activePanel) {
      case 'terminal':
        return <TerminalContent />;
      case 'problems':
        return <ProblemsContent />;
      case 'output':
        return <OutputContent />;
      case 'debug':
        return <DebugConsoleContent />;
      default:
        return <TerminalContent />;
    }
  };

  return (
    <div 
      className="bg-[var(--panel-bg)] border-t border-[var(--panel-border)] flex flex-col relative"
      style={{ height: panelHeight }}
    >
      {/* Resize handle */}
      <div 
        className="absolute top-0 left-0 right-0 h-1 cursor-row-resize hover:bg-[var(--accent-primary)] transition-colors z-10"
        onMouseDown={handleResizeStart}
      />

      {/* Tab bar */}
      <div className="flex items-center justify-between border-b border-[var(--border-color)] px-2 shrink-0">
        <div className="flex items-center">
          <PanelTab type="problems" label="Problems" icon={<AlertCircle size={14} />} badge={0} />
          <PanelTab type="output" label="Output" icon={<FileOutput size={14} />} />
          <PanelTab type="debug" label="Debug Console" icon={<Bug size={14} />} />
          <PanelTab type="terminal" label="Terminal" icon={<TerminalIcon size={14} />} />
        </div>

        <div className="flex items-center gap-1">
          <button className="p-1 hover:bg-[var(--hover-bg)] rounded" title="New Terminal">
            <Plus size={14} className="text-[var(--text-secondary)]" />
          </button>
          <button className="p-1 hover:bg-[var(--hover-bg)] rounded" title="More Actions">
            <MoreHorizontal size={14} className="text-[var(--text-secondary)]" />
          </button>
          <button className="p-1 hover:bg-[var(--hover-bg)] rounded" title="Maximize Panel">
            <Maximize2 size={14} className="text-[var(--text-secondary)]" />
          </button>
          <button 
            className="p-1 hover:bg-[var(--hover-bg)] rounded" 
            title="Close Panel"
            onClick={togglePanel}
          >
            <X size={14} className="text-[var(--text-secondary)]" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden relative">
        {renderContent()}
      </div>
    </div>
  );
}
