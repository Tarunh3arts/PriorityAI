// Mock data generators for demo purposes
// These simulate what real API connectors would return

const JIRA_MOCK_ISSUES = [
  {
    id: '10001', key: 'PROJ-101', summary: 'Fix authentication timeout on mobile app',
    description: 'Users report being logged out after 5 minutes on the mobile app. Need to increase session TTL and fix token refresh logic.',
    status: 'In Progress', priority: 'High', due_date: getFutureDate(2),
    url: 'https://myteam.atlassian.net/browse/PROJ-101'
  },
  {
    id: '10002', key: 'PROJ-102', summary: 'Implement search autocomplete feature',
    description: 'Add typeahead autocomplete to the main search bar. Should query the products index and show top 5 results.',
    status: 'To Do', priority: 'Medium', due_date: getFutureDate(5),
    url: 'https://myteam.atlassian.net/browse/PROJ-102'
  },
  {
    id: '10003', key: 'PROJ-103', summary: 'Database migration for new user fields',
    description: 'Add phone_number and department columns to the users table. Write migration script with rollback support.',
    status: 'To Do', priority: 'High', due_date: getFutureDate(1),
    url: 'https://myteam.atlassian.net/browse/PROJ-103'
  },
  {
    id: '10004', key: 'PROJ-104', summary: 'Update API documentation for v2 endpoints',
    description: 'Swagger docs are outdated. Update all v2 endpoint descriptions, request/response schemas, and error codes.',
    status: 'To Do', priority: 'Low', due_date: getFutureDate(10),
    url: 'https://myteam.atlassian.net/browse/PROJ-104'
  },
  {
    id: '10005', key: 'PROJ-105', summary: 'Critical: Payment gateway returning 500 errors',
    description: 'Production issue — Stripe webhook handler is failing intermittently. Customers unable to complete checkout.',
    status: 'To Do', priority: 'Highest', due_date: getFutureDate(0),
    url: 'https://myteam.atlassian.net/browse/PROJ-105'
  },
];

const SLACK_MOCK_MESSAGES = [
  {
    id: 'slack-msg-001', text: 'Hey, can you review the PR for the user onboarding flow? Need it merged before the sprint ends on Friday.',
    channel: '#engineering', sender: 'Sarah Chen (Manager)', timestamp: new Date().toISOString(), thread_ts: undefined
  },
  {
    id: 'slack-msg-002', text: 'Reminder: Please update the deployment script to use the new AWS region before Thursday.',
    channel: '#devops', sender: 'Mike Johnson', timestamp: new Date().toISOString(), thread_ts: undefined
  },
  {
    id: 'slack-msg-003', text: 'The client wants a demo of the analytics dashboard by next Monday. Can you prepare the sample data?',
    channel: '#client-projects', sender: 'Lisa Wang (Manager)', timestamp: new Date().toISOString(), thread_ts: undefined
  },
  {
    id: 'slack-msg-004', text: 'FYI — the staging server will be down for maintenance tonight from 10 PM to 2 AM.',
    channel: '#general', sender: 'DevOps Bot', timestamp: new Date().toISOString(), thread_ts: undefined
  },
  {
    id: 'slack-msg-005', text: 'Can someone help debug the CSV export issue? It\'s blocking the quarterly report.',
    channel: '#engineering', sender: 'Alex Rivera', timestamp: new Date().toISOString(), thread_ts: undefined
  },
];

const TEAMS_MOCK_MESSAGES = [
  {
    id: 'teams-msg-001', text: 'Hey team, let\'s make sure we document the REST API design for the client tomorrow.',
    chat_name: 'Client Integration', sender: 'Robert Vance (Director)', timestamp: new Date().toISOString()
  },
  {
    id: 'teams-msg-002', text: 'Please double check the unit test coverage for the payment module before Friday.',
    chat_name: 'Core Devs', sender: 'Emma Watson', timestamp: new Date().toISOString()
  },
  {
    id: 'teams-msg-003', text: 'Critical bug found in production signup flow: some emails fail validation. Needs fixing ASAP.',
    chat_name: 'QA Alerts', sender: 'David Miller (Manager)', timestamp: new Date().toISOString()
  }
];

