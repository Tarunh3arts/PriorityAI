export interface UserPayload {
  userId: string;
  role: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export type WorkItemStatus = 'open' | 'in_progress' | 'blocked' | 'done' | 'suggested' | 'dismissed';
export type PriorityLabel = 'low' | 'medium' | 'high' | 'critical';
export type SourceType = 'jira' | 'slack' | 'teams' | 'gmail' | 'outlook' | 'calendar' | 'github' | 'manual';
export type AlertSeverity = 'info' | 'warning' | 'critical';
export type AccountStatus = 'active' | 'inactive' | 'error';

export interface TaskFilters {
  status?: WorkItemStatus;
  source?: SourceType;
  priority?: PriorityLabel;
  search?: string;
}

export interface AnalyticsOverview {
  total_tasks: number;
  open_tasks: number;
  in_progress_tasks: number;
  completed_tasks: number;
  overdue_tasks: number;
  high_priority_tasks: number;
  completion_rate: number;
  tasks_by_source: Record<string, number>;
  tasks_by_priority: Record<string, number>;
}

export interface DailyBrief {
  greeting: string;
  summary: string;
  top_priorities: Array<{
    id: string;
    title: string;
    priority_label: string;
    due_date?: string;
    source: string;
  }>;
  overdue_count: number;
  risk_alerts: Array<{
    severity: string;
    message: string;
  }>;
  completed_yesterday: number;
  total_open: number;
  overall_risk_score?: number;
  overall_risk_level?: string;
}
