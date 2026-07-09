"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Sparkles,
  CheckCircle,
  AlertTriangle,
  Clock,
  Briefcase,
  ChevronRight,
  TrendingUp,
  Brain,
} from "lucide-react";
import { briefApi } from "@/lib/api/endpoints";
import { cn, capitalize, formatDate } from "@/lib/utils";
import type { DailyBrief } from "@/types";

export default function DailyBriefPage() {
  const { data: brief, isLoading } = useQuery<DailyBrief>({
    queryKey: ["brief", "daily-brief-page"],
    queryFn: briefApi.daily,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-[250px] rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-32 rounded-xl" />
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
          AI Daily Briefing
        </h1>
        <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">
          Your consolidated daily workload, AI summaries, and priority flags
        </p>
      </div>

      {brief && (
        <div className="space-y-6">
          {/* Main AI Diagnostic Summary Card */}
          <div className="relative p-6 rounded-xl bg-gradient-to-br from-[var(--color-bg-secondary)] to-[var(--color-bg-tertiary)] border border-[var(--color-border-subtle)] overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-[var(--color-accent-purple)] opacity-[0.03] blur-[100px] rounded-full pointer-events-none" />
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-[var(--color-accent-purple)]" />
              <span className="text-[var(--font-size-sm)] font-bold text-[var(--color-text-primary)]">
                AI Executive Summary
              </span>
            </div>
            <p className="text-[var(--font-size-md)] text-[var(--color-text-secondary)] leading-relaxed max-w-3xl">
              {brief.summary}
            </p>
          </div>

          {/* Quick Metrics Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)]">
              <span className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider block mb-1">
                Completed Yesterday
              </span>
              <span className="text-[var(--font-size-2xl)] font-bold text-[var(--color-accent-emerald)]">
                {brief.completed_yesterday} tasks
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)]">
              <span className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider block mb-1">
                Open Portfolio Tasks
              </span>
              <span className="text-[var(--font-size-2xl)] font-bold text-[var(--color-accent-blue)]">
                {brief.total_open} tasks
              </span>
            </div>

            <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)]">
              <span className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-wider block mb-1">
                Active Risk Rating
              </span>
              <span
                className={cn(
                  "text-[var(--font-size-2xl)] font-bold",
                  brief.overall_risk_level === "critical"
                    ? "text-[var(--color-accent-red)]"
                    : "text-[var(--color-accent-amber)]"
                )}
              >
                {brief.overall_risk_level?.toUpperCase() || "LOW"} RISK
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Priority Schedule list */}
            <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-4">
              <h3 className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)] flex items-center gap-2">
                <Brain className="w-5 h-5 text-[var(--color-accent-blue)]" />
                AI Priority Targets
              </h3>
              <div className="space-y-2">
                {brief.top_priorities.map((task) => (
                  <div
                    key={task.id}
                    className="p-3 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] flex items-center justify-between"
                  >
                    <div>
                      <p className="text-[var(--font-size-xs)] font-bold text-[var(--color-text-primary)]">
                        {task.title}
                      </p>
                      <span
                        className="text-[8px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded mt-1 inline-block"
                        style={{
                          color: `var(--color-source-${task.source})`,
                          backgroundColor: `var(--color-source-${task.source})15`,
                        }}
                      >
                        {task.source}
                      </span>
                    </div>
                    <span
                      className={cn(
                        "text-[9px] font-bold uppercase px-2 py-0.5 rounded",
                        task.priority_label === "critical" && "bg-[var(--color-accent-red-muted)] text-[var(--color-accent-red)]",
                        task.priority_label === "high" && "bg-[var(--color-accent-amber-muted)] text-[var(--color-accent-amber)]",
                        task.priority_label === "medium" && "bg-[var(--color-accent-blue-muted)] text(--color-accent-blue)",
                        task.priority_label === "low" && "bg-[var(--color-bg-hover)] text-[var(--color-text-muted)]"
                      )}
                    >
                      {task.priority_label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Risk Warnings List */}
            <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-4">
              <h3 className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)] flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-[var(--color-accent-red)]" />
                Urgent Alarms ({brief.risk_alerts.length})
              </h3>
              <div className="space-y-2">
                {brief.risk_alerts.map((alert, idx) => (
                  <div
                    key={idx}
                    className={cn(
                      "p-3.5 rounded-lg text-[var(--font-size-xs)] border",
                      alert.severity === "critical"
                        ? "bg-[rgba(239,68,68,0.1)] text-[var(--color-accent-red)] border-[rgba(239,68,68,0.15)]"
                        : "bg-[rgba(245,158,11,0.1)] text-[var(--color-accent-amber)] border-[rgba(245,158,11,0.15)]"
                    )}
                  >
                    <div className="flex items-start gap-2">
                      <Clock className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span>{alert.message}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
