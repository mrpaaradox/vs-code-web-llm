"use client";

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { FileNode, Tab, ActivityItem, PanelType, Extension } from '@/types';
import { getLanguageFromFilename } from '@/lib/utils';
import { initialFileTree } from '@/lib/sample-files';
import { marketplaceExtensions } from '@/lib/marketplace-data';

interface SearchResult {
  file: FileNode;
  line: number;
  content: string;
  matchStart: number;
  matchEnd: number;
}

interface EditorState {
  files: FileNode[];
  tabs: Tab[];
  activeTabId: string | null;
  activeActivity: ActivityItem;
  sidebarWidth: number;
  isPanelOpen: boolean;
  panelHeight: number;
  activePanel: PanelType;
  searchQuery: string;
  searchResults: SearchResult[];
  isSearching: boolean;
  // Marketplace state
  availableExtensions: Extension[];
  installedExtensionIds: string[];
  selectedExtension: Extension | null;
  extensionSearchQuery: string;
}

interface EditorContextType extends EditorState {
  openFile: (file: FileNode) => void;
  closeTab: (tabId: string) => void;
  setActiveTab: (tabId: string) => void;
  updateTabContent: (tabId: string, content: string) => void;
  saveTab: (tabId: string) => void;
  setActiveActivity: (activity: ActivityItem) => void;
  setSidebarWidth: (width: number) => void;
  togglePanel: () => void;
  setPanelHeight: (height: number) => void;
  setActivePanel: (panel: PanelType) => void;
  toggleFolder: (folderId: string) => void;
  createFile: (parentPath: string, name: string) => void;
  createFolder: (parentPath: string, name: string) => void;
  renameNode: (nodeId: string, newName: string) => void;
  deleteNode: (nodeId: string) => void;
  collapseAllFolders: () => void;
  search: (query: string) => void;
  clearSearch: () => void;
  goToSearchResult: (result: SearchResult) => void;
  // Marketplace functions
  installExtension: (extensionId: string) => void;
  uninstallExtension: (extensionId: string) => void;
  selectExtension: (extension: Extension | null) => void;
  searchExtensions: (query: string) => void;
  isExtensionInstalled: (extensionId: string) => boolean;
}

const EditorContext = createContext<EditorContextType | undefined>(undefined);

