"use client";

import React, { useState, useMemo } from 'react';
import { useEditor } from '@/context/EditorContext';
import { Extension } from '@/types';
import { extensionCategories } from '@/lib/marketplace-data';
import { 
  Search, 
  Star, 
  Download, 
  CheckCircle, 
  ArrowLeft, 
  TrendingUp,
  Sparkles,
  Shield,
  X,
  Loader2,
  Package
} from 'lucide-react';
import { cn } from '@/lib/utils';

function formatDownloads(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(0)}K`;
  }
  return num.toString();
}

function StarRating({ rating, count }: { rating: number; count: number }) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  
  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            size={12}
            className={cn(
              i < fullStars 
                ? "fill-amber-400 text-amber-400" 
                : i === fullStars && hasHalfStar 
                  ? "fill-amber-400/50 text-amber-400" 
                  : "text-[var(--text-secondary)]"
            )}
          />
        ))}
      </div>
      <span className="text-[10px] text-[var(--text-secondary)]">
        ({count.toLocaleString()})
      </span>
    </div>
  );
}

interface ExtensionCardProps {
  extension: Extension;
  isInstalled: boolean;
  onSelect: () => void;
  onInstall: () => void;
  onUninstall: () => void;
  isCompact?: boolean;
}

function ExtensionCard({ 
  extension, 
  isInstalled, 
  onSelect, 
  onInstall, 
  onUninstall,
  isCompact = false
}: ExtensionCardProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleAction = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLoading(true);
    setTimeout(() => {
      if (isInstalled) {
        onUninstall();
      } else {
        onInstall();
      }
      setIsLoading(false);
    }, 600);
  };

  if (isCompact) {
    return (
      <div
        onClick={onSelect}
        className="flex items-center gap-3 p-3 hover:bg-[var(--hover-bg)] cursor-pointer transition-colors rounded-lg border border-transparent hover:border-[var(--border-color)]"
      >
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center text-lg flex-shrink-0">
          {extension.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-[var(--text-primary)] truncate">
              {extension.displayName}
            </span>
            {extension.verified && (
              <Shield size={12} className="text-[var(--accent-primary)] flex-shrink-0" />
            )}
          </div>
          <div className="text-xs text-[var(--text-secondary)] truncate">
            {extension.publisherDisplayName}
          </div>
        </div>
        <button
          onClick={handleAction}
          disabled={isLoading}
          className={cn(
            "px-3 py-1 text-xs font-medium rounded transition-all flex items-center gap-1",
            isInstalled 
              ? "bg-[var(--hover-bg)] text-[var(--text-secondary)] hover:bg-red-500/20 hover:text-red-400"
              : "bg-[var(--accent-primary)] text-white hover:bg-[var(--accent-hover)]"
          )}
        >
          {isLoading ? (
            <Loader2 size={12} className="animate-spin" />
          ) : isInstalled ? (
            <>
              <CheckCircle size={12} />
              Installed
            </>
          ) : (
            'Install'
          )}
        </button>
      </div>
    );
  }

  return (
    <div
      onClick={onSelect}
      className="group relative p-4 rounded-xl border border-[var(--border-color)] bg-[var(--editor-bg)] hover:bg-[var(--hover-bg)] cursor-pointer transition-all hover:border-[var(--accent-primary)]/50 hover:shadow-lg hover:shadow-[var(--accent-primary)]/5"
    >
      {extension.trending && (
        <div className="absolute -top-2 -right-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
          <TrendingUp size={10} />
          TRENDING
        </div>
      )}
      {extension.featured && !extension.trending && (
        <div className="absolute -top-2 -right-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
          <Sparkles size={10} />
          FEATURED
        </div>
      )}
      
      <div className="flex items-start gap-3">
        <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[var(--accent-primary)]/20 to-[var(--accent-secondary)]/20 flex items-center justify-center text-2xl flex-shrink-0 group-hover:scale-105 transition-transform">
          {extension.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <h3 className="text-sm font-semibold text-[var(--text-primary)] truncate">
              {extension.displayName}
            </h3>
            {extension.verified && (
              <Shield size={14} className="text-[var(--accent-primary)] flex-shrink-0" />
            )}
          </div>
          <p className="text-xs text-[var(--text-secondary)] mb-2">
            {extension.publisherDisplayName}
          </p>
          <p className="text-xs text-[var(--text-secondary)] line-clamp-2 mb-3">
            {extension.description}
          </p>
          
          <div className="flex items-center gap-3 text-xs">
            <StarRating rating={extension.rating} count={extension.ratingCount} />
            <div className="flex items-center gap-1 text-[var(--text-secondary)]">
              <Download size={12} />
              {formatDownloads(extension.downloads)}
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-3 pt-3 border-t border-[var(--border-color)] flex items-center justify-between">
        <div className="flex gap-1 flex-wrap">
          {extension.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 text-[10px] bg-[var(--hover-bg)] text-[var(--text-secondary)] rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
        <button
          onClick={handleAction}
          disabled={isLoading}
          className={cn(
            "px-4 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-1.5",
            isInstalled 
              ? "bg-[var(--terminal-green)]/20 text-[var(--terminal-green)] hover:bg-red-500/20 hover:text-red-400"
              : "bg-[var(--accent-primary)] text-white hover:bg-[var(--accent-hover)] hover:scale-105"
          )}
        >
          {isLoading ? (
            <Loader2 size={14} className="animate-spin" />
          ) : isInstalled ? (
            <>
              <CheckCircle size={14} />
              Installed
            </>
          ) : (
            'Install'
          )}
        </button>
      </div>
    </div>
  );
}

interface ExtensionDetailProps {
  extension: Extension;
  isInstalled: boolean;
  onBack: () => void;
  onInstall: () => void;
  onUninstall: () => void;
}

function ExtensionDetail({ 
  extension, 
  isInstalled, 
  onBack, 
  onInstall, 
  onUninstall 
}: ExtensionDetailProps) {
  const [isLoading, setIsLoading] = useState(false);

  const handleAction = () => {
    setIsLoading(true);
    setTimeout(() => {
      if (isInstalled) {
        onUninstall();
      } else {
        onInstall();
      }
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="h-full flex flex-col bg-[var(--sidebar-bg)] animate-fadeIn">
      {/* Header */}
      <div className="p-4 border-b border-[var(--border-color)]">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors mb-4"
        >
          <ArrowLeft size={14} />
          Back to Marketplace
        </button>
        
        <div className="flex items-start gap-4">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)] flex items-center justify-center text-4xl flex-shrink-0 shadow-lg">
            {extension.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                {extension.displayName}
              </h2>
              {extension.verified && (
                <Shield size={16} className="text-[var(--accent-primary)]" />
              )}
            </div>
            <p className="text-sm text-[var(--text-secondary)] mb-2">
              {extension.publisherDisplayName}
            </p>
            <div className="flex items-center gap-4">
              <StarRating rating={extension.rating} count={extension.ratingCount} />
              <div className="flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                <Download size={12} />
                {formatDownloads(extension.downloads)} downloads
              </div>
            </div>
          </div>
        </div>
        
        <div className="mt-4 flex gap-3">
          <button
            onClick={handleAction}
            disabled={isLoading}
            className={cn(
              "flex-1 py-2.5 rounded-lg font-medium transition-all flex items-center justify-center gap-2",
              isInstalled 
                ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                : "bg-[var(--accent-primary)] text-white hover:bg-[var(--accent-hover)]"
            )}
          >
            {isLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : isInstalled ? (
              <>
                <X size={16} />
                Uninstall
              </>
            ) : (
              <>
                <Download size={16} />
                Install
              </>
            )}
          </button>
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="mb-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
            Description
          </h3>
          <p className="text-sm text-[var(--text-primary)] leading-relaxed">
            {extension.description}
          </p>
        </div>
        
        <div className="mb-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
            Details
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Version</span>
              <span className="text-[var(--text-primary)]">{extension.version}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Category</span>
              <span className="text-[var(--text-primary)]">{extension.category}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Publisher</span>
              <span className="text-[var(--text-primary)]">{extension.publisherDisplayName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-secondary)]">Identifier</span>
              <span className="text-[var(--text-primary)] font-mono text-xs">
                {extension.publisher}.{extension.name}
              </span>
            </div>
          </div>
        </div>
        
        <div className="mb-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-2">
            Tags
          </h3>
          <div className="flex gap-2 flex-wrap">
            {extension.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 text-xs bg-[var(--hover-bg)] text-[var(--text-secondary)] rounded-full hover:bg-[var(--accent-primary)]/20 hover:text-[var(--accent-primary)] cursor-pointer transition-colors"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
        
        <div className="mb-6">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-3">
            Ratings
          </h3>
          <div className="bg-[var(--editor-bg)] rounded-xl p-4 border border-[var(--border-color)]">
            <div className="flex items-center gap-4 mb-4">
              <div className="text-4xl font-bold text-[var(--text-primary)]">
                {extension.rating.toFixed(1)}
              </div>
              <div>
                <div className="flex mb-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className={i < Math.floor(extension.rating) ? "fill-amber-400 text-amber-400" : "text-[var(--text-secondary)]"}
                    />
                  ))}
                </div>
                <p className="text-xs text-[var(--text-secondary)]">
                  {extension.ratingCount.toLocaleString()} ratings
                </p>
              </div>
            </div>
            {/* Fake rating distribution */}
            <div className="space-y-1.5">
              {[5, 4, 3, 2, 1].map((stars) => {
                const percentage = stars === 5 ? 70 : stars === 4 ? 20 : stars === 3 ? 7 : stars === 2 ? 2 : 1;
                return (
                  <div key={stars} className="flex items-center gap-2 text-xs">
                    <span className="w-3 text-[var(--text-secondary)]">{stars}</span>
                    <Star size={10} className="fill-amber-400 text-amber-400" />
                    <div className="flex-1 h-1.5 bg-[var(--hover-bg)] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-amber-400 rounded-full transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="w-8 text-right text-[var(--text-secondary)]">{percentage}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Marketplace() {
  const { 
    availableExtensions, 
    installedExtensionIds,
    selectedExtension,
    extensionSearchQuery,
    installExtension,
    uninstallExtension,
    selectExtension,
    searchExtensions,
    isExtensionInstalled
  } = useEditor();

  const [activeCategory, setActiveCategory] = useState<string>('All');

  const filteredExtensions = useMemo(() => {
    let filtered = availableExtensions;
    
    // Filter by search query
    if (extensionSearchQuery) {
      const query = extensionSearchQuery.toLowerCase();
      filtered = filtered.filter((ext: Extension) => 
        ext.displayName.toLowerCase().includes(query) ||
        ext.description.toLowerCase().includes(query) ||
        ext.tags.some((tag: string) => tag.toLowerCase().includes(query)) ||
        ext.publisherDisplayName.toLowerCase().includes(query)
      );
    }
    
    // Filter by category
    if (activeCategory !== 'All') {
      if (activeCategory === 'Featured') {
        filtered = filtered.filter((ext: Extension) => ext.featured);
      } else if (activeCategory === 'Trending') {
        filtered = filtered.filter((ext: Extension) => ext.trending);
      } else {
        filtered = filtered.filter((ext: Extension) => ext.category === activeCategory);
      }
    }
    
    return filtered;
  }, [availableExtensions, extensionSearchQuery, activeCategory]);

  const installedExtensions = useMemo(() => 
    availableExtensions.filter((ext: Extension) => installedExtensionIds.includes(ext.id)),
    [availableExtensions, installedExtensionIds]
  );

  const featuredExtensions = useMemo(() => 
    availableExtensions.filter((ext: Extension) => ext.featured && !installedExtensionIds.includes(ext.id)).slice(0, 4),
    [availableExtensions, installedExtensionIds]
  );

  // Show extension detail view
  if (selectedExtension) {
    return (
      <ExtensionDetail
        extension={selectedExtension}
        isInstalled={isExtensionInstalled(selectedExtension.id)}
        onBack={() => selectExtension(null)}
        onInstall={() => installExtension(selectedExtension.id)}
        onUninstall={() => uninstallExtension(selectedExtension.id)}
      />
    );
  }

  return (
    <div className="h-full flex flex-col bg-[var(--sidebar-bg)]">
      {/* Header */}
      <div className="p-4 border-b border-[var(--border-color)]">
        <div className="flex items-center gap-2 mb-3">
          <Package size={18} className="text-[var(--accent-primary)]" />
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Extensions Marketplace
          </h2>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="text"
            placeholder="Search extensions..."
            value={extensionSearchQuery}
            onChange={(e) => searchExtensions(e.target.value)}
            className="w-full bg-[var(--editor-bg)] border border-[var(--border-color)] rounded-lg pl-9 pr-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-primary)] focus:ring-1 focus:ring-[var(--accent-primary)]/50 transition-all"
          />
          {extensionSearchQuery && (
            <button
              onClick={() => searchExtensions('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Categories */}
      <div className="px-4 py-2 border-b border-[var(--border-color)] overflow-x-auto">
        <div className="flex gap-1">
          {extensionCategories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-all",
                activeCategory === category
                  ? "bg-[var(--accent-primary)] text-white"
                  : "bg-[var(--hover-bg)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--active-bg)]"
              )}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Installed Section */}
        {!extensionSearchQuery && activeCategory === 'All' && installedExtensions.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle size={14} className="text-[var(--terminal-green)]" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Installed ({installedExtensions.length})
              </h3>
            </div>
            <div className="space-y-1 bg-[var(--editor-bg)] rounded-xl border border-[var(--border-color)] overflow-hidden">
              {installedExtensions.map((ext: Extension) => (
                <ExtensionCard
                  key={ext.id}
                  extension={ext}
                  isInstalled={true}
                  onSelect={() => selectExtension(ext)}
                  onInstall={() => installExtension(ext.id)}
                  onUninstall={() => uninstallExtension(ext.id)}
                  isCompact
                />
              ))}
            </div>
          </div>
        )}

        {/* Featured Section */}
        {!extensionSearchQuery && activeCategory === 'All' && featuredExtensions.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={14} className="text-purple-400" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Featured
              </h3>
            </div>
            <div className="grid gap-3">
              {featuredExtensions.map((ext: Extension) => (
                <ExtensionCard
                  key={ext.id}
                  extension={ext}
                  isInstalled={isExtensionInstalled(ext.id)}
                  onSelect={() => selectExtension(ext)}
                  onInstall={() => installExtension(ext.id)}
                  onUninstall={() => uninstallExtension(ext.id)}
                />
              ))}
            </div>
          </div>
        )}

        {/* All/Filtered Extensions */}
        <div>
          {(extensionSearchQuery || activeCategory !== 'All') && (
            <div className="flex items-center gap-2 mb-3">
              <Search size={14} className="text-[var(--text-secondary)]" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {filteredExtensions.length} {filteredExtensions.length === 1 ? 'result' : 'results'}
              </h3>
            </div>
          )}
          
          {!extensionSearchQuery && activeCategory === 'All' && (
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={14} className="text-orange-400" />
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Popular
              </h3>
            </div>
          )}
          
          <div className="grid gap-3">
            {(extensionSearchQuery || activeCategory !== 'All' ? filteredExtensions : filteredExtensions.filter((ext: Extension) => !ext.featured || installedExtensionIds.includes(ext.id))).map((ext: Extension) => (
              <ExtensionCard
                key={ext.id}
                extension={ext}
                isInstalled={isExtensionInstalled(ext.id)}
                onSelect={() => selectExtension(ext)}
                onInstall={() => installExtension(ext.id)}
                onUninstall={() => uninstallExtension(ext.id)}
              />
            ))}
          </div>

          {filteredExtensions.length === 0 && (
            <div className="text-center py-12">
              <Package size={48} className="mx-auto mb-3 text-[var(--text-secondary)] opacity-30" />
              <p className="text-sm text-[var(--text-secondary)]">
                No extensions found
              </p>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                Try a different search term or category
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

