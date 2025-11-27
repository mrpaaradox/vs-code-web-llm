"use client";

import React, { useState } from 'react';
import {
  ChevronRight,
  ChevronDown,
  File,
  Folder,
  FolderOpen,
  FileCode,
  FileJson,
  FileType,
  Braces,
  FileText,
  Image,
  FileCog,
  MoreHorizontal,
  Plus,
  FolderPlus,
  RefreshCw,
  ChevronsDownUp,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useEditor } from '@/context/EditorContext';
import { FileNode } from '@/types';
import { cn } from '@/lib/utils';
import { InputDialog } from './Dialog';

function getFileIcon(filename: string, type: 'file' | 'folder', isExpanded?: boolean) {
  if (type === 'folder') {
    return isExpanded ? (
      <FolderOpen size={16} className="text-[#dcb67a]" />
    ) : (
      <Folder size={16} className="text-[#dcb67a]" />
    );
  }

  const ext = filename.split('.').pop()?.toLowerCase();
  const name = filename.toLowerCase();

  // Special files
  if (name === 'package.json') return <FileJson size={16} className="text-[#cb3837]" />;
  if (name === 'tsconfig.json') return <Braces size={16} className="text-[#3178c6]" />;
  if (name === '.gitignore') return <FileCog size={16} className="text-[#f05032]" />;
  if (name.endsWith('.md')) return <FileText size={16} className="text-[#083fa1]" />;

  const iconMap: Record<string, React.ReactNode> = {
    ts: <FileCode size={16} className="text-[#3178c6]" />,
    tsx: <FileCode size={16} className="text-[#3178c6]" />,
    js: <FileCode size={16} className="text-[#f7df1e]" />,
    jsx: <FileCode size={16} className="text-[#61dafb]" />,
    json: <FileJson size={16} className="text-[#cbcb41]" />,
    css: <FileType size={16} className="text-[#1572b6]" />,
    scss: <FileType size={16} className="text-[#cc6699]" />,
    html: <FileCode size={16} className="text-[#e34f26]" />,
    py: <FileCode size={16} className="text-[#3776ab]" />,
    go: <FileCode size={16} className="text-[#00add8]" />,
    rs: <FileCode size={16} className="text-[#dea584]" />,
    png: <Image size={16} className="text-[#a074c4]" />,
    jpg: <Image size={16} className="text-[#a074c4]" />,
    svg: <Image size={16} className="text-[#ffb13b]" />,
  };

  return iconMap[ext || ''] || <File size={16} className="text-[#858585]" />;
}

interface FileTreeItemProps {
  node: FileNode;
  depth: number;
  onNewFile: (parentPath: string) => void;
  onNewFolder: (parentPath: string) => void;
  onRename: (node: FileNode) => void;
  onDelete: (node: FileNode) => void;
}

