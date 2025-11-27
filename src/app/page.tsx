"use client";

import React from 'react';
import { EditorProvider } from '@/context/EditorContext';
import { 
  ActivityBar, 
  Sidebar, 
  EditorTabs, 
  CodeEditor, 
  Panel,
  StatusBar 
} from '@/components';

function EditorLayout() {
  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-[var(--editor-bg)]">
      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Activity Bar */}
        <ActivityBar />

        {/* Sidebar */}
        <Sidebar />

        {/* Editor Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Tabs */}
          <EditorTabs />

          {/* Editor */}
          <div className="flex-1 overflow-hidden">
            <CodeEditor />
          </div>

          {/* Panel (Terminal, Problems, etc.) */}
          <Panel />
        </div>
      </div>

      {/* Status Bar */}
      <StatusBar />
    </div>
  );
}

export default function Home() {
  return (
    <EditorProvider>
      <EditorLayout />
    </EditorProvider>
  );
}
