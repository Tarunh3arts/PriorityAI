"use client";

import { Bell, Menu, Search, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import { useState } from "react";
import { syncApi } from "@/lib/api/endpoints";

interface TopBarProps {
  onMenuClick: () => void;
}

export function TopBar({ onMenuClick }: TopBarProps) {
  const { user } = useAuth();
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await syncApi.run();
    } catch {
      // handled by global error handler
    } finally {
      setSyncing(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-border-subtle bg-surface-primary/80 backdrop-blur-xl">
      <div className="flex items-center justify-between h-full px-4 lg:px-6">
        {/* Left */}
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg hover:bg-surface-hover text-text-tertiary transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Search trigger */}
          <button
            className={cn(
              "hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg",
              "bg-surface-tertiary border border-border-subtle",
              "text-text-muted text-sm",
              "hover:border-border-hover hover:text-text-tertiary",
              "transition-all duration-200 w-64"
            )}
          >
            <Search className="w-4 h-4" />
            <span>Search tasks...</span>
            <kbd className="ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-card border border-border-default text-text-muted">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          {/* Sync button */}
          <button
            onClick={handleSync}
            disabled={syncing}
            className={cn(
              "p-2 rounded-lg text-text-tertiary",
              "hover:bg-surface-hover hover:text-text-secondary",
              "transition-all duration-200",
              syncing && "animate-spin"
            )}
            title="Sync all integrations"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Notifications */}
          <button
            className="relative p-2 rounded-lg text-text-tertiary hover:bg-surface-hover hover:text-text-secondary transition-all duration-200"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-accent-blue pulse-dot" />
          </button>

          {/* User */}
          <div className="flex items-center gap-2 pl-2 border-l border-border-subtle ml-1">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center text-[11px] font-bold text-white">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <span className="hidden md:block text-sm font-medium text-text-secondary">
              {user?.name?.split(" ")[0] || "User"}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
