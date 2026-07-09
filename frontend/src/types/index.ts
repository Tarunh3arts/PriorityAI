// ═══════════════════════════════════════════════════════
// PriorityAI — TypeScript Type Definitions
// Mirrors backend Prisma models + API responses
// ═══════════════════════════════════════════════════════

// ── Enums ──
export type WorkItemStatus = "open" | "in_progress" | "blocked" | "done" | "suggested" | "dismissed";
export type PriorityLabel = "low" | "medium" | "high" | "critical";
export type SourceType = "jira" | "slack" | "teams" | "gmail" | "outlook" | "calendar" | "github" | "manual";
export type AlertSeverity = "info" | "warning" | "critical";
export type AccountStatus = "active" | "inactive" | "error" | "disconnected";
export type RiskLevel = "low" | "warning" | "critical";

// ── User ──
export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  created_at: string;
}

// ── Work Item (Task) ──
export interface WorkItem {
  id: string;
  user_id: string;
  source: SourceType;
  source_item_id: string;
  title: string;
  description?: string | null;
  source_url?: string | null;
  status: WorkItemStatus;
  priority_score: number;
  priority_label: PriorityLabel;
  confidence_score: number;
  due_date?: string | null;
  is_confirmed: boolean;
  created_at: string;
  updated_at: string;
  ai_score?: AiScore | null;
  task_events?: TaskEvent[];
}

// ── AI Score ──
export interface AiScore {
  id: string;
  work_item_id: string;
  urgency_score: number;
  impact_score: number;
  dependency_score: number;
  final_score: number;
  extracted_entities?: string | null;
  created_at: string;
}

// ── Task Event ──
export interface TaskEvent {
  id: string;
  work_item_id: string;
  event_type: string;
  details?: string | null;
  created_at: string;
}

// ── Alert ──
export interface Alert {
  id: string;
  user_id: string;
  work_item_id?: string | null;
  severity: AlertSeverity;
  message: string;
  status: string;
  created_at: string;
}

// ── Connected Account ──
export interface ConnectedAccount {
  provider: string;
  status: AccountStatus;
  last_synced_at: string | null;
  connected_at: string | null;
}

// ── Task Filters ──
export interface TaskFilters {
  status?: WorkItemStatus;
  source?: SourceType;
  priority?: PriorityLabel;
  search?: string;
}

// ── Analytics ──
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

export interface ProductivityData {
  date: string;
  completed: number;
  received: number;
}

export interface WorkloadData {
  source: string;
  count: number;
}

export interface TeamMember {
  name: string;
  role: string;
  avatar: string;
  active_tasks: number;
  completed_tasks: number;
  overdue_tasks: number;
  completion_rate: number;
  risk_level: RiskLevel;
  risk_message: string;
}

export interface TeamAnalytics {
  team_members: TeamMember[];
  total_team_tasks: number;
  aggregate_completion_rate: number;
  team_risk_alerts: Array<{
    member: string;
    severity: string;
    message: string;
  }>;
}

// ── Daily Brief ──
export interface DailyBrief {
  greeting: string;
  summary: string;
  top_priorities: Array<{
    id: string;
    title: string;
    priority_label: PriorityLabel;
    due_date?: string | null;
    source: SourceType;
  }>;
  overdue_count: number;
  risk_alerts: Array<{
    severity: AlertSeverity;
    message: string;
  }>;
  completed_yesterday: number;
  total_open: number;
  overall_risk_score?: number;
  overall_risk_level?: RiskLevel;
}

// ── AI Extraction ──
export interface ExtractionResult {
  title: string;
  due_date?: string | null;
  assignee?: string | null;
  urgency: PriorityLabel;
  confidence_score: number;
}

// ── Sync Result ──
export interface SyncResult {
  provider: string;
  created: number;
  skipped: number;
  total: number;
  error?: string;
}

// ── Auth ──
export interface AuthResponse {
  user: User;
  token: string;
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

// ── API Error ──
export interface ApiError {
  error: string;
  message?: string;
  statusCode?: number;
}

// ── Duplicate Detection ──
export interface DuplicateResult {
  duplicates: Array<{
    task_a: { id: string; title: string; source: string };
    task_b: { id: string; title: string; source: string };
    similarity: number;
  }>;
  count: number;
  threshold?: number;
}

// ── Create Task Input ──
export interface CreateTaskInput {
  title: string;
  description?: string;
  due_date?: string;
  priority_label?: PriorityLabel;
}

// ── Update Task Input ──
export interface UpdateTaskInput {
  status?: WorkItemStatus;
  priority_label?: PriorityLabel;
  title?: string;
  description?: string;
  due_date?: string;
}
