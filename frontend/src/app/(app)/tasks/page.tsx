"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Search, Filter, List, LayoutGrid, Table2,
  CheckSquare, Loader2, CalendarDays, AlertCircle,
  MoreHorizontal, Check, X, ChevronDown,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { tasksApi } from "@/lib/api/endpoints";
import { formatDate, isOverdue, cn, capitalize } from "@/lib/utils";
import type { WorkItem, TaskFilters, WorkItemStatus, PriorityLabel, SourceType } from "@/types";

type ViewMode = "list" | "kanban" | "table";

const statusColumns: WorkItemStatus[] = ["open", "in_progress", "blocked", "done"];
const priorityOptions: PriorityLabel[] = ["critical", "high", "medium", "low"];
const sourceOptions: SourceType[] = ["github", "jira", "slack", "gmail", "outlook", "teams", "calendar", "manual"];

export default function TasksPage() {
  const queryClient = useQueryClient();
  const [view, setView] = useState<ViewMode>("list");
  const [filters, setFilters] = useState<TaskFilters>({});
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState<PriorityLabel>("medium");

  const { data: tasks = [], isLoading } = useQuery<WorkItem[]>({
    queryKey: ["tasks", filters],
    queryFn: () => tasksApi.getAll({ ...filters, search: search || undefined }),
  });

  const createMutation = useMutation({
    mutationFn: () => tasksApi.create({ title: newTitle, priority_label: newPriority }),
    onSuccess: () => {
      toast.success("Task created");
      setNewTitle("");
      setShowCreate(false);
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
    onError: () => toast.error("Failed to create task"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { status?: WorkItemStatus } }) => tasksApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const confirmMutation = useMutation({
    mutationFn: (id: string) => tasksApi.confirm(id),
    onSuccess: () => {
      toast.success("Task confirmed");
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const dismissMutation = useMutation({
    mutationFn: (id: string) => tasksApi.dismiss(id),
    onSuccess: () => {
      toast.success("Task dismissed");
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const handleSearch = (value: string) => {
    setSearch(value);
    setFilters(prev => ({ ...prev, search: value || undefined }));
  };

  const filteredTasks = tasks;

  // Group tasks by status for kanban
  const tasksByStatus = statusColumns.reduce((acc, status) => {
    acc[status] = filteredTasks.filter(t => t.status === status);
    return acc;
  }, {} as Record<string, WorkItem[]>);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[var(--font-size-xl)] font-bold text-[var(--color-text-primary)]">
            Work Queue
          </h1>
          <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">
            {filteredTasks.length} tasks across all sources
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--color-accent-blue)] hover:bg-[var(--color-accent-blue-hover)] text-white text-[var(--font-size-sm)] font-medium transition-all"
          >
            <Plus className="w-4 h-4" /> Add Task
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)]" />
          <input
            type="text"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] text-[var(--font-size-sm)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent-blue)] transition-colors"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <select
            value={filters.status || ""}
            onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as WorkItemStatus || undefined }))}
            className="px-3 py-2 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] text-[var(--font-size-sm)] text-[var(--color-text-secondary)] focus:outline-none focus:border-[var(--color-accent-blue)] transition-colors"
          >
            <option value="">All Status</option>
            {statusColumns.map(s => <option key={s} value={s}>{capitalize(s)}</option>)}
          </select>

          <select
            value={filters.priority || ""}
            onChange={(e) => setFilters(prev => ({ ...prev, priority: e.target.value as PriorityLabel || undefined }))}
            className="px-3 py-2 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] text-[var(--font-size-sm)] text-[var(--color-text-secondary)] focus:outline-none focus:border-[var(--color-accent-blue)] transition-colors"
          >
            <option value="">All Priority</option>
            {priorityOptions.map(p => <option key={p} value={p}>{capitalize(p)}</option>)}
          </select>

          <select
            value={filters.source || ""}
            onChange={(e) => setFilters(prev => ({ ...prev, source: e.target.value as SourceType || undefined }))}
            className="px-3 py-2 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] text-[var(--font-size-sm)] text-[var(--color-text-secondary)] focus:outline-none focus:border-[var(--color-accent-blue)] transition-colors"
          >
            <option value="">All Sources</option>
            {sourceOptions.map(s => <option key={s} value={s}>{capitalize(s)}</option>)}
          </select>

          {/* View toggle */}
          <div className="flex items-center rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] p-0.5 ml-auto">
            {[
              { mode: "list" as ViewMode, icon: List },
              { mode: "kanban" as ViewMode, icon: LayoutGrid },
              { mode: "table" as ViewMode, icon: Table2 },
            ].map(({ mode, icon: Icon }) => (
              <button
                key={mode}
                onClick={() => setView(mode)}
                className={cn(
                  "p-1.5 rounded-md transition-all",
                  view === mode ? "bg-[var(--color-bg-hover)] text-[var(--color-text-primary)]" : "text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]"
                )}
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Create Task Inline */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-accent-blue)]/30">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  placeholder="Task title..."
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  autoFocus
                  className="flex-1 px-3 py-2 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] text-[var(--font-size-sm)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-[var(--color-accent-blue)]"
                  onKeyDown={(e) => e.key === "Enter" && newTitle.trim() && createMutation.mutate()}
                />
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(e.target.value as PriorityLabel)}
                  className="px-3 py-2 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] text-[var(--font-size-sm)] text-[var(--color-text-secondary)]"
                >
                  {priorityOptions.map(p => <option key={p} value={p}>{capitalize(p)}</option>)}
                </select>
                <button
                  onClick={() => createMutation.mutate()}
                  disabled={!newTitle.trim() || createMutation.isPending}
                  className="px-4 py-2 rounded-lg bg-[var(--color-accent-blue)] hover:bg-[var(--color-accent-blue-hover)] text-white text-[var(--font-size-sm)] font-medium transition-all disabled:opacity-40"
                >
                  {createMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Create"}
                </button>
                <button onClick={() => setShowCreate(false)} className="p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]">
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map(i => <div key={i} className="skeleton h-16 rounded-xl" />)}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && filteredTasks.length === 0 && (
        <div className="py-20 text-center">
          <CheckSquare className="w-12 h-12 text-[var(--color-text-muted)] mx-auto mb-4" />
          <p className="text-[var(--font-size-md)] font-semibold text-[var(--color-text-tertiary)] mb-1">No tasks found</p>
          <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">
            Connect integrations and sync to import tasks, or create one manually.
          </p>
        </div>
      )}

      {/* List View */}
      {!isLoading && filteredTasks.length > 0 && view === "list" && (
        <div className="space-y-2">
          {filteredTasks.map((task, i) => (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.02 }}
              className="group flex items-center justify-between p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] hover:border-[var(--color-border-hover)] transition-all duration-200"
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className={cn(
                  "w-2 h-2 rounded-full flex-shrink-0",
                  task.status === "done" && "bg-[var(--color-accent-emerald)]",
                  task.status === "in_progress" && "bg-[var(--color-accent-blue)]",
                  task.status === "blocked" && "bg-[var(--color-accent-red)]",
                  task.status === "open" && "bg-[var(--color-accent-amber)]",
                  task.status === "suggested" && "bg-[var(--color-accent-purple)]",
                  task.status === "dismissed" && "bg-[var(--color-text-muted)]",
                )} />
                <div className="flex-1 min-w-0">
                  <p className={cn("text-[var(--font-size-sm)] font-medium truncate", task.status === "done" ? "line-through text-[var(--color-text-muted)]" : "text-[var(--color-text-primary)]")}>
                    {task.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded" style={{ color: `var(--color-source-${task.source})`, backgroundColor: `var(--color-source-${task.source})15` }}>
                      {task.source}
                    </span>
                    <span className="text-[10px] text-[var(--color-text-muted)]">{capitalize(task.status)}</span>
                    {task.due_date && (
                      <span className={cn("flex items-center gap-1 text-[11px]", isOverdue(task.due_date) ? "text-[var(--color-accent-red)]" : "text-[var(--color-text-muted)]")}>
                        <CalendarDays className="w-3 h-3" />
                        {formatDate(task.due_date)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className={cn(
                  "text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md",
                  task.priority_label === "critical" && "bg-[var(--color-accent-red-muted)] text-[var(--color-accent-red)]",
                  task.priority_label === "high" && "bg-[var(--color-accent-amber-muted)] text-[var(--color-accent-amber)]",
                  task.priority_label === "medium" && "bg-[var(--color-accent-blue-muted)] text-[var(--color-accent-blue)]",
                  task.priority_label === "low" && "bg-[var(--color-bg-hover)] text-[var(--color-text-muted)]",
                )}>
                  {task.priority_label}
                </span>

                {!task.is_confirmed && (
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => confirmMutation.mutate(task.id)}
                      className="p-1 rounded text-[var(--color-accent-emerald)] hover:bg-[var(--color-accent-emerald-muted)] transition-colors"
                      title="Confirm"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => dismissMutation.mutate(task.id)}
                      className="p-1 rounded text-[var(--color-accent-red)] hover:bg-[var(--color-accent-red-muted)] transition-colors"
                      title="Dismiss"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Kanban View */}
      {!isLoading && filteredTasks.length > 0 && view === "kanban" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {statusColumns.map((status) => (
            <div key={status} className="flex flex-col">
              <div className="flex items-center justify-between mb-3 px-1">
                <h3 className="text-[var(--font-size-sm)] font-semibold text-[var(--color-text-secondary)]">{capitalize(status)}</h3>
                <span className="text-[var(--font-size-xs)] text-[var(--color-text-muted)] font-medium">{tasksByStatus[status]?.length || 0}</span>
              </div>
              <div className="space-y-2 flex-1 min-h-[200px] p-2 rounded-xl bg-[var(--color-bg-secondary)]/50 border border-[var(--color-border-subtle)]">
                {tasksByStatus[status]?.map((task) => (
                  <div key={task.id} className="p-3 rounded-lg bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] hover:border-[var(--color-border-hover)] transition-all cursor-pointer">
                    <p className="text-[var(--font-size-sm)] font-medium text-[var(--color-text-primary)] mb-2 line-clamp-2">{task.title}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded" style={{ color: `var(--color-source-${task.source})`, backgroundColor: `var(--color-source-${task.source})15` }}>
                        {task.source}
                      </span>
                      <span className={cn(
                        "text-[9px] font-bold uppercase px-1.5 py-0.5 rounded",
                        task.priority_label === "critical" && "bg-[var(--color-accent-red-muted)] text-[var(--color-accent-red)]",
                        task.priority_label === "high" && "bg-[var(--color-accent-amber-muted)] text-[var(--color-accent-amber)]",
                        task.priority_label === "medium" && "bg-[var(--color-accent-blue-muted)] text-[var(--color-accent-blue)]",
                        task.priority_label === "low" && "bg-[var(--color-bg-hover)] text-[var(--color-text-muted)]",
                      )}>
                        {task.priority_label}
                      </span>
                    </div>
                  </div>
                ))}
                {(!tasksByStatus[status] || tasksByStatus[status].length === 0) && (
                  <div className="py-8 text-center text-[var(--font-size-xs)] text-[var(--color-text-muted)]">
                    No tasks
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Table View */}
      {!isLoading && filteredTasks.length > 0 && view === "table" && (
        <div className="rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--color-border-subtle)]">
                  <th className="text-left px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Title</th>
                  <th className="text-left px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Status</th>
                  <th className="text-left px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Priority</th>
                  <th className="text-left px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Source</th>
                  <th className="text-left px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Due Date</th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((task) => (
                  <tr key={task.id} className="border-b border-[var(--color-border-subtle)] last:border-0 hover:bg-[var(--color-bg-hover)] transition-colors cursor-pointer">
                    <td className="px-4 py-3">
                      <p className="text-[var(--font-size-sm)] font-medium text-[var(--color-text-primary)] truncate max-w-[300px]">{task.title}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[11px] text-[var(--color-text-secondary)]">{capitalize(task.status)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn(
                        "text-[10px] font-bold uppercase px-2 py-0.5 rounded",
                        task.priority_label === "critical" && "bg-[var(--color-accent-red-muted)] text-[var(--color-accent-red)]",
                        task.priority_label === "high" && "bg-[var(--color-accent-amber-muted)] text-[var(--color-accent-amber)]",
                        task.priority_label === "medium" && "bg-[var(--color-accent-blue-muted)] text-[var(--color-accent-blue)]",
                        task.priority_label === "low" && "bg-[var(--color-bg-hover)] text-[var(--color-text-muted)]",
                      )}>
                        {task.priority_label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded" style={{ color: `var(--color-source-${task.source})`, backgroundColor: `var(--color-source-${task.source})15` }}>
                        {task.source}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("text-[11px]", isOverdue(task.due_date) ? "text-[var(--color-accent-red)]" : "text-[var(--color-text-muted)]")}>
                        {formatDate(task.due_date)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
