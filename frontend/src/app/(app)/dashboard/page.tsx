"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  CheckSquare, TrendingUp, AlertTriangle, Zap,
  ArrowRight, RefreshCw, Loader2, CalendarDays,
  AlertCircle, ExternalLink, Clock, Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { briefApi, analyticsApi, tasksApi, syncApi } from "@/lib/api/endpoints";
import { formatDate, isOverdue, cn } from "@/lib/utils";
import type { DailyBrief, AnalyticsOverview, WorkItem } from "@/types";

// ── Animated counter ──
function AnimatedNumber({ value }: { value: number }) {
  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      {value}
    </motion.span>
  );
}

// ── Stat card ──
function StatCard({ icon: Icon, label, value, color, delay }: {
  icon: React.ElementType; label: string; value: number | string; color: string; delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
      className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] hover:border-[var(--color-border-hover)] transition-all duration-300"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}15` }}>
          <Icon className="w-5 h-5" style={{ color }} />
        </div>
        <div>
          <p className="text-[var(--font-size-xs)] text-[var(--color-text-muted)] font-medium uppercase tracking-wider">{label}</p>
          <p className="text-[var(--font-size-2xl)] font-bold text-[var(--color-text-primary)]">
            {typeof value === "number" ? <AnimatedNumber value={value} /> : value}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export default function DashboardPage() {
  const queryClient = useQueryClient();
  const [sandboxText, setSandboxText] = useState("");
  const [sandboxResult, setSandboxResult] = useState<{ title: string; due_date?: string | null; assignee?: string | null; urgency: string; confidence_score: number } | null>(null);

  // ── Queries ──
  const { data: brief, isLoading: briefLoading } = useQuery<DailyBrief>({
    queryKey: ["brief", "daily"],
    queryFn: briefApi.daily,
  });

  const { data: overview, isLoading: overviewLoading } = useQuery<AnalyticsOverview>({
    queryKey: ["analytics", "overview"],
    queryFn: analyticsApi.overview,
  });

  const { data: todayTasks = [], isLoading: todayLoading } = useQuery<WorkItem[]>({
    queryKey: ["tasks", "today"],
    queryFn: tasksApi.getToday,
  });

  const { data: overdueTasks = [] } = useQuery<WorkItem[]>({
    queryKey: ["tasks", "overdue"],
    queryFn: tasksApi.getOverdue,
  });

  // ── Mutations ──
  const syncMutation = useMutation({
    mutationFn: syncApi.run,
    onSuccess: (results) => {
      const totalCreated = results.reduce((sum, r) => sum + (r.created || 0), 0);
      toast.success(`Sync complete — ${totalCreated} new tasks imported`);
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
      queryClient.invalidateQueries({ queryKey: ["brief"] });
    },
    onError: () => toast.error("Sync failed"),
  });

  const extractMutation = useMutation({
    mutationFn: (text: string) => tasksApi.extractSandbox(text),
    onSuccess: (result) => {
      setSandboxResult(result);
      toast.success("Task details extracted!");
    },
    onError: () => toast.error("AI extraction failed"),
  });

  const createTaskMutation = useMutation({
    mutationFn: () =>
      tasksApi.create({
        title: sandboxResult!.title,
        description: `Extracted from text sandbox:\n"${sandboxText}"`,
        due_date: sandboxResult!.due_date || undefined,
        priority_label: (sandboxResult!.urgency as "low" | "medium" | "high" | "critical") || "medium",
      }),
    onSuccess: () => {
      toast.success("Task created!");
      setSandboxText("");
      setSandboxResult(null);
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
    onError: () => toast.error("Failed to create task"),
  });

  const isLoading = briefLoading || overviewLoading || todayLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-32 rounded-xl" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton h-24 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
          <div className="skeleton h-96 rounded-xl" />
          <div className="skeleton h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ── Daily Brief ── */}
      {brief && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative p-6 rounded-xl bg-gradient-to-br from-[var(--color-bg-secondary)] to-[var(--color-bg-tertiary)] border border-[var(--color-border-subtle)] overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--color-accent-blue)] opacity-[0.03] blur-[80px] rounded-full pointer-events-none" />
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 relative z-10">
            <div>
              <h2 className="text-[var(--font-size-xl)] font-bold text-[var(--color-text-primary)] mb-1.5 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-[var(--color-accent-blue)]" />
                {brief.greeting}
              </h2>
              <p className="text-[var(--font-size-sm)] text-[var(--color-text-secondary)] leading-relaxed max-w-2xl">
                {brief.summary}
              </p>
            </div>
            <button
              onClick={() => syncMutation.mutate()}
              disabled={syncMutation.isPending}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--color-bg-surface)] border border-[var(--color-border-default)] text-[var(--font-size-sm)] font-medium text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:border-[var(--color-border-hover)] transition-all duration-200 whitespace-nowrap"
            >
              {syncMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              {syncMutation.isPending ? "Syncing..." : "Sync All"}
            </button>
          </div>
        </motion.div>
      )}

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={CheckSquare} label="Total Tasks" value={overview?.total_tasks || 0} color="var(--color-accent-blue)" delay={0.05} />
        <StatCard icon={TrendingUp} label="In Progress" value={overview?.in_progress_tasks || 0} color="var(--color-accent-purple)" delay={0.1} />
        <StatCard icon={Zap} label="Completion" value={`${overview?.completion_rate || 0}%`} color="var(--color-accent-emerald)" delay={0.15} />
        <StatCard icon={AlertTriangle} label="Overdue" value={overview?.overdue_tasks || 0} color="var(--color-accent-red)" delay={0.2} />
      </div>

      {/* ── Main Content ── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Today's Priorities */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)]"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[var(--font-size-md)] font-semibold text-[var(--color-text-primary)]">
                Today&apos;s Priorities
              </h3>
              <Link href="/tasks" className="flex items-center gap-1 text-[var(--font-size-xs)] text-[var(--color-accent-blue)] hover:text-[var(--color-accent-blue-hover)] font-medium no-underline transition-colors">
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {todayTasks.length === 0 ? (
              <div className="py-10 text-center">
                <CheckSquare className="w-10 h-10 text-[var(--color-text-muted)] mx-auto mb-3" />
                <p className="text-[var(--font-size-sm)] font-medium text-[var(--color-text-tertiary)]">No priority tasks</p>
                <p className="text-[var(--font-size-xs)] text-[var(--color-text-muted)]">Connect integrations and sync to see tasks here</p>
              </div>
            ) : (
              <div className="space-y-2">
                {todayTasks.map((task, i) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: 0.3 + i * 0.05 }}
                    className="group flex items-center justify-between p-3 rounded-lg hover:bg-[var(--color-bg-hover)] transition-all duration-200 cursor-pointer"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-[var(--font-size-sm)] font-medium text-[var(--color-text-primary)] truncate">
                        {task.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded" style={{ color: `var(--color-source-${task.source})`, backgroundColor: `var(--color-source-${task.source})15` }}>
                          {task.source}
                        </span>
                        {task.due_date && (
                          <span className={cn("flex items-center gap-1 text-[11px]", isOverdue(task.due_date) ? "text-[var(--color-accent-red)]" : "text-[var(--color-text-muted)]")}>
                            <CalendarDays className="w-3 h-3" />
                            {formatDate(task.due_date)}
                          </span>
                        )}
                        {!task.is_confirmed && (
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[var(--color-accent-amber-muted)] text-[var(--color-accent-amber)]">
                            AI Suggested
                          </span>
                        )}
                      </div>
                    </div>
                    <span className={cn(
                      "text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md",
                      task.priority_label === "critical" && "bg-[var(--color-accent-red-muted)] text-[var(--color-accent-red)]",
                      task.priority_label === "high" && "bg-[var(--color-accent-amber-muted)] text-[var(--color-accent-amber)]",
                      task.priority_label === "medium" && "bg-[var(--color-accent-blue-muted)] text-[var(--color-accent-blue)]",
                      task.priority_label === "low" && "bg-[var(--color-bg-hover)] text-[var(--color-text-muted)]",
                    )}>
                      {task.priority_label}
                    </span>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Overdue Tasks */}
          {overdueTasks.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-accent-red)]/20"
            >
              <h3 className="text-[var(--font-size-md)] font-semibold text-[var(--color-accent-red)] mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Overdue Tasks ({overdueTasks.length})
              </h3>
              <div className="space-y-2">
                {overdueTasks.slice(0, 5).map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-[var(--color-bg-hover)] transition-colors cursor-pointer">
                    <div className="flex-1 min-w-0">
                      <p className="text-[var(--font-size-sm)] font-medium text-[var(--color-text-primary)] truncate">{task.title}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded" style={{ color: `var(--color-source-${task.source})`, backgroundColor: `var(--color-source-${task.source})15` }}>
                          {task.source}
                        </span>
                        <span className="flex items-center gap-1 text-[11px] text-[var(--color-accent-red)]">
                          <AlertCircle className="w-3 h-3" />
                          {formatDate(task.due_date)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* AI Extraction Sandbox */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)]"
          >
            <h3 className="text-[var(--font-size-md)] font-semibold text-[var(--color-text-primary)] mb-1 flex items-center gap-2">
              <Zap className="w-4 h-4 text-[var(--color-accent-amber)]" />
              AI Task Extraction
            </h3>
            <p className="text-[var(--font-size-xs)] text-[var(--color-text-muted)] mb-4">
              Paste raw text to let AI extract actionable tasks
            </p>

            <div className="flex gap-2">
              <textarea
                rows={2}
                placeholder='e.g., "Sarah: Please deploy the backend auth service by next Friday"'
                value={sandboxText}
                onChange={(e) => setSandboxText(e.target.value)}
                className="flex-1 px-3 py-2 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] text-[var(--font-size-sm)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent-blue)] resize-none transition-colors"
              />
              <button
                onClick={() => extractMutation.mutate(sandboxText)}
                disabled={extractMutation.isPending || !sandboxText.trim()}
                className="px-4 rounded-lg bg-[var(--color-accent-blue)] hover:bg-[var(--color-accent-blue-hover)] text-white text-[var(--font-size-sm)] font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {extractMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Extract"}
              </button>
            </div>

            {sandboxResult && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-4 p-4 rounded-lg bg-[var(--color-bg-tertiary)] border border-dashed border-[var(--color-border-default)]"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Extracted Details</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[var(--color-accent-emerald-muted)] text-[var(--color-accent-emerald)]">
                    Confidence: {Math.round(sandboxResult.confidence_score * 100)}%
                  </span>
                </div>
                <p className="font-semibold text-[var(--font-size-sm)] text-[var(--color-text-primary)] mb-1">{sandboxResult.title}</p>
                <p className="text-[11px] text-[var(--color-text-muted)]">
                  📅 {sandboxResult.due_date || "No due date"} · 👤 @{sandboxResult.assignee || "unassigned"}
                </p>
                <div className="flex items-center justify-between mt-3">
                  <span className={cn(
                    "text-[10px] font-bold uppercase px-2 py-1 rounded",
                    sandboxResult.urgency === "critical" && "bg-[var(--color-accent-red-muted)] text-[var(--color-accent-red)]",
                    sandboxResult.urgency === "high" && "bg-[var(--color-accent-amber-muted)] text-[var(--color-accent-amber)]",
                    sandboxResult.urgency === "medium" && "bg-[var(--color-accent-blue-muted)] text-[var(--color-accent-blue)]",
                    sandboxResult.urgency === "low" && "bg-[var(--color-bg-hover)] text-[var(--color-text-muted)]",
                  )}>
                    {sandboxResult.urgency}
                  </span>
                  <div className="flex gap-2">
                    <button onClick={() => setSandboxResult(null)} className="px-3 py-1.5 text-[var(--font-size-xs)] text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] transition-colors">
                      Dismiss
                    </button>
                    <button
                      onClick={() => createTaskMutation.mutate()}
                      disabled={createTaskMutation.isPending}
                      className="px-3 py-1.5 rounded-md bg-[var(--color-accent-emerald)] hover:bg-[var(--color-accent-emerald)]/90 text-white text-[var(--font-size-xs)] font-medium transition-all disabled:opacity-50"
                    >
                      {createTaskMutation.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : "Confirm & Add"}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Risk Gauge */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)]"
          >
            <h3 className="text-[var(--font-size-sm)] font-semibold text-[var(--color-text-secondary)] mb-4">AI Workload & Risk</h3>
            <div className="flex items-center gap-5">
              <div className="relative w-20 h-20 flex-shrink-0">
                <svg width="80" height="80" viewBox="0 0 80 80" className="rotate-[-90deg]">
                  <circle cx="40" cy="40" r="34" stroke="var(--color-border-default)" strokeWidth="5" fill="transparent" />
                  <circle
                    cx="40" cy="40" r="34"
                    stroke={
                      brief?.overall_risk_level === "critical" ? "var(--color-accent-red)" :
                      brief?.overall_risk_level === "warning" ? "var(--color-accent-amber)" :
                      "var(--color-accent-emerald)"
                    }
                    strokeWidth="5"
                    fill="transparent"
                    strokeDasharray="213.6"
                    strokeDashoffset={213.6 - (213.6 * (brief?.overall_risk_score || 0.2))}
                    strokeLinecap="round"
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[var(--font-size-lg)] font-bold text-[var(--color-text-primary)]">
                    {Math.round((brief?.overall_risk_score || 0.2) * 100)}%
                  </span>
                </div>
              </div>
              <div>
                <p className="text-[var(--font-size-sm)] font-bold capitalize flex items-center gap-1.5" style={{
                  color: brief?.overall_risk_level === "critical" ? "var(--color-accent-red)" :
                         brief?.overall_risk_level === "warning" ? "var(--color-accent-amber)" :
                         "var(--color-accent-emerald)"
                }}>
                  <span className="w-2 h-2 rounded-full pulse-dot" style={{
                    backgroundColor: brief?.overall_risk_level === "critical" ? "var(--color-accent-red)" :
                                     brief?.overall_risk_level === "warning" ? "var(--color-accent-amber)" :
                                     "var(--color-accent-emerald)"
                  }} />
                  {brief?.overall_risk_level || "Low"} Risk
                </p>
                <p className="text-[var(--font-size-xs)] text-[var(--color-text-muted)] mt-1">
                  {brief?.overall_risk_level === "critical" ? "Extreme workload. Action needed." :
                   brief?.overall_risk_level === "warning" ? "Moderate overload. Review tasks." :
                   "Your portfolio is healthy."}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Risk Alerts */}
          {brief?.risk_alerts && brief.risk_alerts.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.35 }}
              className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)]"
            >
              <h3 className="text-[var(--font-size-sm)] font-semibold text-[var(--color-text-secondary)] mb-3">Risk Alerts</h3>
              <div className="space-y-2">
                {brief.risk_alerts.map((alert, i) => (
                  <div key={i} className={cn(
                    "flex items-start gap-2.5 p-3 rounded-lg text-[var(--font-size-xs)]",
                    alert.severity === "critical" && "bg-[var(--color-accent-red-muted)]/50 text-[var(--color-accent-red)]",
                    alert.severity === "warning" && "bg-[var(--color-accent-amber-muted)]/50 text-[var(--color-accent-amber)]",
                    alert.severity === "info" && "bg-[var(--color-accent-blue-muted)]/50 text-[var(--color-accent-blue)]",
                  )}>
                    <AlertTriangle className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
                    <span>{alert.message}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Tasks by Source */}
          {overview?.tasks_by_source && Object.keys(overview.tasks_by_source).length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)]"
            >
              <h3 className="text-[var(--font-size-sm)] font-semibold text-[var(--color-text-secondary)] mb-3">Tasks by Source</h3>
              <div className="space-y-2">
                {Object.entries(overview.tasks_by_source).map(([source, count]) => (
                  <div key={source} className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--color-bg-tertiary)]">
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded" style={{ color: `var(--color-source-${source})`, backgroundColor: `var(--color-source-${source})15` }}>
                      {source}
                    </span>
                    <span className="text-[var(--font-size-sm)] font-semibold text-[var(--color-text-primary)]">{count}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.45 }}
            className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)]"
          >
            <h3 className="text-[var(--font-size-sm)] font-semibold text-[var(--color-text-secondary)] mb-3">Quick Actions</h3>
            <div className="space-y-1.5">
              <Link href="/integrations" className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-bg-hover)] text-[var(--font-size-sm)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all no-underline">
                <ExternalLink className="w-4 h-4" /> Connect Integrations
              </Link>
              <button
                onClick={() => syncMutation.mutate()}
                disabled={syncMutation.isPending}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-bg-hover)] text-[var(--font-size-sm)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all w-full text-left"
              >
                <RefreshCw className="w-4 h-4" /> {syncMutation.isPending ? "Syncing..." : "Sync All Sources"}
              </button>
              <Link href="/analytics" className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-bg-hover)] text-[var(--font-size-sm)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all no-underline">
                <TrendingUp className="w-4 h-4" /> View Analytics
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
