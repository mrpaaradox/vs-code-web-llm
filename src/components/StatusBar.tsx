"use client";

import React from 'react';
import {
  GitBranch,
  AlertCircle,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Radio,
  Wifi,
} from 'lucide-react';
import { useEditor } from '@/context/EditorContext';

export function StatusBar() {
  const { tabs, activeTabId, togglePanel, isPanelOpen } = useEditor();
  const activeTab = tabs.find(t => t.id === activeTabId);

  const getLineCol = () => {
    if (!activeTab) return { line: 1, col: 1 };
    const lines = activeTab.content.split('\n');
    return { line: lines.length, col: 1 };
  };

  const { line, col } = getLineCol();

  return (
    <div className="h-[22px] bg-[var(--statusbar-bg)] flex items-center justify-between px-2 text-[12px] text-white select-none">
      {/* Left side */}
      <div className="flex items-center gap-3">
        <button className="flex items-center gap-1 hover:bg-white/10 px-1.5 py-0.5 rounded transition-colors">
          <GitBranch size={14} />
          <span>main</span>
        </button>

        <button className="flex items-center gap-1 hover:bg-white/10 px-1.5 py-0.5 rounded transition-colors">
          <Radio size={12} className="text-green-400" />
          <span>0</span>
          <AlertTriangle size={12} className="text-yellow-400 ml-1" />
          <span>0</span>
        </button>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {activeTab && (
          <>
            <button className="hover:bg-white/10 px-1.5 py-0.5 rounded transition-colors">
              Ln {line}, Col {col}
            </button>
            <button className="hover:bg-white/10 px-1.5 py-0.5 rounded transition-colors">
              Spaces: 2
            </button>
            <button className="hover:bg-white/10 px-1.5 py-0.5 rounded transition-colors">
              UTF-8
            </button>
            <button className="hover:bg-white/10 px-1.5 py-0.5 rounded transition-colors">
              LF
            </button>
            <button className="hover:bg-white/10 px-1.5 py-0.5 rounded transition-colors capitalize">
              {activeTab.language}
            </button>
          </>
        )}

        <button 
          className="flex items-center gap-1 hover:bg-white/10 px-1.5 py-0.5 rounded transition-colors"
          onClick={togglePanel}
          title={isPanelOpen ? "Hide Panel" : "Show Panel"}
        >
          <CheckCircle2 size={14} />
          <span>Prettier</span>
        </button>

        <button className="flex items-center gap-1 hover:bg-white/10 px-1.5 py-0.5 rounded transition-colors">
          <Wifi size={14} />
        </button>

        <button className="flex items-center gap-1 hover:bg-white/10 px-1.5 py-0.5 rounded transition-colors">
          <Bell size={14} />
        </button>
      </div>
    </div>
  );
}

