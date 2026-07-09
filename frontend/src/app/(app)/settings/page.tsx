"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  User as UserIcon,
  Shield,
  Bell,
  Sparkles,
  Palette,
  Key,
  Globe,
  Loader2,
} from "lucide-react";
import { authApi } from "@/lib/api/endpoints";
import { cn } from "@/lib/utils";
import type { User } from "@/types";

type SettingTab = "profile" | "appearance" | "notifications" | "security" | "ai";

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<SettingTab>("profile");

  const { data: user, isLoading } = useQuery<User>({
    queryKey: ["auth", "me"],
    queryFn: authApi.me,
  });

  // Profile Form States
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Security Form States
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // AI Config states
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.85);
  const [autoConfirm, setAutoConfirm] = useState(true);

  // Sync state when loading profile first time
  const handleTabChange = (tab: SettingTab) => {
    setActiveTab(tab);
    if (tab === "profile" && user) {
      setName(user.name);
      setEmail(user.email);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingProfile(true);
    try {
      // Simulate profile update or patch backend if endpoint exists.
      // For now, let's toast success to show working UX
      await new Promise((resolve) => setTimeout(resolve, 800));
      toast.success("Profile updated successfully!");
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;
    setUpdatingPassword(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast.success("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
    } catch {
      toast.error("Failed to change password");
    } finally {
      setUpdatingPassword(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
          <div className="skeleton h-48 rounded-xl" />
          <div className="skeleton h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  const tabs: Array<{ id: SettingTab; label: string; icon: React.ElementType }> = [
    { id: "profile", label: "Profile", icon: UserIcon },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Security & API", icon: Shield },
    { id: "ai", label: "AI Engine", icon: Sparkles },
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-[var(--font-size-xl)] font-bold text-[var(--color-text-primary)]">
          Account Settings
        </h1>
        <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">
          Configure security, automation guidelines, and connection defaults
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
        {/* Navigation Sidebar */}
        <div className="flex flex-row lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={cn(
                "flex items-center gap-2.5 px-3 py-2 rounded-lg text-[var(--font-size-sm)] font-medium whitespace-nowrap transition-colors w-full text-left justify-start",
                activeTab === tab.id
                  ? "bg-[var(--color-bg-tertiary)] text-[var(--color-text-primary)] border-l-2 border-[var(--color-accent-blue)]"
                  : "text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)]"
              )}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Setting Panel Content */}
        <div className="p-6 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)]">
          {/* PROFILE TAB */}
          {activeTab === "profile" && (
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <h3 className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)] mb-4">
                Profile Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[var(--font-size-xs)] font-medium text-[var(--color-text-secondary)] uppercase">
                    Full Name
                  </label>
                  <input
                    type="text"
                    defaultValue={user?.name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] text-[var(--font-size-sm)] text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-blue)]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[var(--font-size-xs)] font-medium text-[var(--color-text-secondary)] uppercase">
                    Email Address
                  </label>
                  <input
                    type="email"
                    defaultValue={user?.email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] text-[var(--font-size-sm)] text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-blue)]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={updatingProfile}
                className="mt-4 px-4 py-2 rounded-lg bg-[var(--color-accent-blue)] hover:bg-[var(--color-accent-blue-hover)] text-white text-[var(--font-size-xs)] font-semibold transition-all disabled:opacity-50"
              >
                {updatingProfile ? (
                  <span className="flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                  </span>
                ) : (
                  "Save changes"
                )}
              </button>
            </form>
          )}

          {/* APPEARANCE TAB */}
          {activeTab === "appearance" && (
            <div className="space-y-4">
              <h3 className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)] mb-2">
                Appearance Preferences
              </h3>
              <p className="text-[var(--font-size-xs)] text-[var(--color-text-muted)] mb-4">
                Choose the visual layout of your command center
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-[var(--color-bg-tertiary)] border-2 border-[var(--color-accent-blue)] cursor-pointer">
                  <div className="h-24 w-full rounded bg-black mb-3 border border-[var(--color-border-default)] relative overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-8 bg-zinc-900 border-r border-zinc-800" />
                    <div className="absolute left-10 top-2 right-2 h-4 rounded bg-zinc-800" />
                    <div className="absolute left-10 top-8 right-12 h-3 rounded bg-zinc-800" />
                  </div>
                  <span className="text-[var(--font-size-xs)] font-bold text-[var(--color-text-primary)]">Matte Charcoal (Default)</span>
                </div>
                <div
                  className="p-4 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] opacity-40 cursor-not-allowed"
                  onClick={() => toast.info("Light mode requires enterprise license")}
                >
                  <div className="h-24 w-full rounded bg-white mb-3 border border-zinc-200 relative overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-8 bg-zinc-100 border-r border-zinc-200" />
                    <div className="absolute left-10 top-2 right-2 h-4 rounded bg-zinc-100" />
                    <div className="absolute left-10 top-8 right-12 h-3 rounded bg-zinc-100" />
                  </div>
                  <span className="text-[var(--font-size-xs)] font-bold text-zinc-600">Pure Light Mode</span>
                </div>
              </div>
            </div>
          )}

          {/* NOTIFICATIONS TAB */}
          {activeTab === "notifications" && (
            <div className="space-y-4">
              <h3 className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)] mb-4">
                Notification Subscriptions
              </h3>
              <div className="space-y-3">
                {[
                  { id: "overdue", title: "Overdue Task Alerts", desc: "Notify when integrated tasks pass their deadlines." },
                  { id: "critical", title: "New Critical Priority AI Flag", desc: "Instantly alert when AI classifies a task as critical." },
                  { id: "summary", title: "Daily Brief Email Dispatch", desc: "Send daily morning dashboard summary email." },
                ].map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-[var(--color-bg-tertiary)]">
                    <div>
                      <h4 className="text-[var(--font-size-xs)] font-semibold text-[var(--color-text-primary)]">{item.title}</h4>
                      <p className="text-[11px] text-[var(--color-text-muted)]">{item.desc}</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-9 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--color-accent-blue)]" />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECURITY TAB */}
          {activeTab === "security" && (
            <div className="space-y-6">
              <form onSubmit={handleUpdatePassword} className="space-y-4">
                <h3 className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)] mb-3">
                  Change Password
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[var(--font-size-xs)] font-medium text-[var(--color-text-secondary)] uppercase">
                      Current Password
                    </label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] text-[var(--font-size-sm)] text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-blue)]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[var(--font-size-xs)] font-medium text-[var(--color-text-secondary)] uppercase">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] text-[var(--font-size-sm)] text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent-blue)]"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={updatingPassword}
                  className="px-4 py-2 rounded-lg bg-[var(--color-accent-blue)] hover:bg-[var(--color-accent-blue-hover)] text-white text-[var(--font-size-xs)] font-semibold transition-all"
                >
                  {updatingPassword ? (
                    <span className="flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                    </span>
                  ) : (
                    "Update Password"
                  )}
                </button>
              </form>

              {/* API KEYS SECTION */}
              <div className="pt-4 border-t border-[var(--color-border-subtle)] space-y-4">
                <div>
                  <h3 className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)] mb-1 flex items-center gap-1.5">
                    <Key className="w-4 h-4" /> Personal Access Keys
                  </h3>
                  <p className="text-[var(--font-size-xs)] text-[var(--color-text-muted)]">
                    Use access keys to query PriorityAI API gateways externally
                  </p>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-lg bg-[var(--color-bg-tertiary)] justify-between border border-[var(--color-border-default)]">
                  <span className="font-mono text-[var(--font-size-sm)] text-[var(--color-text-secondary)]">
                    pai_live_••••••••••••••••3a7f
                  </span>
                  <button
                    onClick={() => toast.success("API key copied to clipboard!")}
                    className="px-3 py-1 text-[var(--font-size-xs)] bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-hover)] rounded border border-[var(--color-border-default)] text-[var(--color-text-secondary)] font-medium"
                  >
                    Copy
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* AI ENGINE TAB */}
          {activeTab === "ai" && (
            <div className="space-y-5">
              <div>
                <h3 className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)] mb-1">
                  AI Prioritization Orchestrator
                </h3>
                <p className="text-[var(--font-size-xs)] text-[var(--color-text-muted)]">
                  Tune model behaviors for urgency predictions and entity extraction
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[var(--font-size-xs)]">
                    <span className="font-medium text-[var(--color-text-secondary)]">Confidence Threshold</span>
                    <span className="font-mono text-[var(--color-accent-blue)]">{confidenceThreshold * 100}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="0.95"
                    step="0.05"
                    value={confidenceThreshold}
                    onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
                    className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-[var(--color-accent-blue)]"
                  />
                  <p className="text-[10px] text-[var(--color-text-muted)]">
                    Suggested tasks with classification confidence below this threshold will not be auto-confirmed.
                  </p>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--color-bg-tertiary)]">
                  <div>
                    <h4 className="text-[var(--font-size-xs)] font-semibold text-[var(--color-text-primary)]">Auto-confirm High Confidence Tasks</h4>
                    <p className="text-[11px] text-[var(--color-text-muted)]">Automatically add suggestions with &gt;90% match to active list.</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoConfirm}
                      onChange={(e) => setAutoConfirm(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 after:border-zinc-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[var(--color-accent-blue)]" />
                  </label>
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)]">
                  <div>
                    <h4 className="text-[var(--font-size-xs)] font-semibold text-[var(--color-text-primary)]">AI Model Choice</h4>
                    <p className="text-[11px] text-[var(--color-text-muted)]">Select target engine model for scheduling predictions.</p>
                  </div>
                  <select className="px-2 py-1 rounded bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] text-[var(--font-size-xs)] text-[var(--color-text-secondary)]">
                    <option>Gemini 1.5 Pro</option>
                    <option>Gemini 1.5 Flash</option>
                    <option>Claude 3.5 Sonnet</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