const GMAIL_MOCK_MESSAGES = [
  {
    id: 'gmail-001', subject: 'Action Required: Q3 Performance Review Submission',
    body: 'Please submit your Q3 self-assessment by Friday, June 20th. Use the template attached and send to HR.',
    from: 'hr@company.com', date: new Date().toISOString(), labels: ['IMPORTANT', 'INBOX']
  },
  {
    id: 'gmail-002', subject: 'Follow-up: Architecture Decision for Microservices Migration',
    body: 'Following our meeting, please document the proposed microservices architecture and share with the team by next week.',
    from: 'cto@company.com', date: new Date().toISOString(), labels: ['IMPORTANT', 'STARRED']
  },
  {
    id: 'gmail-003', subject: 'Invoice #4521 — Please Approve',
    body: 'Hi, the attached invoice for cloud infrastructure services needs your approval before we can process payment.',
    from: 'billing@vendor.com', date: new Date().toISOString(), labels: ['INBOX']
  },
];

const OUTLOOK_MOCK_MESSAGES = [
  {
    id: 'outlook-001', subject: 'Action Required: Renew API Certificates before Friday EOD',
    body: 'The production API server certificates are expiring. Please renew and deploy them as soon as possible.',
    from: 'cfo@company.com', date: new Date().toISOString(), importance: 'High'
  },
  {
    id: 'outlook-002', subject: 'Feedback needed on UI design prototype',
    body: 'Please look at the wireframe draft for the workspace settings page and leave your suggestions.',
    from: 'design-lead@company.com', date: new Date().toISOString(), importance: 'Normal'
  }
];

const CALENDAR_MOCK_EVENTS = [
  {
    id: 'cal-001', summary: 'Sprint Planning — Sprint 24',
    description: 'Review backlog items and assign sprint goals. Bring updated estimates.',
    start: getTodayAt(10, 0), end: getTodayAt(11, 0), attendees: ['team@company.com'], location: 'Conference Room A'
  },
  {
    id: 'cal-002', summary: 'Deadline: API v2 Release',
    description: 'Final deadline for API v2 release to production. All PRs must be merged.',
    start: getFutureDate(3), end: getFutureDate(3), attendees: [], location: undefined
  },
  {
    id: 'cal-003', summary: '1:1 with Manager',
    description: 'Weekly sync — discuss project progress, blockers, and career goals.',
    start: getTodayAt(14, 0), end: getTodayAt(14, 30), attendees: ['manager@company.com'], location: 'Zoom'
  },
  {
    id: 'cal-004', summary: 'Code Review Session',
    description: 'Team code review for the new authentication module.',
    start: getTomorrowAt(15, 0), end: getTomorrowAt(16, 0), attendees: ['team@company.com'], location: 'Conference Room B'
  },
];

const GITHUB_MOCK_ITEMS = [
  {
    id: 'gh-001', type: 'issue' as const, title: 'Memory leak in WebSocket connection handler',
    body: 'The WebSocket handler does not properly close connections on client disconnect, causing memory usage to grow over time.',
    state: 'open', url: 'https://github.com/myorg/myapp/issues/234', created_at: getPastDate(3), labels: ['bug', 'critical']
  },
  {
    id: 'gh-002', type: 'pull_request' as const, title: 'Add rate limiting middleware',
    body: 'Implements token bucket rate limiting for all API endpoints. Configurable per-route limits.',
    state: 'open', url: 'https://github.com/myorg/myapp/pull/235', created_at: getPastDate(1), labels: ['enhancement']
  },
  {
    id: 'gh-003', type: 'review' as const, title: 'Review requested: Refactor database connection pool',
    body: 'Switched from single connection to pool of 10 connections. Need review for thread safety.',
    state: 'open', url: 'https://github.com/myorg/myapp/pull/230', created_at: getPastDate(2), labels: ['review-needed']
  },
  {
    id: 'gh-004', type: 'issue' as const, title: 'Add dark mode support to settings page',
    body: 'Users have requested dark mode. The settings page needs a theme toggle.',
    state: 'open', url: 'https://github.com/myorg/myapp/issues/240', created_at: getPastDate(5), labels: ['enhancement', 'ui']
  },
];

// Helper functions
function getFutureDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

function getPastDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

function getTodayAt(hour: number, minute: number): string {
  const d = new Date();
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function getTomorrowAt(hour: number, minute: number): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export const mockData = {
  jira: () => JIRA_MOCK_ISSUES,
  slack: () => SLACK_MOCK_MESSAGES,
  teams: () => TEAMS_MOCK_MESSAGES,
  gmail: () => GMAIL_MOCK_MESSAGES,
  outlook: () => OUTLOOK_MOCK_MESSAGES,
  calendar: () => CALENDAR_MOCK_EVENTS,
  github: () => GITHUB_MOCK_ITEMS,
};
