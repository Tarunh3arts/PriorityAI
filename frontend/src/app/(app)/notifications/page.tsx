"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  CheckCircle,
  AlertTriangle,
  Info,
  X,
  Loader2,
  Inbox,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { briefApi } from "@/lib/api/endpoints";
import { cn, formatRelativeTime } from "@/lib/utils";
import type { Alert } from "@/types";

export default function NotificationsPage() {
  const queryClient = useQueryClient();

  const { data: alerts = [], isLoading } = useQuery<Alert[]>({
    queryKey: ["brief", "alerts-list"],
    queryFn: briefApi.alerts,
  });

  const dismissMutation = useMutation({
    mutationFn: (id: string) => briefApi.dismissAlert(id),
    onSuccess: () => {
      toast.success("Alert dismissed.");
      queryClient.invalidateQueries({ queryKey: ["brief"] });
    },
    onError: () => {
      toast.error("Failed to dismiss alert.");
    },
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-[var(--font-size-xl)] font-bold text-[var(--color-text-primary)]">
            System Alerts & Inbox
          </h1>
          <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">
            Active warnings, pipeline sync flags, and critical risk logs
          </p>
        </div>
      </div>

      <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-4">
        <div className="flex justify-between items-center pb-2 border-b border-[var(--color-border-subtle)]">
          <h3 className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)] flex items-center gap-2">
            <Bell className="w-5 h-5 text-[var(--color-accent-blue)]" />
            Active Logs ({alerts.length})
          </h3>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton h-16 rounded-lg" />
            ))}
          </div>
        ) : alerts.length === 0 ? (
          <div className="py-20 text-center">
            <Inbox className="w-12 h-12 text-[var(--color-text-muted)] mx-auto mb-4 opacity-60" />
            <p className="text-[var(--font-size-sm)] font-medium text-[var(--color-text-secondary)]">
              Alerts inbox is empty
            </p>
            <p className="text-[var(--font-size-xs)] text-[var(--color-text-muted)] mt-1">
              Any security warning, platform timeout, or backlog alerts will show here.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={cn(
                  "p-4 rounded-lg border flex items-start justify-between gap-4 transition-all",
                  alert.severity === "critical" && "bg-[rgba(239,68,68,0.05)] border-[rgba(239,68,68,0.15)]",
                  alert.severity === "warning" && "bg-[rgba(245,158,11,0.05)] border-[rgba(245,158,11,0.15)]",
                  alert.severity === "info" && "bg-[rgba(59,130,246,0.05)] border-[rgba(59,130,246,0.15)]"
                )}
              >
                <div className="flex gap-3">
                  <div className="mt-0.5">
                    {alert.severity === "critical" && <AlertTriangle className="w-4.5 h-4.5 text-[var(--color-accent-red)]" />}
                    {alert.severity === "warning" && <AlertTriangle className="w-4.5 h-4.5 text-[var(--color-accent-amber)]" />}
                    {alert.severity === "info" && <Info className="w-4.5 h-4.5 text-[var(--color-accent-blue)]" />}
                  </div>
                  <div>
                    <p className="text-[var(--font-size-xs)] font-bold text-[var(--color-text-primary)]">
                      {alert.message}
                    </p>
                    <span className="text-[10px] text-[var(--color-text-muted)] font-mono mt-1 block">
                      Logged: {formatRelativeTime(alert.created_at)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => dismissMutation.mutate(alert.id)}
                  disabled={dismissMutation.isPending}
                  className="p-1 rounded hover:bg-[var(--color-bg-hover)] text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] transition-colors"
                  title="Dismiss alert"
                >
                  {dismissMutation.isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <X className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
