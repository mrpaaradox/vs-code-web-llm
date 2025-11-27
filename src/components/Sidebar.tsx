"use client";

import React, { useState, useEffect, useRef } from 'react';
import { useEditor } from '@/context/EditorContext';
import { FileExplorer } from './FileExplorer';
import { Marketplace } from './Marketplace';
import { Search, GitBranch, Bug, Blocks, FileCode, X, ChevronRight, ChevronDown, Replace } from 'lucide-react';
import { cn } from '@/lib/utils';

function SearchPanel() {
  const { search, searchQuery, searchResults, clearSearch, goToSearchResult, isSearching, files } = useEditor();
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [replaceQuery, setReplaceQuery] = useState('');
  const [showReplace, setShowReplace] = useState(false);
  const [matchCase, setMatchCase] = useState(false);
  const [wholeWord, setWholeWord] = useState(false);
  const [useRegex, setUseRegex] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      search(localQuery);
    }, 300);
    return () => clearTimeout(timeout);
  }, [localQuery, search]);

  const handleClear = () => {
    setLocalQuery('');
    clearSearch();
    inputRef.current?.focus();
  };

  // Group results by file
  const groupedResults = searchResults.reduce((acc, result) => {
    const path = result.file.path;
    if (!acc[path]) {
      acc[path] = { file: result.file, matches: [] };
    }
    acc[path].matches.push(result);
    return acc;
  }, {} as Record<string, { file: typeof searchResults[0]['file']; matches: typeof searchResults }>);

  const totalFiles = Object.keys(groupedResults).length;

  return (
    <div className="h-full flex flex-col bg-[var(--sidebar-bg)]">
      <div className="p-3 border-b border-[var(--border-color)]">
        {/* Search input */}
        <div className="relative mb-2">
          <input
            ref={inputRef}
            type="text"
            placeholder="Search"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            className="w-full bg-[var(--editor-bg)] border border-[var(--border-color)] rounded px-3 py-1.5 pr-8 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-primary)]"
          />
          {localQuery && (
            <button
              onClick={handleClear}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 hover:bg-[var(--hover-bg)] rounded"
            >
              <X size={14} className="text-[var(--text-secondary)]" />
            </button>
          )}
        </div>

        {/* Replace input */}
        {showReplace && (
          <div className="relative mb-2">
            <input
              type="text"
              placeholder="Replace"
              value={replaceQuery}
              onChange={(e) => setReplaceQuery(e.target.value)}
              className="w-full bg-[var(--editor-bg)] border border-[var(--border-color)] rounded px-3 py-1.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
        )}

        {/* Options */}
        <div className="flex items-center gap-1 mb-2">
          <button
            onClick={() => setShowReplace(!showReplace)}
            className={cn(
              "p-1 rounded transition-colors",
              showReplace ? "bg-[var(--hover-bg)]" : "hover:bg-[var(--hover-bg)]"
            )}
            title="Toggle Replace"
          >
            <Replace size={14} className="text-[var(--text-secondary)]" />
          </button>
          <div className="flex-1" />
          <button
            onClick={() => setMatchCase(!matchCase)}
            className={cn(
              "px-1.5 py-0.5 text-xs rounded transition-colors font-medium",
              matchCase 
                ? "bg-[var(--accent-primary)] text-white" 
                : "text-[var(--text-secondary)] hover:bg-[var(--hover-bg)]"
            )}
            title="Match Case"
          >
            Aa
          </button>
          <button
            onClick={() => setWholeWord(!wholeWord)}
            className={cn(
              "px-1.5 py-0.5 text-xs rounded transition-colors font-medium",
              wholeWord 
                ? "bg-[var(--accent-primary)] text-white" 
                : "text-[var(--text-secondary)] hover:bg-[var(--hover-bg)]"
            )}
            title="Match Whole Word"
          >
            ab
          </button>
          <button
            onClick={() => setUseRegex(!useRegex)}
            className={cn(
              "px-1.5 py-0.5 text-xs rounded transition-colors font-medium",
              useRegex 
                ? "bg-[var(--accent-primary)] text-white" 
                : "text-[var(--text-secondary)] hover:bg-[var(--hover-bg)]"
            )}
            title="Use Regular Expression"
          >
            .*
          </button>
        </div>

        {/* Results count */}
        {isSearching && localQuery && (
          <div className="text-xs text-[var(--text-secondary)]">
            {searchResults.length} results in {totalFiles} files
          </div>
        )}
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto">
        {!localQuery ? (
          <div className="p-4 text-center text-sm text-[var(--text-secondary)]">
            <Search size={48} className="mx-auto mb-2 opacity-30" />
            <p>Search to find matches across your files</p>
          </div>
        ) : searchResults.length === 0 ? (
          <div className="p-4 text-center text-sm text-[var(--text-secondary)]">
            <p>No results found for &quot;{localQuery}&quot;</p>
          </div>
        ) : (
          <div className="py-1">
            {Object.entries(groupedResults).map(([path, { file, matches }]) => (
              <SearchResultGroup 
                key={path} 
                file={file} 
                matches={matches} 
                query={localQuery}
                onSelect={goToSearchResult}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

interface SearchResultGroupProps {
  file: { name: string; path: string };
  matches: Array<{ line: number; content: string; matchStart: number; matchEnd: number; file: any }>;
  query: string;
  onSelect: (result: any) => void;
}

function SearchResultGroup({ file, matches, query, onSelect }: SearchResultGroupProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div>
      <button
        className="w-full flex items-center gap-1 px-2 py-1 hover:bg-[var(--hover-bg)] text-left"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        {isExpanded ? (
          <ChevronDown size={16} className="text-[var(--text-secondary)] flex-shrink-0" />
        ) : (
          <ChevronRight size={16} className="text-[var(--text-secondary)] flex-shrink-0" />
        )}
        <FileCode size={14} className="text-[var(--accent-primary)] flex-shrink-0" />
        <span className="text-sm text-[var(--text-primary)] truncate flex-1">{file.name}</span>
        <span className="text-xs text-[var(--text-secondary)] bg-[var(--hover-bg)] px-1.5 rounded">
          {matches.length}
        </span>
      </button>

      {isExpanded && (
        <div className="ml-6">
          {matches.map((match, i) => (
            <button
              key={`${match.line}-${i}`}
              className="w-full flex items-start gap-2 px-2 py-1 hover:bg-[var(--hover-bg)] text-left group"
              onClick={() => onSelect(match)}
            >
              <span className="text-xs text-[var(--text-secondary)] w-8 text-right flex-shrink-0">
                {match.line}
              </span>
              <span className="text-sm text-[var(--text-primary)] truncate flex-1">
                <HighlightedText text={match.content} query={query} />
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function HighlightedText({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;

  const parts: React.ReactNode[] = [];
  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase();
  let lastIndex = 0;

  let index = lowerText.indexOf(lowerQuery);
  while (index !== -1) {
    // Add text before match
    if (index > lastIndex) {
      parts.push(text.slice(lastIndex, index));
    }
    // Add highlighted match
    parts.push(
      <span key={index} className="bg-[#613214] text-[#f0a66e] rounded-sm">
        {text.slice(index, index + query.length)}
      </span>
    );
    lastIndex = index + query.length;
    index = lowerText.indexOf(lowerQuery, lastIndex);
  }
  // Add remaining text
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return <>{parts}</>;
}

function GitPanel() {
  return (
    <div className="h-full flex flex-col bg-[var(--sidebar-bg)] p-4">
      <div className="flex items-center gap-2 mb-4">
        <input
          type="text"
          placeholder="Message (Ctrl+Enter to commit)"
          className="flex-1 bg-[var(--editor-bg)] border border-[var(--border-color)] rounded px-3 py-1.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-primary)]"
        />
      </div>
      <button className="w-full bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white py-1.5 rounded text-sm font-medium transition-colors">
        Commit
      </button>
      <div className="mt-6 text-center text-sm text-[var(--text-secondary)]">
        <GitBranch size={48} className="mx-auto mb-2 opacity-30" />
        <p>No changes detected</p>
        <p className="text-xs mt-1">main branch</p>
      </div>
    </div>
  );
}

function DebugPanel() {
  return (
    <div className="h-full flex flex-col bg-[var(--sidebar-bg)] p-4">
      <button className="w-full bg-[var(--terminal-green)] hover:opacity-90 text-[var(--editor-bg)] py-1.5 rounded text-sm font-medium transition-opacity flex items-center justify-center gap-2">
        <Bug size={16} />
        Start Debugging
      </button>
      <div className="mt-6 text-center text-sm text-[var(--text-secondary)]">
        <Bug size={48} className="mx-auto mb-2 opacity-30" />
        <p>Run and Debug</p>
        <p className="text-xs mt-1">Configure or run your debugger</p>
      </div>
    </div>
  );
}

function ExtensionsPanel() {
  const extensions = [
    { name: 'Prettier', publisher: 'Prettier', installed: true },
    { name: 'ESLint', publisher: 'Microsoft', installed: true },
    { name: 'GitLens', publisher: 'GitKraken', installed: false },
    { name: 'Tailwind CSS IntelliSense', publisher: 'Tailwind Labs', installed: true },
    { name: 'Thunder Client', publisher: 'Thunder Client', installed: false },
  ];

  return (
    <div className="h-full flex flex-col bg-[var(--sidebar-bg)]">
      <div className="p-4">
        <input
          type="text"
          placeholder="Search Extensions in Marketplace"
          className="w-full bg-[var(--editor-bg)] border border-[var(--border-color)] rounded px-3 py-1.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-primary)]"
        />
      </div>
      <div className="flex-1 overflow-y-auto">
        <div className="px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
          Installed
        </div>
        {extensions.filter(e => e.installed).map((ext, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-2 hover:bg-[var(--hover-bg)] cursor-pointer">
            <Blocks size={32} className="text-[var(--accent-primary)]" />
            <div className="flex-1 min-w-0">
              <div className="text-sm text-[var(--text-primary)] truncate">{ext.name}</div>
              <div className="text-xs text-[var(--text-secondary)] truncate">{ext.publisher}</div>
            </div>
          </div>
        ))}
        <div className="px-2 py-1 mt-2 text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
          Recommended
        </div>
        {extensions.filter(e => !e.installed).map((ext, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-2 hover:bg-[var(--hover-bg)] cursor-pointer">
            <Blocks size={32} className="text-[var(--text-secondary)]" />
            <div className="flex-1 min-w-0">
              <div className="text-sm text-[var(--text-primary)] truncate">{ext.name}</div>
              <div className="text-xs text-[var(--text-secondary)] truncate">{ext.publisher}</div>
            </div>
            <button className="text-xs bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white px-2 py-0.5 rounded">
              Install
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Sidebar() {
  const { activeActivity, sidebarWidth, setSidebarWidth } = useEditor();

  const renderContent = () => {
    switch (activeActivity) {
      case 'explorer':
        return <FileExplorer />;
      case 'search':
        return <SearchPanel />;
      case 'git':
        return <GitPanel />;
      case 'debug':
        return <DebugPanel />;
      case 'extensions':
        return <ExtensionsPanel />;
      case 'marketplace':
        return <Marketplace />;
      default:
        return <FileExplorer />;
    }
  };

  const handleResizeStart = (e: React.MouseEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = sidebarWidth;

    const onMouseMove = (e: MouseEvent) => {
      const delta = e.clientX - startX;
      setSidebarWidth(startWidth + delta);
    };

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  return (
    <div 
      className="h-full bg-[var(--sidebar-bg)] border-r border-[var(--border-color)] relative"
      style={{ width: sidebarWidth }}
    >
      {renderContent()}
      
      {/* Resize Handle */}
      <div 
        className="resizable-handle resizable-handle-horizontal"
        onMouseDown={handleResizeStart}
      />
    </div>
  );
}
