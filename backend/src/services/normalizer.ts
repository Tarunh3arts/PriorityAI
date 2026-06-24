export interface UnifiedWorkItem {
  source: string;
  source_item_id: string;
  title: string;
  description?: string;
  source_url?: string;
  status: string;
  priority_label: string;
  due_date?: Date;
  confidence_score: number;
}

// Jira issue shape
interface JiraIssue {
  id: string;
  key: string;
  summary: string;
  description?: string;
  status: string;
  priority: string;
  due_date?: string;
  url: string;
}

// Slack message shape
interface SlackMessage {
  id: string;
  text: string;
  channel: string;
  sender: string;
  timestamp: string;
  thread_ts?: string;
}

// Teams message shape
interface TeamsMessage {
  id: string;
  text: string;
  chat_name: string;
  sender: string;
  timestamp: string;
}

// Gmail message shape
interface GmailMessage {
  id: string;
  subject: string;
  body: string;
  from: string;
  date: string;
  labels: string[];
}

// Outlook message shape
interface OutlookMessage {
  id: string;
  subject: string;
  body: string;
  from: string;
  date: string;
  importance: string;
}

// Calendar event shape
interface CalendarEvent {
  id: string;
  summary: string;
  description?: string;
  start: string;
  end: string;
  attendees?: string[];
  location?: string;
}

// GitHub item shape
interface GitHubItem {
  id: string;
  type: 'issue' | 'pull_request' | 'review';
  title: string;
  body?: string;
  state: string;
  url: string;
  created_at: string;
  labels: string[];
}

function mapJiraPriority(priority: string): string {
  const map: Record<string, string> = {
    Highest: 'critical',
    High: 'high',
    Medium: 'medium',
    Low: 'low',
    Lowest: 'low',
  };
  return map[priority] || 'medium';
}

function mapJiraStatus(status: string): string {
  const map: Record<string, string> = {
    'To Do': 'open',
    'In Progress': 'in_progress',
    Blocked: 'blocked',
    Done: 'done',
    Closed: 'done',
  };
  return map[status] || 'open';
}

export function normalizeJiraIssue(issue: JiraIssue): UnifiedWorkItem {
  return {
    source: 'jira',
    source_item_id: issue.key,
    title: issue.summary,
    description: issue.description,
    source_url: issue.url,
    status: mapJiraStatus(issue.status),
    priority_label: mapJiraPriority(issue.priority),
    due_date: issue.due_date ? new Date(issue.due_date) : undefined,
    confidence_score: 1.0,
  };
}

export function normalizeSlackMessage(msg: SlackMessage): UnifiedWorkItem {
  return {
    source: 'slack',
    source_item_id: msg.id,
    title: msg.text.length > 80 ? msg.text.substring(0, 80) + '...' : msg.text,
    description: msg.text,
    source_url: undefined,
    status: 'suggested',
    priority_label: 'medium',
    due_date: undefined,
    confidence_score: 0.6,
  };
}

export function normalizeTeamsMessage(msg: TeamsMessage): UnifiedWorkItem {
  return {
    source: 'teams',
    source_item_id: msg.id,
    title: msg.text.length > 80 ? msg.text.substring(0, 80) + '...' : msg.text,
    description: msg.text,
    source_url: undefined,
    status: 'suggested',
    priority_label: 'medium',
    due_date: undefined,
    confidence_score: 0.65,
  };
}

export function normalizeGmailMessage(msg: GmailMessage): UnifiedWorkItem {
  return {
    source: 'gmail',
    source_item_id: msg.id,
    title: msg.subject,
    description: msg.body.length > 500 ? msg.body.substring(0, 500) + '...' : msg.body,
    source_url: undefined,
    status: 'suggested',
    priority_label: msg.labels.includes('IMPORTANT') ? 'high' : 'medium',
    due_date: undefined,
    confidence_score: 0.5,
  };
}

export function normalizeOutlookMessage(msg: OutlookMessage): UnifiedWorkItem {
  return {
    source: 'outlook',
    source_item_id: msg.id,
    title: msg.subject,
    description: msg.body.length > 500 ? msg.body.substring(0, 500) + '...' : msg.body,
    source_url: undefined,
    status: 'suggested',
    priority_label: msg.importance === 'High' ? 'high' : 'medium',
    due_date: undefined,
    confidence_score: 0.55,
  };
}

export function normalizeCalendarEvent(event: CalendarEvent): UnifiedWorkItem {
  return {
    source: 'calendar',
    source_item_id: event.id,
    title: event.summary,
    description: event.description,
    source_url: undefined,
    status: 'open',
    priority_label: 'medium',
    due_date: new Date(event.start),
    confidence_score: 0.9,
  };
}

export function normalizeGitHubItem(item: GitHubItem): UnifiedWorkItem {
  const isUrgent = item.labels.some((l) => ['bug', 'critical', 'urgent'].includes(l.toLowerCase()));
  return {
    source: 'github',
    source_item_id: String(item.id),
    title: `[${item.type === 'pull_request' ? 'PR' : item.type === 'review' ? 'Review' : 'Issue'}] ${item.title}`,
    description: item.body,
    source_url: item.url,
    status: item.state === 'closed' ? 'done' : 'open',
    priority_label: isUrgent ? 'high' : 'medium',
    due_date: undefined,
    confidence_score: 1.0,
  };
}
