"use client";

import React from 'react';
import { X, FileCode, FileJson, FileType, FileText, Braces, File, FileCog } from 'lucide-react';
import { useEditor } from '@/context/EditorContext';
import { Tab } from '@/types';
import { cn } from '@/lib/utils';

function getTabIcon(filename: string) {
  const ext = filename.split('.').pop()?.toLowerCase();
  const name = filename.toLowerCase();

  if (name === 'package.json') return <FileJson size={14} className="text-[#cb3837]" />;
  if (name === 'tsconfig.json') return <Braces size={14} className="text-[#3178c6]" />;
  if (name === '.gitignore') return <FileCog size={14} className="text-[#f05032]" />;
  if (name.endsWith('.md')) return <FileText size={14} className="text-[#083fa1]" />;

  const iconMap: Record<string, React.ReactNode> = {
    ts: <FileCode size={14} className="text-[#3178c6]" />,
    tsx: <FileCode size={14} className="text-[#3178c6]" />,
    js: <FileCode size={14} className="text-[#f7df1e]" />,
    jsx: <FileCode size={14} className="text-[#61dafb]" />,
    json: <FileJson size={14} className="text-[#cbcb41]" />,
    css: <FileType size={14} className="text-[#1572b6]" />,
    scss: <FileType size={14} className="text-[#cc6699]" />,
    html: <FileCode size={14} className="text-[#e34f26]" />,
  };

  return iconMap[ext || ''] || <File size={14} className="text-[#858585]" />;
}

interface TabItemProps {
  tab: Tab;
  isActive: boolean;
}

function TabItem({ tab, isActive }: TabItemProps) {
  const { setActiveTab, closeTab, saveTab } = useEditor();

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    closeTab(tab.id);
  };

  const handleMiddleClick = (e: React.MouseEvent) => {
    if (e.button === 1) {
      e.preventDefault();
      closeTab(tab.id);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      saveTab(tab.id);
    }
  };

  return (
    <div
      className={cn(
        "editor-tab group flex items-center h-[35px] px-3 border-r border-[var(--tab-border)] cursor-pointer select-none min-w-[120px] max-w-[200px]",
        isActive 
          ? "bg-[var(--tab-active-bg)] border-t-2 border-t-[var(--accent-primary)]" 
          : "bg-[var(--tab-inactive-bg)]"
      )}
      onClick={() => setActiveTab(tab.id)}
      onMouseDown={handleMiddleClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <span className="mr-2 flex-shrink-0">
        {getTabIcon(tab.name)}
      </span>
      
      <span className={cn(
        "truncate text-[13px]",
        isActive ? "text-[var(--text-active)]" : "text-[var(--text-secondary)]",
        tab.isDirty && "italic"
      )}>
        {tab.name}
      </span>

      {tab.isDirty && (
        <span className="ml-1 w-2 h-2 rounded-full bg-[var(--text-active)] flex-shrink-0 group-hover:hidden" />
      )}
      
      <button
        className={cn(
          "ml-auto p-0.5 rounded hover:bg-[var(--hover-bg)] transition-colors flex-shrink-0",
          tab.isDirty ? "hidden group-hover:block" : "opacity-0 group-hover:opacity-100"
        )}
        onClick={handleClose}
        title="Close (Ctrl+W)"
      >
        <X size={14} className="text-[var(--text-secondary)] hover:text-[var(--text-active)]" />
      </button>
    </div>
  );
}

export function EditorTabs() {
  const { tabs, activeTabId } = useEditor();

  if (tabs.length === 0) {
    return null;
  }

  return (
    <div className="flex bg-[var(--tab-inactive-bg)] border-b border-[var(--border-color)] overflow-x-auto">
      {tabs.map((tab) => (
        <TabItem 
          key={tab.id} 
          tab={tab} 
          isActive={tab.id === activeTabId} 
        />
      ))}
      {/* Empty space filler */}
      <div className="flex-1 bg-[var(--tab-inactive-bg)]" />
    </div>
  );
}

