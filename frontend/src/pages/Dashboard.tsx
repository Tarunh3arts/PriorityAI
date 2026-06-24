import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckSquare, Clock, AlertTriangle, TrendingUp,
  ArrowRight, RefreshCw, Loader, CalendarDays,
  AlertCircle, Zap, ExternalLink,
} from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';

function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  const now = new Date();
  const diff = d.getTime() - now.getTime();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));

  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function isOverdue(dateStr: string | null | undefined): boolean {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date();
}

export default function Dashboard() {
  const [brief, setBrief] = useState<any>(null);
  const [overview, setOverview] = useState<any>(null);
  const [todayTasks, setTodayTasks] = useState<any[]>([]);
  const [overdueTasks, setOverdueTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const { addToast } = useToast();
  const navigate = useNavigate();

  // Sandbox states
  const [sandboxText, setSandboxText] = useState('');
  const [sandboxExtract, setSandboxExtract] = useState<any>(null);
  const [extractingSandbox, setExtractingSandbox] = useState(false);
  const [savingSandbox, setSavingSandbox] = useState(false);

  const handleExtractSandbox = async () => {
    if (!sandboxText.trim()) return;
    setExtractingSandbox(true);
    try {
      const result = await api.tasks.extractSandbox(sandboxText);
      setSandboxExtract(result);
      addToast({ type: 'success', title: 'Task details extracted!' });
    } catch {
      addToast({ type: 'error', title: 'AI Extraction failed' });
    } finally {
      setExtractingSandbox(false);
    }
  };

  const handleSaveSandbox = async () => {
    if (!sandboxExtract) return;
    setSavingSandbox(true);
    try {
      await api.tasks.create({
        title: sandboxExtract.title,
        description: `Extracted from text sandbox:\n"${sandboxText}"`,
        due_date: sandboxExtract.due_date || undefined,
        priority_label: sandboxExtract.urgency || 'medium',
      });
      addToast({ type: 'success', title: 'Task created and added to list!' });
      setSandboxText('');
      setSandboxExtract(null);
      loadData();
    } catch {
      addToast({ type: 'error', title: 'Failed to create task' });
    } finally {
      setSavingSandbox(false);
    }
  };

  const loadData = async () => {
    try {
      const [briefData, overviewData, todayData, overdueData] = await Promise.all([
        api.brief.daily().catch(() => null),
        api.analytics.overview().catch(() => null),
        api.tasks.getToday().catch(() => []),
        api.tasks.getOverdue().catch(() => []),
      ]);
      setBrief(briefData);
      setOverview(overviewData);
      setTodayTasks(todayData);
      setOverdueTasks(overdueData);
    } catch {
      addToast({ type: 'error', title: 'Failed to load dashboard data' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleSync = async () => {
    setSyncing(true);
    try {
      const results = await api.sync.run();
      const totalCreated = results.reduce((sum: number, r: any) => sum + (r.created || 0), 0);
      addToast({
        type: 'success',
        title: 'Sync complete',
        message: `${totalCreated} new tasks imported`,
      });
      loadData();
    } catch {
      addToast({ type: 'error', title: 'Sync failed' });
    } finally {
      setSyncing(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-grid">
        <div className="stats-grid">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton skeleton-card" />
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 'var(--space-6)' }}>
          <div className="skeleton" style={{ height: 400 }} />
          <div className="skeleton" style={{ height: 400 }} />
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-grid animate-fade-in">
      {/* Daily Brief */}
      {brief && (
        <div className="brief-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="brief-greeting">{brief.greeting}</div>
              <p className="brief-summary">{brief.summary}</p>
            </div>
            <button
              className="btn btn-secondary btn-sm"
              onClick={handleSync}
              disabled={syncing}
            >
              {syncing ? <Loader size={14} className="spinner" /> : <RefreshCw size={14} />}
              {syncing ? 'Syncing...' : 'Sync All'}
            </button>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stats-card animate-fade-in-up stagger-1">
          <div className="stats-card-icon blue"><CheckSquare size={22} /></div>
          <div className="stats-card-content">
            <div className="stats-card-label">Total Tasks</div>
            <div className="stats-card-value">{overview?.total_tasks || 0}</div>
          </div>
        </div>
        <div className="stats-card animate-fade-in-up stagger-2">
          <div className="stats-card-icon purple"><TrendingUp size={22} /></div>
          <div className="stats-card-content">
            <div className="stats-card-label">In Progress</div>
            <div className="stats-card-value">{overview?.in_progress_tasks || 0}</div>
          </div>
        </div>
        <div className="stats-card animate-fade-in-up stagger-3">
          <div className="stats-card-icon green"><Zap size={22} /></div>
          <div className="stats-card-content">
            <div className="stats-card-label">Completion Rate</div>
            <div className="stats-card-value">{overview?.completion_rate || 0}%</div>
          </div>
        </div>
        <div className="stats-card animate-fade-in-up stagger-4">
          <div className="stats-card-icon red"><AlertTriangle size={22} /></div>
          <div className="stats-card-content">
            <div className="stats-card-label">Overdue</div>
            <div className="stats-card-value">{overview?.overdue_tasks || 0}</div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="dashboard-main">
        {/* Left — Priority Tasks */}
        <div className="dashboard-section animate-fade-in-up stagger-5">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Today's Priorities</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => navigate('/tasks')}>
                View All <ArrowRight size={14} />
              </button>
            </div>

            {todayTasks.length === 0 ? (
              <div className="empty-state" style={{ padding: 'var(--space-8) 0' }}>
                <CheckSquare size={40} className="empty-state-icon" />
                <h3>No priority tasks</h3>
                <p>Connect your integrations and sync to see tasks here.</p>
              </div>
            ) : (
              <div className="task-list">
                {todayTasks.map((task, i) => (
                  <div
                    key={task.id}
                    className={`task-card animate-fade-in-up stagger-${i + 1}`}
                    onClick={() => navigate('/tasks')}
                  >
                    <div className="task-card-header">
                      <div className="task-card-title">{task.title}</div>
                      <span className={`badge badge-${task.priority_label}`}>
                        {task.priority_label}
                      </span>
                    </div>
                    <div className="task-card-meta">
                      <span className={`badge-source ${task.source}`}>{task.source}</span>
                      <span className={`task-card-due ${isOverdue(task.due_date) ? 'overdue' : ''}`}>
                        <CalendarDays size={13} />
                        {formatDate(task.due_date)}
                      </span>
                      {!task.is_confirmed && (
                        <span className="badge badge-suggested">AI Suggested</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Overdue Section */}
          {overdueTasks.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title" style={{ color: 'var(--color-error)' }}>
                  <Clock size={18} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'text-bottom' }} />
                  Overdue Tasks ({overdueTasks.length})
                </h3>
              </div>
              <div className="task-list">
                {overdueTasks.slice(0, 5).map((task) => (
                  <div key={task.id} className="task-card" onClick={() => navigate('/tasks')}>
                    <div className="task-card-header">
                      <div className="task-card-title">{task.title}</div>
                      <span className="badge badge-critical">overdue</span>
                    </div>
                    <div className="task-card-meta">
                      <span className={`badge-source ${task.source}`}>{task.source}</span>
                      <span className="task-card-due overdue">
                        <AlertCircle size={13} />
                        {formatDate(task.due_date)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AI Task Extraction Sandbox */}
          <div className="card" style={{ marginTop: 'var(--space-6)' }}>
            <div className="card-header">
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Zap size={18} style={{ color: 'var(--color-warning)' }} />
                AI Task Extraction Sandbox
              </h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <p className="text-sm text-tertiary">
                Paste raw unstructured message/email text here to let the AI automatically extract actionable tasks.
              </p>
              <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                <textarea
                  className="input"
                  rows={2}
                  placeholder="e.g., Sarah Chen: Please deploy the backend auth service by next Friday Mike."
                  value={sandboxText}
                  onChange={(e) => setSandboxText(e.target.value)}
                  style={{ flex: 1, resize: 'none' }}
                />
                <button
                  className="btn btn-primary"
                  onClick={handleExtractSandbox}
                  disabled={extractingSandbox || !sandboxText.trim()}
                  style={{ alignSelf: 'stretch' }}
                >
                  {extractingSandbox ? <Loader size={16} className="spinner" /> : 'Extract'}
                </button>
              </div>

              {sandboxExtract && (
                <div className="sandbox-result-panel animate-scale-in" style={{
                  padding: 'var(--space-4)',
                  borderRadius: 'var(--radius-md)',
                  background: 'var(--color-bg-tertiary)',
                  border: '1px dashed var(--color-border)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-3)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="text-xs font-semibold text-tertiary uppercase">Extracted Details</span>
                    <span className="badge badge-success">Confidence: {Math.round(sandboxExtract.confidence_score * 100)}%</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                    <div className="font-semibold">{sandboxExtract.title}</div>
                    <div className="text-xs text-tertiary">
                      {sandboxExtract.due_date ? `📅 Due Date: ${sandboxExtract.due_date}` : '📅 No due date detected'}
                    </div>
                    <div className="text-xs text-tertiary">
                      👤 Assignee: @{sandboxExtract.assignee || 'unassigned'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--space-2)' }}>
                    <span className={`badge badge-${sandboxExtract.urgency}`}>
                      Urgency: {sandboxExtract.urgency}
                    </span>
                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => setSandboxExtract(null)}>Dismiss</button>
                      <button className="btn btn-success btn-sm" onClick={handleSaveSandbox} disabled={savingSandbox}>
                        {savingSandbox ? <Loader size={12} className="spinner" /> : 'Confirm & Add Task'}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar — Alerts & Sources */}
        <div className="dashboard-section animate-fade-in-up stagger-6" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          {/* AI Portfolio Risk dial */}
          <div className="card" style={{
            background: 'var(--gradient-card)',
            border: '1px solid var(--color-border)',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <div className="card-header">
              <h3 className="card-title">AI Workload & Risk Level</h3>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-5)', padding: 'var(--space-2) 0' }}>
              <div style={{ position: 'relative', width: 80, height: 80, flexShrink: 0 }}>
                {/* SVG circular progress indicator */}
                <svg width="80" height="80" viewBox="0 0 80 80">
                  <circle cx="40" cy="40" r="34" stroke="var(--color-border)" strokeWidth="6" fill="transparent" />
                  <circle
                    cx="40" cy="40" r="34"
                    stroke={`var(--color-${brief?.overall_risk_level || 'low'})`}
                    strokeWidth="6"
                    fill="transparent"
                    strokeDasharray="213.6"
                    strokeDashoffset={213.6 - (213.6 * (brief?.overall_risk_score || 0.2))}
                    strokeLinecap="round"
                    style={{
                      transform: 'rotate(-90deg)',
                      transformOrigin: '50% 50%',
                      transition: 'stroke-dashoffset var(--transition-slow)'
                    }}
                  />
                </svg>
                <div style={{
                  position: 'absolute', inset: 0,
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
                }}>
                  <span style={{ fontSize: 'var(--font-size-lg)', fontWeight: 700 }}>
                    {Math.round((brief?.overall_risk_score || 0.2) * 100)}%
                  </span>
                </div>
              </div>
              <div>
                <div style={{
                  textTransform: 'capitalize',
                  fontWeight: 700,
                  fontSize: 'var(--font-size-md)',
                  color: `var(--color-${brief?.overall_risk_level || 'low'})`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <span className={`status-dot ${brief?.overall_risk_level || 'low'}`} style={{
                    width: 8,
                    height: 8,
                    boxShadow: `0 0 8px var(--color-${brief?.overall_risk_level || 'low'})`,
                    animation: 'pulse 2s infinite'
                  }} />
                  {brief?.overall_risk_level || 'Low'} Risk
                </div>
                <p className="text-sm text-secondary" style={{ marginTop: 'var(--space-1)' }}>
                  {brief?.overall_risk_level === 'critical' ? 'Extreme workload & overdue items. Action needed.' :
                   brief?.overall_risk_level === 'warning' ? 'Moderate workload overload. Review task distribution.' :
                   'Your task portfolio is healthy. Keep it up!'}
                </p>
              </div>
            </div>
          </div>

          {/* Risk Alerts */}
          {brief?.risk_alerts && brief.risk_alerts.length > 0 && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Risk Alerts</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {brief.risk_alerts.map((alert: any, i: number) => (
                  <div key={i} className={`risk-alert ${alert.severity}`}>
                    <AlertTriangle size={16} />
                    <span>{alert.message}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tasks by Source */}
          {overview?.tasks_by_source && Object.keys(overview.tasks_by_source).length > 0 && (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title">Tasks by Source</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {Object.entries(overview.tasks_by_source).map(([source, count]) => (
                  <div key={source} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: 'var(--space-3)', borderRadius: 'var(--radius-md)',
                    background: 'var(--color-bg-tertiary)',
                  }}>
                    <span className={`badge-source ${source}`}>{source}</span>
                    <span style={{ fontWeight: 600 }}>{count as number}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Quick Actions</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              <button className="btn btn-secondary w-full" onClick={() => navigate('/integrations')} style={{ justifyContent: 'flex-start' }}>
                <ExternalLink size={16} /> Connect Integrations
              </button>
              <button className="btn btn-secondary w-full" onClick={handleSync} disabled={syncing} style={{ justifyContent: 'flex-start' }}>
                <RefreshCw size={16} /> {syncing ? 'Syncing...' : 'Sync All Sources'}
              </button>
              <button className="btn btn-secondary w-full" onClick={() => navigate('/analytics')} style={{ justifyContent: 'flex-start' }}>
                <TrendingUp size={16} /> View Analytics
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
