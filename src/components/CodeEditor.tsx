"use client";

import React, { useCallback } from 'react';
import Editor, { OnMount, OnChange } from '@monaco-editor/react';
import { useEditor } from '@/context/EditorContext';
import { Code2, FileCode2 } from 'lucide-react';

const editorOptions = {
  fontSize: 14,
  fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', 'Consolas', monospace",
  fontLigatures: true,
  lineHeight: 22,
  minimap: { enabled: true, scale: 1 },
  scrollBeyondLastLine: false,
  smoothScrolling: true,
  cursorBlinking: 'smooth' as const,
  cursorSmoothCaretAnimation: 'on' as const,
  renderLineHighlight: 'all' as const,
  renderWhitespace: 'selection' as const,
  bracketPairColorization: { enabled: true },
  guides: {
    bracketPairs: true,
    indentation: true,
  },
  padding: { top: 16, bottom: 16 },
  wordWrap: 'off' as const,
  automaticLayout: true,
  tabSize: 2,
  formatOnPaste: true,
  formatOnType: true,
};

function WelcomeScreen() {
  const { openFile, files } = useEditor();

  const recentFiles = files
    .flatMap(function flattenFiles(node): { name: string; path: string }[] {
      if (node.type === 'file') {
        return [{ name: node.name, path: node.path }];
      }
      return node.children?.flatMap(flattenFiles) || [];
    })
    .slice(0, 5);

  return (
    <div className="h-full flex items-center justify-center bg-[var(--editor-bg)]">
      <div className="text-center max-w-lg animate-fadeIn">
        <div className="mb-8">
          <Code2 size={80} className="mx-auto text-[var(--accent-primary)] opacity-70" />
        </div>
        
        <h1 className="text-3xl font-light text-[var(--text-primary)] mb-2">
          VSCode Web
        </h1>
        <p className="text-[var(--text-secondary)] mb-8">
          A web-based code editor powered by Monaco
        </p>

        <div className="text-left bg-[var(--sidebar-bg)] rounded-lg p-6 mb-6">
          <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4 uppercase tracking-wider">
            Start
          </h2>
          <div className="space-y-2">
            <button className="flex items-center gap-3 text-[var(--text-link)] hover:underline">
              <FileCode2 size={16} />
              New File
            </button>
            <button className="flex items-center gap-3 text-[var(--text-link)] hover:underline">
              <FileCode2 size={16} />
              Open Folder
            </button>
          </div>
        </div>

        <div className="text-left bg-[var(--sidebar-bg)] rounded-lg p-6">
          <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4 uppercase tracking-wider">
            Recent
          </h2>
          <div className="space-y-2">
            {recentFiles.map((file, i) => (
              <button
                key={i}
                className="flex items-center gap-3 text-[var(--text-link)] hover:underline w-full text-left"
                onClick={() => {
                  const node = files.flatMap(function find(n): typeof n[] {
                    if (n.path === file.path) return [n];
                    return n.children?.flatMap(find) || [];
                  })[0];
                  if (node) openFile(node);
                }}
              >
                <FileCode2 size={16} />
                <span className="truncate">{file.path}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 text-xs text-[var(--text-secondary)]">
          <p className="mb-2">Keyboard Shortcuts</p>
          <div className="flex justify-center gap-6">
            <span><kbd className="px-1.5 py-0.5 bg-[var(--hover-bg)] rounded text-[10px]">Ctrl+S</kbd> Save</span>
            <span><kbd className="px-1.5 py-0.5 bg-[var(--hover-bg)] rounded text-[10px]">Ctrl+P</kbd> Quick Open</span>
            <span><kbd className="px-1.5 py-0.5 bg-[var(--hover-bg)] rounded text-[10px]">Ctrl+`</kbd> Terminal</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CodeEditor() {
  const { tabs, activeTabId, updateTabContent, saveTab } = useEditor();
  
  const activeTab = tabs.find(t => t.id === activeTabId);

  const handleEditorMount: OnMount = useCallback((editor, monaco) => {
    // Set the theme
    monaco.editor.defineTheme('vscode-dark-plus', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6A9955', fontStyle: 'italic' },
        { token: 'keyword', foreground: '569CD6' },
        { token: 'string', foreground: 'CE9178' },
        { token: 'number', foreground: 'B5CEA8' },
        { token: 'type', foreground: '4EC9B0' },
        { token: 'function', foreground: 'DCDCAA' },
        { token: 'variable', foreground: '9CDCFE' },
        { token: 'constant', foreground: '4FC1FF' },
      ],
      colors: {
        'editor.background': '#1e1e1e',
        'editor.foreground': '#d4d4d4',
        'editor.lineHighlightBackground': '#2a2d2e',
        'editor.selectionBackground': '#264f78',
        'editorCursor.foreground': '#aeafad',
        'editorWhitespace.foreground': '#3b3b3b',
        'editorLineNumber.foreground': '#858585',
        'editorLineNumber.activeForeground': '#c6c6c6',
        'editor.inactiveSelectionBackground': '#3a3d41',
        'editorIndentGuide.background1': '#404040',
        'editorIndentGuide.activeBackground1': '#707070',
      },
    });
    monaco.editor.setTheme('vscode-dark-plus');

    // Add keyboard shortcut for save
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      if (activeTabId) {
        saveTab(activeTabId);
      }
    });

    // Focus the editor
    editor.focus();
  }, [activeTabId, saveTab]);

  const handleChange: OnChange = useCallback((value) => {
    if (activeTabId && value !== undefined) {
      updateTabContent(activeTabId, value);
    }
  }, [activeTabId, updateTabContent]);

  if (!activeTab) {
    return <WelcomeScreen />;
  }

  return (
    <div className="h-full w-full">
      <Editor
        height="100%"
        language={activeTab.language}
        value={activeTab.content}
        onChange={handleChange}
        onMount={handleEditorMount}
        options={editorOptions}
        loading={
          <div className="h-full w-full flex items-center justify-center bg-[var(--editor-bg)]">
            <div className="text-[var(--text-secondary)]">Loading editor...</div>
          </div>
        }
      />
    </div>
  );
}

