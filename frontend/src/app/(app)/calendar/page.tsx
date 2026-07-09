"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Plus,
  Sparkles,
} from "lucide-react";
import { tasksApi } from "@/lib/api/endpoints";
import { cn, capitalize, getPriorityColor } from "@/lib/utils";
import type { WorkItem } from "@/types";

type CalendarViewMode = "month" | "agenda";

export default function CalendarPage() {
  const [viewMode, setViewMode] = useState<CalendarViewMode>("month");
  const [currentDate, setCurrentDate] = useState(new Date());

  const { data: tasks = [], isLoading } = useQuery<WorkItem[]>({
    queryKey: ["tasks"],
    queryFn: () => tasksApi.getAll(),
  });

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48" />
        <div className="skeleton h-[500px] rounded-xl" />
      </div>
    );
  }

  // Calculate calendar days
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();

  const prevMonthTotalDays = new Date(year, month, 0).getDate();

  const calendarCells = [];

  // Previous month fallback days
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    const day = prevMonthTotalDays - i;
    const date = new Date(year, month - 1, day);
    calendarCells.push({ date, currentMonth: false });
  }

  // Current month days
  for (let i = 1; i <= totalDaysInMonth; i++) {
    const date = new Date(year, month, i);
    calendarCells.push({ date, currentMonth: true });
  }

  // Next month fill days (fill up to multiples of 7)
  const remaining = 42 - calendarCells.length;
  for (let i = 1; i <= remaining; i++) {
    const date = new Date(year, month + 1, i);
    calendarCells.push({ date, currentMonth: false });
  }

  // Helper to find tasks on a particular date
  const getTasksOnDate = (date: Date) => {
    return tasks.filter((task) => {
      if (!task.due_date) return false;
      const d = new Date(task.due_date);
      return (
        d.getDate() === date.getDate() &&
        d.getMonth() === date.getMonth() &&
        d.getFullYear() === date.getFullYear() &&
        task.status !== "done" &&
        task.status !== "dismissed"
      );
    });
  };

  const monthName = currentDate.toLocaleString("default", { month: "long" });

  // Agenda items filter
  const agendaTasks = tasks
    .filter((t) => t.due_date && t.status !== "done" && t.status !== "dismissed")
    .sort((a, b) => new Date(a.due_date!).getTime() - new Date(b.due_date!).getTime());

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[var(--font-size-xl)] font-bold text-[var(--color-text-primary)]">
            Schedule & Deadlines
          </h1>
          <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">
            Aggregate calendar and upcoming task deadlines
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* View Toggles */}
          <div className="flex items-center rounded-lg bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] p-0.5">
            <button
              onClick={() => setViewMode("month")}
              className={cn(
                "px-3 py-1.5 rounded-md text-[var(--font-size-xs)] font-medium transition-all",
                viewMode === "month"
                  ? "bg-[var(--color-bg-surface)] text-[var(--color-text-primary)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]"
              )}
            >
              Month View
            </button>
            <button
              onClick={() => setViewMode("agenda")}
              className={cn(
                "px-3 py-1.5 rounded-md text-[var(--font-size-xs)] font-medium transition-all",
                viewMode === "agenda"
                  ? "bg-[var(--color-bg-surface)] text-[var(--color-text-primary)]"
                  : "text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)]"
              )}
            >
              Agenda List
            </button>
          </div>
        </div>
      </div>

      {/* Month Selector toolbar */}
      {viewMode === "month" && (
        <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)]">
          <h2 className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)]">
            {monthName} {year}
          </h2>
          <div className="flex gap-1">
            <button
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-bg-hover)] border border-[var(--color-border-default)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-bg-hover)] border border-[var(--color-border-default)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* MONTH VIEW GRID */}
      {viewMode === "month" && (
        <div className="rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] overflow-hidden">
          {/* Weekday titles */}
          <div className="grid grid-cols-7 border-b border-[var(--color-border-subtle)] bg-[var(--color-bg-tertiary)]">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day} className="py-2.5 text-center text-[10px] font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                {day}
              </div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 grid-rows-6 divide-x divide-y divide-[var(--color-border-subtle)] border-l border-t border-[var(--color-border-subtle)]">
            {calendarCells.map(({ date, currentMonth }, idx) => {
              const dayTasks = getTasksOnDate(date);
              const isToday =
                new Date().getDate() === date.getDate() &&
                new Date().getMonth() === date.getMonth() &&
                new Date().getFullYear() === date.getFullYear();

              return (
                <div
                  key={idx}
                  className={cn(
                    "min-h-[90px] p-2 flex flex-col justify-between transition-colors",
                    currentMonth ? "bg-[var(--color-bg-secondary)]" : "bg-[var(--color-bg-primary)]/40 opacity-40"
                  )}
                >
                  <span
                    className={cn(
                      "text-[11px] font-bold self-start w-5 h-5 flex items-center justify-center rounded-full",
                      isToday
                        ? "bg-[var(--color-accent-blue)] text-white"
                        : currentMonth
                        ? "text-[var(--color-text-secondary)]"
                        : "text-[var(--color-text-muted)]"
                    )}
                  >
                    {date.getDate()}
                  </span>

                  <div className="space-y-1 mt-2">
                    {dayTasks.slice(0, 3).map((task) => (
                      <div
                        key={task.id}
                        className="px-1.5 py-0.5 rounded text-[9px] font-medium truncate flex items-center gap-1 hover:brightness-110"
                        style={{
                          backgroundColor: `${getPriorityColor(task.priority_label)}15`,
                          color: getPriorityColor(task.priority_label),
                          borderLeft: `2px solid ${getPriorityColor(task.priority_label)}`,
                        }}
                        title={task.title}
                      >
                        <span className="truncate">{task.title}</span>
                      </div>
                    ))}
                    {dayTasks.length > 3 && (
                      <span className="text-[8px] text-[var(--color-text-muted)] block pl-1 font-semibold">
                        +{dayTasks.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* AGENDA LIST VIEW */}
      {viewMode === "agenda" && (
        <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-4">
          <h3 className="text-[var(--font-size-md)] font-semibold text-[var(--color-text-primary)] flex items-center gap-2">
            <Clock className="w-5 h-5 text-[var(--color-accent-blue)]" />
            Upcoming Calendar Items
          </h3>

          {agendaTasks.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-[var(--color-border-default)] rounded-lg">
              <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">
                No calendar items with active deadlines.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {agendaTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-4 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-default)] flex flex-col sm:flex-row justify-between sm:items-center gap-3"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className="text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded"
                        style={{
                          color: `var(--color-source-${task.source})`,
                          backgroundColor: `var(--color-source-${task.source})15`,
                        }}
                      >
                        {task.source}
                      </span>
                      <span
                        className={cn(
                          "text-[9px] font-bold uppercase px-2 py-0.5 rounded",
                          task.priority_label === "critical" && "bg-[var(--color-accent-red-muted)] text-[var(--color-accent-red)]",
                          task.priority_label === "high" && "bg-[var(--color-accent-amber-muted)] text-[var(--color-accent-amber)]",
                          task.priority_label === "medium" && "bg-[var(--color-accent-blue-muted)] text-[var(--color-accent-blue)]",
                          task.priority_label === "low" && "bg-[var(--color-bg-hover)] text-[var(--color-text-muted)]"
                        )}
                      >
                        {task.priority_label}
                      </span>
                      {!task.is_confirmed && (
                        <span className="text-[9px] font-medium px-2 py-0.5 rounded bg-[rgba(245,158,11,0.1)] text-[var(--color-accent-amber)] flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5" /> AI Suggestion
                        </span>
                      )}
                    </div>
                    <p className="text-[var(--font-size-sm)] font-bold text-[var(--color-text-primary)] truncate">
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-[var(--font-size-xs)] text-[var(--color-text-secondary)] line-clamp-1">
                        {task.description}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <span className="text-[var(--font-size-xs)] font-mono text-[var(--color-text-muted)]">
                      {new Date(task.due_date!).toLocaleDateString("en-US", {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    {task.source_url && (
                      <a
                        href={task.source_url}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-lg bg-[var(--color-bg-surface)] hover:bg-[var(--color-bg-hover)] border border-[var(--color-border-default)] text-[var(--color-text-muted)] hover:text-[var(--color-text-secondary)] transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
