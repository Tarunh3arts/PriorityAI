"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  Github,
  Mail,
  Slack,
  MessageSquare,
  Calendar,
  CheckCircle2,
  RefreshCw,
  Power,
  AlertTriangle,
  Loader2,
  ExternalLink,
  Lock,
} from "lucide-react";
import { integrationsApi, syncApi } from "@/lib/api/endpoints";
import { cn, capitalize, formatDate, formatRelativeTime } from "@/lib/utils";
import type { ConnectedAccount } from "@/types";

interface IntegrationItem {
  id: string;
  name: string;
  icon: React.ElementType;
  description: string;
  color: string;
  isAvailable: boolean;
}

const SUPPORTED_INTEGRATIONS: IntegrationItem[] = [
  {
    id: "github",
    name: "GitHub",
    icon: Github,
    description: "Sync assigned issues, pull request tasks, and reviews.",
    color: "#8b5cf6",
    isAvailable: true,
  },
  {
    id: "gmail",
    name: "Gmail",
    icon: Mail,
    description: "Scan inbox and automatically extract actionable follow-ups.",
    color: "#ea4335",
    isAvailable: true,
  },
  {
    id: "slack",
    name: "Slack",
    icon: Slack,
    description: "Turn channel mentions and saved items into prioritized tasks.",
    color: "#4a154b",
    isAvailable: true,
  },
  {
    id: "jira",
    name: "Jira Cloud",
    icon: CheckCircle2,
    description: "Pull sprint tasks, backlog items, and ticket transitions.",
    color: "#0052cc",
    isAvailable: true,
  },
  {
    id: "calendar",
    name: "Google Calendar",
    icon: Calendar,
    description: "Sync schedule, meetings, agenda blocks, and event action items.",
    color: "#06b6d4",
    isAvailable: true,
  },
  {
    id: "outlook",
    name: "Outlook",
    icon: Mail,
    description: "Scan Microsoft 365 Outlook mail and parse task assignments.",
    color: "#0078d4",
    isAvailable: true,
  },
  {
    id: "teams",
    name: "Microsoft Teams",
    icon: MessageSquare,
    description: "Sync channel notifications, direct chat follow-ups, and highlights.",
    color: "#6264a7",
    isAvailable: true,
  },
  // Future integrations
  {
    id: "notion",
    name: "Notion",
    icon: Lock,
    description: "Sync database checkboxes, document items, and page actionables.",
    color: "#1f1f23",
    isAvailable: false,
  },
  {
    id: "confluence",
    name: "Confluence",
    icon: Lock,
    description: "Monitor doc updates, page mentions, and text task lists.",
    color: "#1f1f23",
    isAvailable: false,
  },
  {
    id: "zoom",
    name: "Zoom",
    icon: Lock,
    description: "Analyze meeting transcripts and auto-extract next steps.",
    color: "#1f1f23",
    isAvailable: false,
  },
];

