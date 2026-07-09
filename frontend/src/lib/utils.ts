import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  const now = new Date();
  const diff = d.getTime() - now.getTime();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days <= 7) return `${days}d`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function isOverdue(dateStr: string | null | undefined): boolean {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date();
}

export function formatRelativeTime(dateStr: string | null | undefined): string {
  if (!dateStr) return "Never";
  const d = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).replace(/_/g, " ");
}

export function getPriorityColor(priority: string): string {
  switch (priority) {
    case "critical":
      return "var(--color-priority-critical)";
    case "high":
      return "var(--color-priority-high)";
    case "medium":
      return "var(--color-priority-medium)";
    case "low":
      return "var(--color-priority-low)";
    default:
      return "var(--color-text-tertiary)";
  }
}

export function getSourceColor(source: string): string {
  const colors: Record<string, string> = {
    github: "var(--color-source-github)",
    jira: "var(--color-source-jira)",
    slack: "var(--color-source-slack)",
    gmail: "var(--color-source-gmail)",
    outlook: "var(--color-source-outlook)",
    teams: "var(--color-source-teams)",
    calendar: "var(--color-source-calendar)",
    manual: "var(--color-source-manual)",
  };
  return colors[source] || "var(--color-text-tertiary)";
}