function FileTreeItem({ node, depth, onNewFile, onNewFolder, onRename, onDelete }: FileTreeItemProps) {
  const { openFile, toggleFolder, activeTabId, tabs } = useEditor();
  const [isHovered, setIsHovered] = useState(false);
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [contextMenuPos, setContextMenuPos] = useState({ x: 0, y: 0 });
  
  const isActive = tabs.find(t => t.id === activeTabId)?.path === node.path;
  const paddingLeft = 12 + depth * 16;

  const handleClick = () => {
    if (node.type === 'folder') {
      toggleFolder(node.id);
    } else {
      openFile(node);
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    setContextMenuPos({ x: e.clientX, y: e.clientY });
    setShowContextMenu(true);
  };

  const handleCloseContextMenu = () => {
    setShowContextMenu(false);
  };

  React.useEffect(() => {
    if (showContextMenu) {
      const handleClick = () => handleCloseContextMenu();
      document.addEventListener('click', handleClick);
      return () => document.removeEventListener('click', handleClick);
    }
  }, [showContextMenu]);

  return (
    <>
      <div
        className={cn(
          "tree-item flex items-center h-[22px] cursor-pointer select-none pr-2 group",
          isActive && "active bg-[var(--active-bg)]"
        )}
        style={{ paddingLeft }}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {node.type === 'folder' && (
          <span className="mr-1 text-[var(--text-secondary)]">
            {node.isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </span>
        )}
        {node.type === 'file' && <span className="w-4 mr-1" />}
        
        <span className="mr-2 flex-shrink-0">
          {getFileIcon(node.name, node.type, node.isExpanded)}
        </span>
        
        <span className={cn(
          "truncate text-sm flex-1",
          isActive ? "text-[var(--text-active)]" : "text-[var(--text-primary)]"
        )}>
          {node.name}
        </span>

        {isHovered && node.type === 'folder' && (
          <div className="flex items-center gap-0.5 ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
            <button 
              className="p-0.5 hover:bg-[var(--hover-bg)] rounded"
              onClick={(e) => { e.stopPropagation(); onNewFile(node.path); }}
              title="New File"
            >
              <Plus size={14} className="text-[var(--text-secondary)]" />
            </button>
            <button 
              className="p-0.5 hover:bg-[var(--hover-bg)] rounded"
              onClick={(e) => { e.stopPropagation(); onNewFolder(node.path); }}
              title="New Folder"
            >
              <FolderPlus size={14} className="text-[var(--text-secondary)]" />
            </button>
          </div>
        )}
      </div>

      {/* Context Menu */}
      {showContextMenu && (
        <div
          className="fixed bg-[var(--sidebar-bg)] border border-[var(--border-color)] rounded shadow-lg py-1 z-50 min-w-[160px]"
          style={{ left: contextMenuPos.x, top: contextMenuPos.y }}
          onClick={(e) => e.stopPropagation()}
        >
          {node.type === 'folder' && (
            <>
              <button
                className="w-full px-3 py-1.5 text-left text-sm text-[var(--text-primary)] hover:bg-[var(--hover-bg)] flex items-center gap-2"
                onClick={() => { onNewFile(node.path); handleCloseContextMenu(); }}
              >
                <Plus size={14} /> New File
              </button>
              <button
                className="w-full px-3 py-1.5 text-left text-sm text-[var(--text-primary)] hover:bg-[var(--hover-bg)] flex items-center gap-2"
                onClick={() => { onNewFolder(node.path); handleCloseContextMenu(); }}
              >
                <FolderPlus size={14} /> New Folder
              </button>
              <div className="border-t border-[var(--border-color)] my-1" />
            </>
          )}
          <button
            className="w-full px-3 py-1.5 text-left text-sm text-[var(--text-primary)] hover:bg-[var(--hover-bg)] flex items-center gap-2"
            onClick={() => { onRename(node); handleCloseContextMenu(); }}
          >
            <Pencil size={14} /> Rename
          </button>
          <button
            className="w-full px-3 py-1.5 text-left text-sm text-red-400 hover:bg-[var(--hover-bg)] flex items-center gap-2"
            onClick={() => { onDelete(node); handleCloseContextMenu(); }}
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      )}

      {node.type === 'folder' && node.isExpanded && node.children && (
        <div className="animate-fadeIn">
          {node.children
            .sort((a, b) => {
              if (a.type !== b.type) return a.type === 'folder' ? -1 : 1;
              return a.name.localeCompare(b.name);
            })
            .map((child) => (
              <FileTreeItem 
                key={child.id} 
                node={child} 
                depth={depth + 1}
                onNewFile={onNewFile}
                onNewFolder={onNewFolder}
                onRename={onRename}
                onDelete={onDelete}
              />
            ))}
        </div>
      )}
    </>
  );
}

export function FileExplorer() {
  const { files, createFile, createFolder, renameNode, deleteNode, collapseAllFolders } = useEditor();
  const [newFileDialog, setNewFileDialog] = useState<{ open: boolean; parentPath: string }>({ open: false, parentPath: '' });
  const [newFolderDialog, setNewFolderDialog] = useState<{ open: boolean; parentPath: string }>({ open: false, parentPath: '' });
  const [renameDialog, setRenameDialog] = useState<{ open: boolean; node: FileNode | null }>({ open: false, node: null });

  const handleNewFile = (parentPath: string) => {
    setNewFileDialog({ open: true, parentPath });
  };

  const handleNewFolder = (parentPath: string) => {
    setNewFolderDialog({ open: true, parentPath });
  };

  const handleRename = (node: FileNode) => {
    setRenameDialog({ open: true, node });
  };

  const handleDelete = (node: FileNode) => {
    if (confirm(`Are you sure you want to delete "${node.name}"?`)) {
      deleteNode(node.id);
    }
  };

  const handleCreateFile = (name: string) => {
    createFile(newFileDialog.parentPath, name);
  };

  const handleCreateFolder = (name: string) => {
    createFolder(newFolderDialog.parentPath, name);
  };

  const handleRenameSubmit = (newName: string) => {
    if (renameDialog.node) {
      renameNode(renameDialog.node.id, newName);
    }
  };

  // Create file/folder at root level
  const handleNewFileAtRoot = () => {
    setNewFileDialog({ open: true, parentPath: '' });
  };

  const handleNewFolderAtRoot = () => {
    setNewFolderDialog({ open: true, parentPath: '' });
  };

  return (
    <div className="h-full flex flex-col bg-[var(--sidebar-bg)]">
      {/* Header */}
      <div className="flex items-center justify-between px-4 h-9 text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
        <span>Explorer</span>
        <button className="p-1 hover:bg-[var(--hover-bg)] rounded">
          <MoreHorizontal size={16} />
        </button>
      </div>

      {/* Project Section */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex items-center justify-between px-2 h-[22px] hover:bg-[var(--hover-bg)] cursor-pointer group">
          <div className="flex items-center gap-1">
            <ChevronDown size={16} className="text-[var(--text-secondary)]" />
            <span className="text-[11px] font-semibold uppercase text-[var(--text-primary)]">
              Project
            </span>
          </div>
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button 
              className="p-0.5 hover:bg-[var(--active-bg)] rounded" 
              title="New File"
              onClick={handleNewFileAtRoot}
            >
              <Plus size={14} className="text-[var(--text-secondary)]" />
            </button>
            <button 
              className="p-0.5 hover:bg-[var(--active-bg)] rounded" 
              title="New Folder"
              onClick={handleNewFolderAtRoot}
            >
              <FolderPlus size={14} className="text-[var(--text-secondary)]" />
            </button>
            <button className="p-0.5 hover:bg-[var(--active-bg)] rounded" title="Refresh">
              <RefreshCw size={14} className="text-[var(--text-secondary)]" />
            </button>
            <button 
              className="p-0.5 hover:bg-[var(--active-bg)] rounded" 
              title="Collapse All"
              onClick={collapseAllFolders}
            >
              <ChevronsDownUp size={14} className="text-[var(--text-secondary)]" />
            </button>
          </div>
        </div>

        {/* File Tree */}
        <div className="mt-1">
          {files.map((file) => (
            <FileTreeItem 
              key={file.id} 
              node={file} 
              depth={0}
              onNewFile={handleNewFile}
              onNewFolder={handleNewFolder}
              onRename={handleRename}
              onDelete={handleDelete}
            />
          ))}
        </div>
      </div>

      {/* Dialogs */}
      <InputDialog
        isOpen={newFileDialog.open}
        onClose={() => setNewFileDialog({ open: false, parentPath: '' })}
        onSubmit={handleCreateFile}
        title="New File"
        placeholder="Enter file name (e.g., index.tsx)"
      />

      <InputDialog
        isOpen={newFolderDialog.open}
        onClose={() => setNewFolderDialog({ open: false, parentPath: '' })}
        onSubmit={handleCreateFolder}
        title="New Folder"
        placeholder="Enter folder name"
      />

      <InputDialog
        isOpen={renameDialog.open}
        onClose={() => setRenameDialog({ open: false, node: null })}
        onSubmit={handleRenameSubmit}
        title="Rename"
        placeholder="Enter new name"
        defaultValue={renameDialog.node?.name || ''}
        submitLabel="Rename"
      />
    </div>
  );
}
