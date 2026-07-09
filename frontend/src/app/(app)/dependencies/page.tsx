"use client";

import dynamic from "next/dynamic";
import { useQuery } from "@tanstack/react-query";
import { Network, AlertCircle, Loader2 } from "lucide-react";
import { tasksApi } from "@/lib/api/endpoints";
import type { WorkItem } from "@/types";

// Load flow graph dynamically with SSR disabled to prevent hydration/window errors in Next.js
const FlowGraph = dynamic(
  () => import("@/components/dependencies/flow-graph"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[550px] rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="w-8 h-8 text-[var(--color-accent-blue)] animate-spin" />
          <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">Loading flow canvas...</p>
        </div>
      </div>
    ),
  }
);

export default function DependenciesPage() {
  const { data: tasks = [], isLoading } = useQuery<WorkItem[]>({
    queryKey: ["tasks"],
    queryFn: () => tasksApi.getAll(),
  });

  const blockedCount = tasks.filter((t) => t.status === "blocked").length;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[var(--font-size-xl)] font-bold text-[var(--color-text-primary)]">
            Dependency Graph
          </h1>
          <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">
            Interactive canvas detailing blocked tasks, critical path, and task connections
          </p>
        </div>

        {blockedCount > 0 && (
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.15)] text-[var(--color-accent-red)] text-[var(--font-size-xs)] font-medium">
            <AlertCircle className="w-4 h-4" />
            <span>{blockedCount} Blocked task paths active</span>
          </div>
        )}
      </div>

      {/* React Flow Render */}
      {isLoading ? (
        <div className="skeleton h-[550px] rounded-xl" />
      ) : tasks.length === 0 ? (
        <div className="py-20 text-center bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] rounded-xl">
          <Network className="w-12 h-12 text-[var(--color-text-muted)] mx-auto mb-4" />
          <p className="text-[var(--font-size-md)] font-semibold text-[var(--color-text-tertiary)] mb-1">
            No dependencies mapped
          </p>
          <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">
            Integrate sources to render live graph nodes.
          </p>
        </div>
      ) : (
        <FlowGraph tasks={tasks} />
      )}
    </div>
  );
}
