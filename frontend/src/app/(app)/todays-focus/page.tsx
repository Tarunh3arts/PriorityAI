"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  Compass,
  CheckCircle,
  Award,
  ChevronRight,
  Flame,
} from "lucide-react";
import { tasksApi } from "@/lib/api/endpoints";
import { cn, getPriorityColor, capitalize } from "@/lib/utils";
import type { WorkItem } from "@/types";
import { toast } from "sonner";

export default function TodaysFocusPage() {
  const [sessionTime, setSessionTime] = useState(25 * 60); // 25 min default
  const [isActive, setIsActive] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const { data: tasks = [], isLoading } = useQuery<WorkItem[]>({
    queryKey: ["tasks", "today-focus"],
    queryFn: tasksApi.getToday,
  });

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && sessionTime > 0) {
      interval = setInterval(() => {
        setSessionTime((prev) => prev - 1);
      }, 1000);
    } else if (sessionTime === 0 && isActive) {
      setIsActive(false);
      toast.success("Focus session completed! Great job.");
      if (typeof window !== "undefined") {
        // Notification API hook
        new Notification("Session Complete", { body: "Take a quick break." });
      }
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, sessionTime]);

  const toggleTimer = () => {
    if (!isActive && Notification.permission === "default") {
      Notification.requestPermission();
    }
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setSessionTime(25 * 60);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const selectedTask = tasks.find((t) => t.id === selectedTaskId);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-[var(--font-size-xl)] font-bold text-[var(--color-text-primary)]">
          Today&apos;s Focus
        </h1>
        <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">
          Zero-distraction workspace. Select a task and enter deep work mode.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
        {/* Left Column: Pomodoro Focus Timer */}
        <div className="p-6 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[var(--color-accent-blue)] opacity-[0.02] blur-[100px] rounded-full pointer-events-none" />

          {/* Selector or Selected Indicator */}
          <div className="mb-8 max-w-md">
            {selectedTask ? (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--color-accent-blue-glow)] border border-[var(--color-accent-blue)]/20">
                <Sparkles className="w-3.5 h-3.5 text-[var(--color-accent-blue)]" />
                <span className="text-[var(--font-size-xs)] font-medium text-[var(--color-accent-blue)] truncate max-w-[200px]">
                  Focusing: {selectedTask.title}
                </span>
              </div>
            ) : (
              <p className="text-[var(--font-size-sm)] text-[var(--color-text-secondary)] italic">
                Select a priority task from the queue to start focusing
              </p>
            )}
          </div>

          {/* Radial Progress Timer */}
          <div className="relative w-64 h-64 flex items-center justify-center mb-8">
            <svg width="220" height="220" viewBox="0 0 220 220" className="rotate-[-90deg]">
              <circle cx="110" cy="110" r="100" stroke="var(--color-border-default)" strokeWidth="8" fill="transparent" />
              <circle
                cx="110"
                cy="110"
                r="100"
                stroke="var(--color-accent-blue)"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray="628.3"
                strokeDashoffset={628.3 - (628.3 * (sessionTime / (25 * 60)))}
                strokeLinecap="round"
                className="transition-all duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[var(--font-size-6xl)] font-bold font-mono text-[var(--color-text-primary)]">
                {formatTime(sessionTime)}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[var(--color-text-muted)] font-semibold mt-1">
                {isActive ? "Deep Work Session" : "Paused"}
              </span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-4">
            <button
              onClick={resetTimer}
              className="p-3 rounded-full bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-bg-hover)] border border-[var(--color-border-default)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all"
            >
              <RotateCcw className="w-5 h-5" />
            </button>
            <button
              onClick={toggleTimer}
              className={cn(
                "p-4 rounded-full text-white transition-all shadow-glow-blue",
                isActive
                  ? "bg-[var(--color-accent-red)] hover:bg-[var(--color-accent-red-muted)]"
                  : "bg-[var(--color-accent-blue)] hover:bg-[var(--color-accent-blue-hover)]"
              )}
            >
              {isActive ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 fill-white" />}
            </button>
            <button
              onClick={() => toast.info("Task marked as completed during focus!")}
              disabled={!selectedTaskId}
              className="p-3 rounded-full bg-[var(--color-bg-tertiary)] hover:bg-[var(--color-bg-hover)] border border-[var(--color-border-default)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <CheckCircle className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Right Column: Focus Queue Selection */}
        <div className="space-y-4">
          <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] space-y-4">
            <h3 className="text-[var(--font-size-md)] font-bold text-[var(--color-text-primary)] flex items-center gap-2">
              <Compass className="w-5 h-5 text-[var(--color-accent-blue)]" />
              Focus Task Queue
            </h3>

            {isLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="skeleton h-14 rounded-lg" />
                ))}
              </div>
            ) : tasks.length === 0 ? (
              <div className="py-8 text-center text-[var(--font-size-xs)] text-[var(--color-text-muted)]">
                No active tasks to focus on today.
              </div>
            ) : (
              <div className="space-y-2">
                {tasks.slice(0, 5).map((task) => {
                  const isSelected = selectedTaskId === task.id;
                  return (
                    <div
                      key={task.id}
                      onClick={() => setSelectedTaskId(task.id)}
                      className={cn(
                        "p-3 rounded-lg border cursor-pointer transition-all",
                        isSelected
                          ? "bg-[var(--color-accent-blue-glow)] border-[var(--color-accent-blue)]"
                          : "bg-[var(--color-bg-tertiary)] border-[var(--color-border-default)] hover:border-[var(--color-border-hover)]"
                      )}
                    >
                      <p className="text-[var(--font-size-xs)] font-bold text-[var(--color-text-primary)] line-clamp-1">
                        {task.title}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <span
                          className="text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded"
                          style={{
                            color: `var(--color-source-${task.source})`,
                            backgroundColor: `var(--color-source-${task.source})15`,
                          }}
                        >
                          {task.source}
                        </span>
                        <span
                          className="text-[9px] font-semibold"
                          style={{ color: getPriorityColor(task.priority_label) }}
                        >
                          {capitalize(task.priority_label)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Daily Streak stats */}
          <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-[rgba(249,115,22,0.1)]">
                <Flame className="w-5 h-5 text-[var(--color-priority-high)]" />
              </div>
              <div>
                <h4 className="text-[var(--font-size-sm)] font-bold text-[var(--color-text-primary)]">Daily Focus Streak</h4>
                <p className="text-[11px] text-[var(--color-text-muted)]">5 days active streak</p>
              </div>
            </div>
            <span className="text-[var(--font-size-lg)] font-bold text-[var(--color-priority-high)] font-mono">
              05
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
