"use client";

import React from 'react';
import { 
  Files, 
  Search, 
  GitBranch, 
  Bug, 
  Blocks,
  Settings,
  User,
  ShoppingBag
} from 'lucide-react';
import { useEditor } from '@/context/EditorContext';
import { ActivityItem } from '@/types';
import { cn } from '@/lib/utils';

interface ActivityButtonProps {
  activity: ActivityItem;
  icon: React.ReactNode;
  tooltip: string;
}

function ActivityButton({ activity, icon, tooltip }: ActivityButtonProps) {
  const { activeActivity, setActiveActivity } = useEditor();
  const isActive = activeActivity === activity;

  return (
    <button
      className={cn(
        "relative w-12 h-12 flex items-center justify-center transition-colors group",
        isActive 
          ? "text-[var(--icon-active)]" 
          : "text-[var(--icon-inactive)] hover:text-[var(--icon-active)]"
      )}
      onClick={() => setActiveActivity(activity)}
      title={tooltip}
    >
      {isActive && (
        <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-[var(--icon-active)]" />
      )}
      {icon}
      <div className="absolute left-14 px-2 py-1 bg-[var(--hover-bg)] text-[var(--text-primary)] text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 transition-opacity">
        {tooltip}
      </div>
    </button>
  );
}

export function ActivityBar() {
  return (
    <div className="w-12 bg-[var(--activity-bar-bg)] flex flex-col justify-between border-r border-[var(--border-color)]">
      <div className="flex flex-col">
        <ActivityButton 
          activity="explorer" 
          icon={<Files size={24} />} 
          tooltip="Explorer (Ctrl+Shift+E)" 
        />
        <ActivityButton 
          activity="search" 
          icon={<Search size={24} />} 
          tooltip="Search (Ctrl+Shift+F)" 
        />
        <ActivityButton 
          activity="git" 
          icon={<GitBranch size={24} />} 
          tooltip="Source Control (Ctrl+Shift+G)" 
        />
        <ActivityButton 
          activity="debug" 
          icon={<Bug size={24} />} 
          tooltip="Run and Debug (Ctrl+Shift+D)" 
        />
        <ActivityButton 
          activity="extensions" 
          icon={<Blocks size={24} />} 
          tooltip="Extensions (Ctrl+Shift+X)" 
        />
        <ActivityButton 
          activity="marketplace" 
          icon={<ShoppingBag size={24} />} 
          tooltip="Marketplace" 
        />
      </div>
      
      <div className="flex flex-col pb-2">
        <button 
          className="w-12 h-12 flex items-center justify-center text-[var(--icon-inactive)] hover:text-[var(--icon-active)] transition-colors"
          title="Account"
        >
          <User size={24} />
        </button>
        <button 
          className="w-12 h-12 flex items-center justify-center text-[var(--icon-inactive)] hover:text-[var(--icon-active)] transition-colors"
          title="Settings"
        >
          <Settings size={24} />
        </button>
      </div>
    </div>
  );
}