export default function IntegrationsPage() {
  const queryClient = useQueryClient();
  const [syncingMap, setSyncingMap] = useState<Record<string, boolean>>({});

  const { data: statusList = [], isLoading } = useQuery<ConnectedAccount[]>({
    queryKey: ["integrations", "status"],
    queryFn: integrationsApi.getStatus,
  });

  const connectMutation = useMutation({
    mutationFn: (provider: string) => {
      // In a real system, redirect to OAuth starting url:
      // window.location.href = `http://localhost:4000/api/integrations/auth/${provider}`;
      // For demo fallback: connect simulated endpoint
      return integrationsApi.connect(provider);
    },
    onSuccess: (data) => {
      toast.success(`Successfully connected ${capitalize(data.provider)}!`);
      queryClient.invalidateQueries({ queryKey: ["integrations", "status"] });
    },
    onError: (err: any) => {
      toast.error(`Connection failed: ${err.message || "Unknown error"}`);
    },
  });

  const disconnectMutation = useMutation({
    mutationFn: (provider: string) => integrationsApi.disconnect(provider),
    onSuccess: (_, provider) => {
      toast.success(`Disconnected ${capitalize(provider)}.`);
      queryClient.invalidateQueries({ queryKey: ["integrations", "status"] });
    },
    onError: (err: any) => {
      toast.error(`Disconnection failed: ${err.message || "Unknown error"}`);
    },
  });

  const handleSyncProvider = async (provider: string) => {
    setSyncingMap((prev) => ({ ...prev, [provider]: true }));
    try {
      const result = await syncApi.runProvider(provider);
      toast.success(`Sync complete for ${capitalize(provider)}! Created: ${result.created || 0}`);
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
      queryClient.invalidateQueries({ queryKey: ["brief"] });
      queryClient.invalidateQueries({ queryKey: ["integrations", "status"] });
    } catch (err: any) {
      toast.error(`Sync failed for ${capitalize(provider)}: ${err.message || "Unknown error"}`);
    } finally {
      setSyncingMap((prev) => ({ ...prev, [provider]: false }));
    }
  };

  const getStatusOf = (id: string) => {
    const acc = statusList.find((a) => a.provider === id);
    return acc ? acc.status : "disconnected";
  };

  const getLastSyncOf = (id: string) => {
    const acc = statusList.find((a) => a.provider === id);
    return acc ? acc.last_synced_at : null;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="skeleton h-8 w-48 mb-2" />
          <div className="skeleton h-4 w-72" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="skeleton h-48 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-[var(--font-size-xl)] font-bold text-[var(--color-text-primary)]">
          App Integrations
        </h1>
        <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">
          Manage OAuth access and task synchronization across your enterprise tools
        </p>
      </div>

      {/* Integrations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SUPPORTED_INTEGRATIONS.map((integration) => {
          const status = getStatusOf(integration.id);
          const lastSynced = getLastSyncOf(integration.id);
          const isSyncing = syncingMap[integration.id] || false;
          const isConnected = status === "active";

          return (
            <div
              key={integration.id}
              className={cn(
                "p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] hover:border-[var(--color-border-hover)] flex flex-col justify-between transition-all duration-300 relative overflow-hidden",
                !integration.isAvailable && "opacity-60"
              )}
            >
              <div>
                {/* Header Icon + Connect Toggle */}
                <div className="flex items-start justify-between mb-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${integration.color}15` }}
                  >
                    <integration.icon className="w-5 h-5" style={{ color: integration.color }} />
                  </div>
                  <div>
                    {integration.isAvailable ? (
                      <span
                        className={cn(
                          "text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full",
                          isConnected
                            ? "bg-[rgba(16,185,129,0.1)] text-[var(--color-accent-emerald)]"
                            : "bg-[var(--color-bg-tertiary)] text-[var(--color-text-muted)]"
                        )}
                      >
                        {isConnected ? "Connected" : "Disconnected"}
                      </span>
                    ) : (
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--color-bg-hover)] text-[var(--color-text-muted)]">
                        Soon
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)] mb-1">
                  {integration.name}
                </h3>
                <p className="text-[var(--font-size-xs)] text-[var(--color-text-secondary)] leading-relaxed mb-4">
                  {integration.description}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-[var(--color-border-subtle)] mt-4">
                {integration.isAvailable ? (
                  <div className="flex items-center justify-between">
                    <div>
                      {isConnected && (
                        <p className="text-[10px] text-[var(--color-text-muted)]">
                          Synced: {formatRelativeTime(lastSynced)}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {isConnected ? (
                        <>
                          <button
                            onClick={() => handleSyncProvider(integration.id)}
                            disabled={isSyncing}
                            className="p-2 rounded-lg bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-bg-hover)] text-[var(--color-text-secondary)] border border-[var(--color-border-default)] transition-colors disabled:opacity-50"
                            title="Sync now"
                          >
                            {isSyncing ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <RefreshCw className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            onClick={() => disconnectMutation.mutate(integration.id)}
                            disabled={disconnectMutation.isPending}
                            className="px-3 py-1.5 rounded-lg border border-[var(--color-accent-red)]/20 bg-transparent hover:bg-[rgba(239,68,68,0.1)] text-[var(--color-accent-red)] text-[var(--font-size-xs)] font-medium transition-colors"
                          >
                            Disconnect
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => connectMutation.mutate(integration.id)}
                          disabled={connectMutation.isPending}
                          className="px-3 py-1.5 rounded-lg bg-[var(--color-accent-blue)] hover:bg-[var(--color-accent-blue-hover)] text-white text-[var(--font-size-xs)] font-medium transition-all"
                        >
                          Connect
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-[var(--color-text-muted)] text-[var(--font-size-xs)]">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Developer access pending</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
