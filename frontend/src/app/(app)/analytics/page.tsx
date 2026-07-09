"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Users,
  CheckSquare,
  Clock,
  AlertTriangle,
  Zap,
  Briefcase,
  AlertCircle,
} from "lucide-react";
import { analyticsApi } from "@/lib/api/endpoints";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { capitalize, cn } from "@/lib/utils";
import type { AnalyticsOverview, ProductivityData, WorkloadData, TeamAnalytics } from "@/types";

// Recharts colors
const COLORS = [
  "#3b82f6", // blue
  "#8b5cf6", // purple
  "#06b6d4", // cyan
  "#10b981", // emerald
  "#f59e0b", // amber
  "#ef4444", // red
  "#ec4899", // pink
];

export default function AnalyticsPage() {
  const { data: overview, isLoading: isOverviewLoading } = useQuery<AnalyticsOverview>({
    queryKey: ["analytics", "overview"],
    queryFn: analyticsApi.overview,
  });

  const { data: productivity = [], isLoading: isProductivityLoading } = useQuery<ProductivityData[]>({
    queryKey: ["analytics", "productivity"],
    queryFn: analyticsApi.productivity,
  });

  const { data: workload = [], isLoading: isWorkloadLoading } = useQuery<WorkloadData[]>({
    queryKey: ["analytics", "workload"],
    queryFn: analyticsApi.workload,
  });

  const { data: team, isLoading: isTeamLoading } = useQuery<TeamAnalytics>({
    queryKey: ["analytics", "team"],
    queryFn: analyticsApi.team,
  });

  const isLoading = isOverviewLoading || isProductivityLoading || isWorkloadLoading || isTeamLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton h-24 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="skeleton h-[350px] rounded-xl" />
          <div className="skeleton h-[350px] rounded-xl" />
        </div>
        <div className="skeleton h-80 rounded-xl" />
      </div>
    );
  }

  // Format priority data for charts
  const priorityChartData = overview?.tasks_by_priority
    ? Object.entries(overview.tasks_by_priority).map(([name, value]) => ({
        name: capitalize(name),
        value,
      }))
    : [];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-[var(--font-size-xl)] font-bold text-[var(--color-text-primary)]">
          Analytics & Insights
        </h1>
        <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">
          Real-time performance metrics and intelligent workload analysis
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-[rgba(59,130,246,0.1)]">
              <CheckSquare className="w-5 h-5 text-[var(--color-accent-blue)]" />
            </div>
            <div>
              <p className="text-[var(--font-size-xs)] text-[var(--color-text-muted)] font-medium uppercase tracking-wider">Completion Rate</p>
              <p className="text-[var(--font-size-xl)] font-bold text-[var(--color-text-primary)]">{overview?.completion_rate}%</p>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-[rgba(16,185,129,0.1)]">
              <TrendingUp className="w-5 h-5 text-[var(--color-accent-emerald)]" />
            </div>
            <div>
              <p className="text-[var(--font-size-xs)] text-[var(--color-text-muted)] font-medium uppercase tracking-wider">Completed Tasks</p>
              <p className="text-[var(--font-size-xl)] font-bold text-[var(--color-text-primary)]">{overview?.completed_tasks}</p>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-[rgba(245,158,11,0.1)]">
              <AlertTriangle className="w-5 h-5 text-[var(--color-accent-amber)]" />
            </div>
            <div>
              <p className="text-[var(--font-size-xs)] text-[var(--color-text-muted)] font-medium uppercase tracking-wider">High Priority</p>
              <p className="text-[var(--font-size-xl)] font-bold text-[var(--color-text-primary)]">{overview?.high_priority_tasks}</p>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-[rgba(239,68,68,0.1)]">
              <Clock className="w-5 h-5 text-[var(--color-accent-red)]" />
            </div>
            <div>
              <p className="text-[var(--font-size-xs)] text-[var(--color-text-muted)] font-medium uppercase tracking-wider">Overdue Tasks</p>
              <p className="text-[var(--font-size-xl)] font-bold text-[var(--color-text-primary)]">{overview?.overdue_tasks}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Productivity Trends */}
        <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)]">
          <h3 className="text-[var(--font-size-md)] font-semibold text-[var(--color-text-primary)] mb-4">
            Productivity Trends (7 Days)
          </h3>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={productivity}>
                <defs>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-accent-emerald)" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="var(--color-accent-emerald)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorReceived" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-accent-blue)" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="var(--color-accent-blue)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-subtle)" />
                <XAxis dataKey="date" stroke="var(--color-text-muted)" fontSize={11} />
                <YAxis stroke="var(--color-text-muted)" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--color-bg-tertiary)",
                    borderColor: "var(--color-border-default)",
                    borderRadius: "8px",
                  }}
                  labelStyle={{ color: "var(--color-text-primary)" }}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Area type="monotone" name="Completed" dataKey="completed" stroke="var(--color-accent-emerald)" fillOpacity={1} fill="url(#colorCompleted)" strokeWidth={2} />
                <Area type="monotone" name="Received" dataKey="received" stroke="var(--color-accent-blue)" fillOpacity={1} fill="url(#colorReceived)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Workload Distribution */}
        <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)]">
          <h3 className="text-[var(--font-size-md)] font-semibold text-[var(--color-text-primary)] mb-4">
            Workload by Integration Source
          </h3>
          <div className="h-[250px] w-full flex items-center justify-center">
            {workload.length === 0 ? (
              <p className="text-[var(--font-size-sm)] text-[var(--color-text-muted)]">No active workload detected.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={workload}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="count"
                    nameKey="source"
                  >
                    {workload.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--color-bg-tertiary)",
                      borderColor: "var(--color-border-default)",
                      borderRadius: "8px",
                    }}
                  />
                  <Legend
                    formatter={(value) => capitalize(value)}
                    layout="vertical"
                    verticalAlign="middle"
                    align="right"
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Task Priorities Breakdown */}
        <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] lg:col-span-1">
          <h3 className="text-[var(--font-size-md)] font-semibold text-[var(--color-text-primary)] mb-4">
            Tasks by Priority
          </h3>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={priorityChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-subtle)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--color-text-muted)" fontSize={11} />
                <YAxis stroke="var(--color-text-muted)" fontSize={11} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--color-bg-tertiary)",
                    borderColor: "var(--color-border-default)",
                    borderRadius: "8px",
                  }}
                />
                <Bar dataKey="value" name="Tasks count">
                  {priorityChartData.map((entry, index) => {
                    let fill = "var(--color-priority-low)";
                    if (entry.name.toLowerCase() === "critical") fill = "var(--color-priority-critical)";
                    if (entry.name.toLowerCase() === "high") fill = "var(--color-priority-high)";
                    if (entry.name.toLowerCase() === "medium") fill = "var(--color-priority-medium)";
                    return <Cell key={`cell-${index}`} fill={fill} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Team Analytics */}
        <div className="p-5 rounded-xl bg-[var(--color-bg-secondary)] border border-[var(--color-border-subtle)] lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[var(--font-size-md)] font-semibold text-[var(--color-text-primary)]">
              Team Workload & Overload Alert
            </h3>
            <span className="text-[var(--font-size-xs)] text-[var(--color-text-muted)] font-mono">
              Total Team Tasks: {team?.total_team_tasks || 0}
            </span>
          </div>

          {/* Risk Alerts */}
          {team?.team_risk_alerts && team.team_risk_alerts.length > 0 && (
            <div className="space-y-2">
              {team.team_risk_alerts.map((alert, i) => (
                <div
                  key={i}
                  className={cn(
                    "flex items-start gap-2.5 p-3 rounded-lg text-[var(--font-size-xs)]",
                    alert.severity === "critical"
                      ? "bg-[rgba(239,68,68,0.1)] text-[var(--color-accent-red)] border border-[rgba(239,68,68,0.15)]"
                      : "bg-[rgba(245,158,11,0.1)] text-[var(--color-accent-amber)] border border-[rgba(245,158,11,0.15)]"
                  )}
                >
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{alert.message}</span>
                </div>
              ))}
            </div>
          )}

          {/* Team Members List */}
          <div className="space-y-3 pt-2">
            {team?.team_members.map((member, i) => (
              <div
                key={member.name}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg bg-[var(--color-bg-tertiary)] border border-[var(--color-border-subtle)] gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--color-accent-blue)] to-[var(--color-accent-purple)] flex items-center justify-center text-xs font-bold text-white">
                    {member.avatar}
                  </div>
                  <div>
                    <h4 className="text-[var(--font-size-sm)] font-semibold text-[var(--color-text-primary)]">{member.name}</h4>
                    <p className="text-[11px] text-[var(--color-text-muted)]">{member.role}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 sm:gap-6">
                  <div className="text-right">
                    <p className="text-[11px] text-[var(--color-text-muted)] uppercase">Active Tasks</p>
                    <p className="text-[var(--font-size-sm)] font-bold text-[var(--color-text-primary)]">{member.active_tasks}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-[var(--color-text-muted)] uppercase">Completion</p>
                    <p className="text-[var(--font-size-sm)] font-bold text-[var(--color-text-primary)]">{member.completion_rate}%</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-[var(--color-text-muted)] uppercase font-semibold">Risk</p>
                    <span
                      className={cn(
                        "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded",
                        member.risk_level === "critical" && "bg-[rgba(239,68,68,0.1)] text-[var(--color-accent-red)]",
                        member.risk_level === "warning" && "bg-[rgba(245,158,11,0.1)] text-[var(--color-accent-amber)]",
                        member.risk_level === "low" && "bg-[rgba(16,185,129,0.1)] text-[var(--color-accent-emerald)]"
                      )}
                    >
                      {member.risk_level}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
