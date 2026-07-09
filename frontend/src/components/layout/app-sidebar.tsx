"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  LogOut,
  Sparkles,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { navigation } from "@/constants/navigation";
import { useAuth } from "@/providers/auth-provider";

interface AppSidebarProps {
  isOpen: boolean;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onClose: () => void;
}

export function AppSidebar({ isOpen, isCollapsed, onToggleCollapse, onClose }: AppSidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <>
      {/* Mobile overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-screen flex flex-col",
          "bg-surface-secondary border-r border-border-subtle",
          "transition-all duration-300",
          // Desktop
          "lg:relative lg:translate-x-0",
          isCollapsed ? "lg:w-[72px]" : "lg:w-[260px]",
          // Mobile
          "w-[280px]",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between h-14 px-4 border-b border-border-subtle">
          <Link href="/dashboard" className="flex items-center gap-2.5 no-underline">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className="font-semibold text-md text-text-primary tracking-tight"
              >
                PriorityAI
              </motion.span>
            )}
          </Link>

          {/* Mobile close */}
          <button onClick={onClose} className="lg:hidden p-1 rounded-md hover:bg-surface-hover text-text-tertiary">
            <X className="w-5 h-5" />
          </button>

          {/* Desktop collapse */}
          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex p-1 rounded-md hover:bg-surface-hover text-text-tertiary transition-colors"
          >
            <ChevronLeft className={cn("w-4 h-4 transition-transform duration-300", isCollapsed && "rotate-180")} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
          {navigation.map((group) => (
            <div key={group.label}>
              {!isCollapsed && (
                <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-text-muted">
                  {group.label}
                </p>
              )}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className={cn(
                        "group flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium no-underline",
                        "transition-all duration-200",
                        isActive
                          ? "bg-accent-blue/10 text-accent-blue"
                          : "text-text-secondary hover:text-text-primary hover:bg-surface-hover",
                        isCollapsed && "justify-center px-2"
                      )}
                    >
                      <item.icon className={cn(
                        "w-[18px] h-[18px] flex-shrink-0 transition-colors",
                        isActive ? "text-accent-blue" : "text-text-tertiary group-hover:text-text-secondary"
                      )} />
                      {!isCollapsed && (
                        <span>{item.title}</span>
                      )}
                      {!isCollapsed && item.badge && (
                        <span className="ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-accent-blue/15 text-accent-blue">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User section */}
        <div className="border-t border-border-subtle p-3">
          <div className={cn(
            "flex items-center gap-3 px-2 py-2 rounded-lg",
            isCollapsed && "justify-center px-0"
          )}>
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent-purple to-accent-blue flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text-primary truncate">
                  {user?.name || "User"}
                </p>
                <p className="text-[11px] text-text-muted truncate">
                  {user?.email || ""}
                </p>
              </div>
            )}
            {!isCollapsed && (
              <button
                onClick={logout}
                className="p-1.5 rounded-md hover:bg-surface-hover text-text-muted hover:text-accent-red transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
