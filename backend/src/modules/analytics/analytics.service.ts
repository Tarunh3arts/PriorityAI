import prisma from '../../services/prisma';
import type { AnalyticsOverview } from '../../types';

export const analyticsService = {
  async getOverview(userId: string): Promise<AnalyticsOverview> {
    const allTasks = await prisma.workItem.findMany({
      where: { user_id: userId },
      select: { status: true, source: true, priority_label: true, due_date: true },
    });

    const now = new Date();
    const total = allTasks.length;
    const open = allTasks.filter((t) => t.status === 'open').length;
    const inProgress = allTasks.filter((t) => t.status === 'in_progress').length;
    const completed = allTasks.filter((t) => t.status === 'done').length;
    const overdue = allTasks.filter(
      (t) => t.due_date && t.due_date < now && !['done', 'dismissed'].includes(t.status)
    ).length;
    const highPriority = allTasks.filter((t) =>
      ['high', 'critical'].includes(t.priority_label) && !['done', 'dismissed'].includes(t.status)
    ).length;

    const tasksBySource: Record<string, number> = {};
    const tasksByPriority: Record<string, number> = {};

    for (const t of allTasks) {
      tasksBySource[t.source] = (tasksBySource[t.source] || 0) + 1;
      tasksByPriority[t.priority_label] = (tasksByPriority[t.priority_label] || 0) + 1;
    }

    return {
      total_tasks: total,
      open_tasks: open,
      in_progress_tasks: inProgress,
      completed_tasks: completed,
      overdue_tasks: overdue,
      high_priority_tasks: highPriority,
      completion_rate: total > 0 ? Math.round((completed / total) * 100) : 0,
      tasks_by_source: tasksBySource,
      tasks_by_priority: tasksByPriority,
    };
  },

  async getProductivity(userId: string) {
    // Get tasks completed in the last 7 days, grouped by day
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const events = await prisma.taskEvent.findMany({
      where: {
        event_type: 'status_changed',
        created_at: { gte: sevenDaysAgo },
        work_item: { user_id: userId },
      },
      include: { work_item: { select: { status: true } } },
      orderBy: { created_at: 'asc' },
    });

    // Also get creation events for "tasks received" trend
    const created = await prisma.workItem.findMany({
      where: { user_id: userId, created_at: { gte: sevenDaysAgo } },
      select: { created_at: true },
    });

    // Group by day
    const days: Record<string, { completed: number; received: number }> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      days[key] = { completed: 0, received: 0 };
    }

    for (const e of events) {
      const key = e.created_at.toISOString().split('T')[0];
      if (days[key]) {
        const details = e.details ? JSON.parse(e.details) : {};
        if (details.status === 'done') {
          days[key].completed++;
        }
      }
    }

    for (const c of created) {
      const key = c.created_at.toISOString().split('T')[0];
      if (days[key]) {
        days[key].received++;
      }
    }

    return Object.entries(days).map(([date, data]) => ({
      date,
      completed: data.completed,
      received: data.received,
    }));
  },

  async getWorkload(userId: string) {
    const tasks = await prisma.workItem.findMany({
      where: { user_id: userId, status: { in: ['open', 'in_progress', 'suggested'] } },
      select: { source: true, priority_label: true },
    });

    const bySource: Record<string, number> = {};
    for (const t of tasks) {
      bySource[t.source] = (bySource[t.source] || 0) + 1;
    }

    return Object.entries(bySource).map(([source, count]) => ({ source, count }));
  },

  async getTeamAnalytics(userId: string) {
    // Generate simulated team analytics for managers
    const teamMembers = [
      {
        name: 'Alex Rivera',
        role: 'Full Stack Engineer',
        avatar: 'AR',
        active_tasks: 8,
        completed_tasks: 12,
        overdue_tasks: 3,
        completion_rate: 60,
        risk_level: 'warning',
        risk_message: 'High overdue count (3 tasks). Stale tasks detected.',
      },
      {
        name: 'Sarah Chen',
        role: 'Frontend Engineer',
        avatar: 'SC',
        active_tasks: 4,
        completed_tasks: 18,
        overdue_tasks: 0,
        completion_rate: 82,
        risk_level: 'low',
        risk_message: 'Healthy workload, good speed.',
      },
      {
        name: 'Mike Johnson',
        role: 'DevOps Engineer',
        avatar: 'MJ',
        active_tasks: 11,
        completed_tasks: 8,
        overdue_tasks: 5,
        completion_rate: 42,
        risk_level: 'critical',
        risk_message: 'Extreme overload (11 tasks). 5 overdue.',
      },
      {
        name: 'Emma Watson',
        role: 'QA Engineer',
        avatar: 'EW',
        active_tasks: 3,
        completed_tasks: 22,
        overdue_tasks: 0,
        completion_rate: 88,
        risk_level: 'low',
        risk_message: 'Optimal progress.',
      },
    ];

    const totalTeamTasks = teamMembers.reduce((sum, m) => sum + m.active_tasks, 0);
    const avgCompletionRate = Math.round(teamMembers.reduce((sum, m) => sum + m.completion_rate, 0) / teamMembers.length);

    const teamRiskAlerts = [
      { member: 'Mike Johnson', severity: 'critical', message: 'Mike Johnson is overloaded with 11 active tasks and 5 overdue items.' },
      { member: 'Alex Rivera', severity: 'warning', message: 'Alex Rivera has 3 overdue tasks that haven\'t been updated in 4 days.' },
    ];

    return {
      team_members: teamMembers,
      total_team_tasks: totalTeamTasks,
      aggregate_completion_rate: avgCompletionRate,
      team_risk_alerts: teamRiskAlerts,
    };
  },
};
