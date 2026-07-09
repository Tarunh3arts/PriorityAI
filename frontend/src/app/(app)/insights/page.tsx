"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import {
  Sparkles,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  ArrowRight,
  GitMerge,
  ShieldAlert,
  Loader2,
  RefreshCw,
  Gauge,
  CheckCircle,
} from "lucide-react";
import { briefApi, tasksApi } from "@/lib/api/endpoints";
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ZAxis,
} from "recharts";
import { cn, capitalize } from "@/lib/utils";
import type { DailyBrief, DuplicateResult, WorkItem } from "@/types";

export default function InsightsPage() {
  const queryClient = useQueryClient();

  const { data: brief, isLoading: isBriefLoading } = useQuery<DailyBrief>({
    queryKey: ["brief", "daily"],
    queryFn: briefApi.daily,
  });

  const { data: duplicateData, isLoading: isDuplicatesLoading } = useQuery<DuplicateResult>({
    queryKey: ["tasks", "duplicates"],
    queryFn: tasksApi.getDuplicates,
  });

  const { data: tasks = [], isLoading: isTasksLoading } = useQuery<WorkItem[]>({
    queryKey: ["tasks"],
    queryFn: () => tasksApi.getAll(),
  });

  const mergeMutation = useMutation({
    mutationFn: ({ keepId, duplicateId }: { keepId: string; duplicateId: string }) =>
      tasksApi.merge(keepId, duplicateId),
    onSuccess: () => {
      toast.success("Tasks merged successfully!");
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      queryClient.invalidateQueries({ queryKey: ["brief"] });
    },
    onError: (err: any) => {
      toast.error(`Merge failed: ${err.message || "Unknown error"}`);
    },
  });

  const isLoading = isBriefLoading || isDuplicatesLoading || isTasksLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-[200px] rounded-xl" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="skeleton h-80 rounded-xl" />
          <div className="skeleton h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  // Pre-process scatter chart data (Urgency vs Impact)
  // We plot task title, urgency_score (X), impact_score (Y), and priority_score (Z for size)
  const scatterData = tasks
    .filter((task) => task.ai_score)
    .map((task) => ({
      title: task.title.length > 30 ? task.title.substring(0, 30) + "..." : task.title,
      urgency: Math.round((task.ai_score?.urgency_score || 0) * 100),
      impact: Math.round((task.ai_score?.impact_score || 0) * 100),
      score: Math.round((task.ai_score?.final_score || 0) * 100),
    }));

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-[var(--font-size-xl)] font-bold text-[var(--color-text-primary)]">
          AI Work Intelligence
        </h1>
        <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">
          AI predictions, duplicate task tracking, and cross-platform bottlenecks
        </p>
      </div>

      {/* Grid Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Summary */}
        <div className="lg:col-span-2 p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-4">
          <h3 className="text-[var(--font-size-md)] font-semibold text-[var(--color-text-primary)] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[var(--color-accent-blue)]" />
            AI Portfolio Diagnosis
          </h3>
          <div className="p-4 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)]">
            <p className="text-[var(--font-size-sm)] text-[var(--color-text-secondary)] leading-relaxed">
              {brief?.summary}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-[var(--color-bg-tertiary)]">
              <span className="text-[10px] text-[var(--color-text-muted)] uppercase block">Portfolio Health Score</span>
              <span className="text-[var(--font-size-xl)] font-bold text-[var(--color-accent-emerald)]">
                {brief?.overall_risk_score ? Math.round((1 - brief.overall_risk_score) * 100) : 80}%
              </span>
            </div>
            <div className="p-4 rounded-lg bg-[var(--color-bg-tertiary)]">
              <span className="text-[10px] text-[var(--color-text-muted)] uppercase block">Completed Yesterday</span>
              <span className="text-[var(--font-size-xl)] font-bold text-[var(--color-accent-blue)]">
                {brief?.completed_yesterday || 0} tasks
              </span>
            </div>
          </div>
        </div>

        {/* Focus Recommendations */}
        <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-4">
          <h3 className="text-[var(--font-size-md)] font-semibold text-[var(--color-text-primary)] flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-[var(--color-accent-amber)]" />
            AI Focus Suggestion
          </h3>
          <div className="space-y-3">
            {brief && brief.top_priorities.length > 0 ? (
              brief.top_priorities.slice(0, 3).map((task, i) => (
                <div key={task.id} className="p-3 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-subtle)]">
                  <p className="text-[var(--font-size-xs)] font-bold text-[var(--color-text-primary)] line-clamp-1">{task.title}</p>
                  <p className="text-[10px] text-[var(--color-text-muted)] mt-1">
                    AI prioritizes this due to source ({capitalize(task.source)}) importance.
                  </p>
                </div>
              ))
            ) : (
              <p className="text-[var(--font-size-xs)] text-[var(--color-text-muted)]">No recommendations available.</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Urgency vs Impact Analysis */}
        <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)]">
          <h3 className="text-[var(--font-size-md)] font-semibold text-[var(--color-text-primary)] mb-1">
            Urgency vs Impact Matrix
          </h3>
          <p className="text-[var(--font-size-xs)] text-[var(--color-text-muted)] mb-4">
            AI-based prioritization index comparing impact score against deadline urgency
          </p>

          <div className="h-[280px] w-full">
            {scatterData.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <p className="text-[var(--font-size-xs)] text-[var(--color-text-muted)]">No AI-Scored tasks to analyze yet.</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-subtle)" />
                  <XAxis type="number" dataKey="urgency" name="Urgency" unit="%" stroke="var(--color-text-muted)" fontSize={10} />
                  <YAxis type="number" dataKey="impact" name="Impact" unit="%" stroke="var(--color-text-muted)" fontSize={10} />
                  <ZAxis type="number" dataKey="score" range={[50, 400]} />
                  <Tooltip
                    cursor={{ strokeDasharray: "3 3" }}
                    contentStyle={{
                      backgroundColor: "var(--color-bg-tertiary)",
                      borderColor: "var(--color-border-default)",
                      borderRadius: "8px",
                    }}
                    formatter={(value, name) => [value, name]}
                  />
                  <Scatter name="Tasks" data={scatterData} fill="var(--color-accent-blue)" />
                </ScatterChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Duplicate Task Tracker */}
        <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-4">
          <div>
            <h3 className="text-[var(--font-size-md)] font-semibold text-[var(--color-text-primary)] flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-[var(--color-accent-purple)]" />
              AI Duplicate Task Detector
            </h3>
            <p className="text-[var(--font-size-xs)] text-[var(--color-text-muted)] mt-1">
              Find and merge similar task descriptions synched from multiple channels
            </p>
          </div>

          {duplicateData && duplicateData.duplicates && duplicateData.duplicates.length > 0 ? (
            <div className="space-y-3 overflow-y-auto max-h-[300px]">
              {duplicateData.duplicates.map((dup, i) => (
                <div
                  key={i}
                  className="p-3.5 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] flex flex-col justify-between gap-3"
                >
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-2 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[var(--color-bg-hover)] text-[var(--color-text-muted)]">
                          {dup.task_a.source}
                        </span>
                        <p className="text-[var(--font-size-xs)] font-medium text-[var(--color-text-primary)] truncate">
                          {dup.task_a.title}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[var(--color-bg-hover)] text-[var(--color-text-muted)]">
                          {dup.task_b.source}
                        </span>
                        <p className="text-[var(--font-size-xs)] font-medium text-[var(--color-text-primary)] truncate">
                          {dup.task_b.title}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-[var(--color-accent-purple)]">
                        {Math.round(dup.similarity * 100)}% match
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-[var(--color-border-subtle)]">
                    <button
                      onClick={() =>
                        mergeMutation.mutate({
                          keepId: dup.task_a.id,
                          duplicateId: dup.task_b.id,
                        })
                      }
                      disabled={mergeMutation.isPending}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[var(--color-accent-purple)] hover:bg-[var(--color-accent-purple-hover)] text-white text-[var(--font-size-xs)] font-medium transition-colors"
                    >
                      {mergeMutation.isPending ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <GitMerge className="w-3.5 h-3.5" />
                      )}
                      <span>Merge Tasks</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center border border-dashed border-[var(--color-border-default)] rounded-lg">
              <CheckCircle className="w-8 h-8 text-[var(--color-accent-emerald)] mx-auto mb-2 opacity-60" />
              <p className="text-[var(--font-size-xs)] font-medium text-[var(--color-text-secondary)]">
                No duplicate tasks detected
              </p>
              <p className="text-[10px] text-[var(--color-text-muted)] mt-0.5">
                AI scans tasks regularly to avoid cross-platform duplicates.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