export function EditorProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<EditorState>({
    files: initialFileTree,
    tabs: [],
    activeTabId: null,
    activeActivity: 'explorer',
    sidebarWidth: 260,
    isPanelOpen: true,
    panelHeight: 200,
    activePanel: 'terminal',
    searchQuery: '',
    searchResults: [],
    isSearching: false,
    // Marketplace initial state
    availableExtensions: marketplaceExtensions,
    installedExtensionIds: ['prettier', 'eslint', 'tailwind-intellisense'],
    selectedExtension: null,
    extensionSearchQuery: '',
  });

  const openFile = useCallback((file: FileNode) => {
    if (file.type !== 'file') return;

    setState((prev) => {
      const existingTab = prev.tabs.find((t) => t.path === file.path);
      if (existingTab) {
        return { ...prev, activeTabId: existingTab.id };
      }

      const newTab: Tab = {
        id: `tab-${Date.now()}`,
        name: file.name,
        path: file.path,
        content: file.content || '',
        language: file.language || getLanguageFromFilename(file.name),
        isDirty: false,
      };

      return {
        ...prev,
        tabs: [...prev.tabs, newTab],
        activeTabId: newTab.id,
      };
    });
  }, []);

  const closeTab = useCallback((tabId: string) => {
    setState((prev) => {
      const tabIndex = prev.tabs.findIndex((t) => t.id === tabId);
      const newTabs = prev.tabs.filter((t) => t.id !== tabId);
      
      let newActiveTabId = prev.activeTabId;
      if (prev.activeTabId === tabId) {
        if (newTabs.length > 0) {
          newActiveTabId = newTabs[Math.min(tabIndex, newTabs.length - 1)].id;
        } else {
          newActiveTabId = null;
        }
      }

      return { ...prev, tabs: newTabs, activeTabId: newActiveTabId };
    });
  }, []);

  const setActiveTab = useCallback((tabId: string) => {
    setState((prev) => ({ ...prev, activeTabId: tabId }));
  }, []);

  const updateTabContent = useCallback((tabId: string, content: string) => {
    setState((prev) => ({
      ...prev,
      tabs: prev.tabs.map((t) =>
        t.id === tabId ? { ...t, content, isDirty: true } : t
      ),
    }));
  }, []);

  const saveTab = useCallback((tabId: string) => {
    setState((prev) => {
      const tab = prev.tabs.find((t) => t.id === tabId);
      if (!tab) return prev;

      const updateFileContent = (nodes: FileNode[]): FileNode[] => {
        return nodes.map((node) => {
          if (node.path === tab.path) {
            return { ...node, content: tab.content };
          }
          if (node.children) {
            return { ...node, children: updateFileContent(node.children) };
          }
          return node;
        });
      };

      return {
        ...prev,
        files: updateFileContent(prev.files),
        tabs: prev.tabs.map((t) =>
          t.id === tabId ? { ...t, isDirty: false } : t
        ),
      };
    });
  }, []);

  const setActiveActivity = useCallback((activity: ActivityItem) => {
    setState((prev) => ({ ...prev, activeActivity: activity }));
  }, []);

  const setSidebarWidth = useCallback((width: number) => {
    setState((prev) => ({ ...prev, sidebarWidth: Math.max(200, Math.min(500, width)) }));
  }, []);

  const togglePanel = useCallback(() => {
    setState((prev) => ({ ...prev, isPanelOpen: !prev.isPanelOpen }));
  }, []);

  const setPanelHeight = useCallback((height: number) => {
    setState((prev) => ({ ...prev, panelHeight: Math.max(100, Math.min(500, height)) }));
  }, []);

  const setActivePanel = useCallback((panel: PanelType) => {
    setState((prev) => ({ ...prev, activePanel: panel }));
  }, []);

  const toggleFolder = useCallback((folderId: string) => {
    setState((prev) => {
      const toggleInTree = (nodes: FileNode[]): FileNode[] => {
        return nodes.map((node) => {
          if (node.id === folderId) {
            return { ...node, isExpanded: !node.isExpanded };
          }
          if (node.children) {
            return { ...node, children: toggleInTree(node.children) };
          }
          return node;
        });
      };

      return { ...prev, files: toggleInTree(prev.files) };
    });
  }, []);

  const createFile = useCallback((parentPath: string, name: string) => {
    setState((prev) => {
      const newFile: FileNode = {
        id: `file-${Date.now()}`,
        name,
        type: 'file',
        path: parentPath ? `${parentPath}/${name}` : `/${name}`,
        content: '',
        language: getLanguageFromFilename(name),
      };

      if (!parentPath) {
        return { ...prev, files: [...prev.files, newFile] };
      }

      const addToTree = (nodes: FileNode[]): FileNode[] => {
        return nodes.map((node) => {
          if (node.path === parentPath && node.type === 'folder') {
            return {
              ...node,
              children: [...(node.children || []), newFile],
              isExpanded: true,
            };
          }
          if (node.children) {
            return { ...node, children: addToTree(node.children) };
          }
          return node;
        });
      };

      return { ...prev, files: addToTree(prev.files) };
    });
  }, []);

  const createFolder = useCallback((parentPath: string, name: string) => {
    setState((prev) => {
      const newFolder: FileNode = {
        id: `folder-${Date.now()}`,
        name,
        type: 'folder',
        path: parentPath ? `${parentPath}/${name}` : `/${name}`,
        children: [],
        isExpanded: false,
      };

      if (!parentPath) {
        return { ...prev, files: [...prev.files, newFolder] };
      }

      const addToTree = (nodes: FileNode[]): FileNode[] => {
        return nodes.map((node) => {
          if (node.path === parentPath && node.type === 'folder') {
            return {
              ...node,
              children: [...(node.children || []), newFolder],
              isExpanded: true,
            };
          }
          if (node.children) {
            return { ...node, children: addToTree(node.children) };
          }
          return node;
        });
      };

      return { ...prev, files: addToTree(prev.files) };
    });
  }, []);

  const renameNode = useCallback((nodeId: string, newName: string) => {
    setState((prev) => {
      const renameInTree = (nodes: FileNode[]): FileNode[] => {
        return nodes.map((node) => {
          if (node.id === nodeId) {
            const pathParts = node.path.split('/');
            pathParts[pathParts.length - 1] = newName;
            const newPath = pathParts.join('/');
            
            return { 
              ...node, 
              name: newName, 
              path: newPath,
              language: node.type === 'file' ? getLanguageFromFilename(newName) : undefined,
            };
          }
          if (node.children) {
            return { ...node, children: renameInTree(node.children) };
          }
          return node;
        });
      };

      const oldNode = findNodeById(prev.files, nodeId);
      const newTabs = prev.tabs.map((tab) => {
        if (oldNode && tab.path === oldNode.path) {
          const pathParts = tab.path.split('/');
          pathParts[pathParts.length - 1] = newName;
          return { 
            ...tab, 
            name: newName, 
            path: pathParts.join('/'),
            language: getLanguageFromFilename(newName),
          };
        }
        return tab;
      });

      return { ...prev, files: renameInTree(prev.files), tabs: newTabs };
    });
  }, []);

  const deleteNode = useCallback((nodeId: string) => {
    setState((prev) => {
      const nodeToDelete = findNodeById(prev.files, nodeId);
      
      const deleteFromTree = (nodes: FileNode[]): FileNode[] => {
        return nodes
          .filter((node) => node.id !== nodeId)
          .map((node) => {
            if (node.children) {
              return { ...node, children: deleteFromTree(node.children) };
            }
            return node;
          });
      };

      const pathsToClose = nodeToDelete ? collectPaths(nodeToDelete) : [];
      const newTabs = prev.tabs.filter((tab) => !pathsToClose.includes(tab.path));
      
      let newActiveTabId = prev.activeTabId;
      if (prev.activeTabId && !newTabs.find((t) => t.id === prev.activeTabId)) {
        newActiveTabId = newTabs.length > 0 ? newTabs[0].id : null;
      }

      return { 
        ...prev, 
        files: deleteFromTree(prev.files), 
        tabs: newTabs,
        activeTabId: newActiveTabId,
      };
    });
  }, []);

  const collapseAllFolders = useCallback(() => {
    setState((prev) => {
      const collapseInTree = (nodes: FileNode[]): FileNode[] => {
        return nodes.map((node) => {
          if (node.type === 'folder') {
            return { 
              ...node, 
              isExpanded: false,
              children: node.children ? collapseInTree(node.children) : undefined,
            };
          }
          return node;
        });
      };

      return { ...prev, files: collapseInTree(prev.files) };
    });
  }, []);

  const search = useCallback((query: string) => {
    setState((prev) => {
      if (!query.trim()) {
        return { ...prev, searchQuery: '', searchResults: [], isSearching: false };
      }

      const results: SearchResult[] = [];
      const searchLower = query.toLowerCase();

      const searchInFiles = (nodes: FileNode[]) => {
        for (const node of nodes) {
          if (node.type === 'file' && node.content) {
            const lines = node.content.split('\n');
            lines.forEach((lineContent, lineIndex) => {
              const lineLower = lineContent.toLowerCase();
              let matchIndex = lineLower.indexOf(searchLower);
              
              while (matchIndex !== -1) {
                results.push({
                  file: node,
                  line: lineIndex + 1,
                  content: lineContent,
                  matchStart: matchIndex,
                  matchEnd: matchIndex + query.length,
                });
                matchIndex = lineLower.indexOf(searchLower, matchIndex + 1);
              }
            });
          }
          if (node.children) {
            searchInFiles(node.children);
          }
        }
      };

      searchInFiles(prev.files);

      return { 
        ...prev, 
        searchQuery: query, 
        searchResults: results, 
        isSearching: true 
      };
    });
  }, []);

  const clearSearch = useCallback(() => {
    setState((prev) => ({ 
      ...prev, 
      searchQuery: '', 
      searchResults: [], 
      isSearching: false 
    }));
  }, []);

  const goToSearchResult = useCallback((result: SearchResult) => {
    openFile(result.file);
  }, [openFile]);

  // Marketplace functions
  const installExtension = useCallback((extensionId: string) => {
    setState((prev) => ({
      ...prev,
      installedExtensionIds: prev.installedExtensionIds.includes(extensionId)
        ? prev.installedExtensionIds
        : [...prev.installedExtensionIds, extensionId],
    }));
  }, []);

  const uninstallExtension = useCallback((extensionId: string) => {
    setState((prev) => ({
      ...prev,
      installedExtensionIds: prev.installedExtensionIds.filter(id => id !== extensionId),
    }));
  }, []);

  const selectExtension = useCallback((extension: Extension | null) => {
    setState((prev) => ({ ...prev, selectedExtension: extension }));
  }, []);

  const searchExtensions = useCallback((query: string) => {
    setState((prev) => ({ ...prev, extensionSearchQuery: query }));
  }, []);

  const isExtensionInstalled = useCallback((extensionId: string) => {
    return state.installedExtensionIds.includes(extensionId);
  }, [state.installedExtensionIds]);

  return (
    <EditorContext.Provider
      value={{
        ...state,
        openFile,
        closeTab,
        setActiveTab,
        updateTabContent,
        saveTab,
        setActiveActivity,
        setSidebarWidth,
        togglePanel,
        setPanelHeight,
        setActivePanel,
        toggleFolder,
        createFile,
        createFolder,
        renameNode,
        deleteNode,
        collapseAllFolders,
        search,
        clearSearch,
        goToSearchResult,
        installExtension,
        uninstallExtension,
        selectExtension,
        searchExtensions,
        isExtensionInstalled,
      }}
    >
      {children}
    </EditorContext.Provider>
  );
}

function findNodeById(nodes: FileNode[], id: string): FileNode | null {
  for (const node of nodes) {
    if (node.id === id) return node;
    if (node.children) {
      const found = findNodeById(node.children, id);
      if (found) return found;
    }
  }
  return null;
}

function collectPaths(node: FileNode): string[] {
  const paths = [node.path];
  if (node.children) {
    for (const child of node.children) {
      paths.push(...collectPaths(child));
    }
  }
  return paths;
}

export function useEditor() {
  const context = useContext(EditorContext);
  if (!context) {
    throw new Error('useEditor must be used within an EditorProvider');
  }
  return context;
}
