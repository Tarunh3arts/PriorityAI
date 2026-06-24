import { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { api } from '../api/client';
import { Loader } from 'lucide-react';
import { useToast } from '../context/ToastContext';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#6366f1', '#ec4899', '#14b8a6'];

export default function Analytics() {
  const [overview, setOverview] = useState<any>(null);
  const [productivity, setProductivity] = useState<any[]>([]);
  const [workload, setWorkload] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  // Team Analytics states
  const [isManagerView, setIsManagerView] = useState(false);
  const [teamAnalytics, setTeamAnalytics] = useState<any>(null);
  const [loadingTeam, setLoadingTeam] = useState(false);

  const loadTeamData = async () => {
    setLoadingTeam(true);
    try {
      const data = await api.analytics.team();
      setTeamAnalytics(data);
    } catch {
      addToast({ type: 'error', title: 'Failed to load team analytics' });
    } finally {
      setIsManagerView(true);
      setLoadingTeam(false);
    }
  };

  useEffect(() => {
    Promise.all([
      api.analytics.overview(),
      api.analytics.productivity(),
      api.analytics.workload(),
    ])
      .then(([ov, prod, wl]) => {
        setOverview(ov);
        setProductivity(prod);
        setWorkload(wl);
      })
      .catch(() => addToast({ type: 'error', title: 'Failed to load analytics' }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div>
        <div className="page-header"><h1>Analytics</h1></div>
        <div className="analytics-grid">
          {[1, 2, 3, 4].map((i) => <div key={i} className="skeleton" style={{ height: 350 }} />)}
        </div>
      </div>
    );
  }

  const priorityData = overview?.tasks_by_priority
    ? Object.entries(overview.tasks_by_priority).map(([name, value]) => ({ name, value }))
    : [];

  const sourceData = overview?.tasks_by_source
    ? Object.entries(overview.tasks_by_source).map(([name, value]) => ({ name, value }))
    : [];

  const tooltipStyle = {
    backgroundColor: 'var(--color-bg-elevated)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-md)',
    fontSize: 'var(--font-size-sm)',
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Analytics</h1>
        <div className="settings-tabs" style={{ margin: 0, border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', padding: 2, display: 'inline-flex' }}>
          <button
            className={`settings-tab ${!isManagerView ? 'active' : ''}`}
            onClick={() => setIsManagerView(false)}
            style={{ padding: 'var(--space-1) var(--space-4)', borderRadius: 'var(--radius-sm)', fontSize: 'var(--font-size-sm)', margin: 0 }}
          >
            Personal Performance
          </button>
          <button
            className={`settings-tab ${isManagerView ? 'active' : ''}`}
            onClick={() => {
              if (!teamAnalytics) {
                loadTeamData();
              } else {
                setIsManagerView(true);
              }
            }}
            style={{ padding: 'var(--space-1) var(--space-4)', borderRadius: 'var(--radius-sm)', fontSize: 'var(--font-size-sm)', margin: 0 }}
          >
            {loadingTeam && <Loader size={12} className="spinner" style={{ marginRight: 6 }} />}
            Manager Team View
          </button>
        </div>
      </div>

      {!isManagerView && (
        <>
          {/* Summary Stats */}
          <div className="stats-grid mb-6">
            <div className="stats-card animate-fade-in-up stagger-1">
              <div className="stats-card-content">
                <div className="stats-card-label">Total Tasks</div>
                <div className="stats-card-value">{overview?.total_tasks || 0}</div>
              </div>
            </div>
            <div className="stats-card animate-fade-in-up stagger-2">
              <div className="stats-card-content">
                <div className="stats-card-label">Completed</div>
                <div className="stats-card-value" style={{ color: 'var(--color-success)' }}>{overview?.completed_tasks || 0}</div>
              </div>
            </div>
            <div className="stats-card animate-fade-in-up stagger-3">
              <div className="stats-card-content">
                <div className="stats-card-label">Completion Rate</div>
                <div className="stats-card-value">{overview?.completion_rate || 0}%</div>
              </div>
            </div>
            <div className="stats-card animate-fade-in-up stagger-4">
              <div className="stats-card-content">
                <div className="stats-card-label">High Priority</div>
                <div className="stats-card-value" style={{ color: 'var(--color-error)' }}>{overview?.high_priority_tasks || 0}</div>
              </div>
            </div>
          </div>

          <div className="analytics-grid animate-fade-in-up stagger-5">
            {/* Productivity Trend */}
            <div className="chart-card">
              <h3>Productivity Trend (7 Days)</h3>
              {productivity.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={productivity}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(val) => new Date(val).toLocaleDateString('en-US', { weekday: 'short' })}
                      fontSize={12}
                      stroke="var(--color-text-tertiary)"
                    />
                    <YAxis fontSize={12} stroke="var(--color-text-tertiary)" />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                    <Line type="monotone" dataKey="completed" stroke="#10b981" strokeWidth={2} name="Completed" dot={{ fill: '#10b981' }} />
                    <Line type="monotone" dataKey="received" stroke="#3b82f6" strokeWidth={2} name="Received" dot={{ fill: '#3b82f6' }} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state" style={{ padding: 'var(--space-10) 0' }}>
                  <p>No productivity data yet. Start completing tasks!</p>
                </div>
              )}
            </div>

            {/* Workload by Source */}
            <div className="chart-card">
              <h3>Workload by Source</h3>
              {workload.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={workload}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="source" fontSize={12} stroke="var(--color-text-tertiary)" />
                    <YAxis fontSize={12} stroke="var(--color-text-tertiary)" />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} name="Tasks">
                      {workload.map((_entry, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state" style={{ padding: 'var(--space-10) 0' }}>
                  <p>No workload data. Sync your integrations first.</p>
                </div>
              )}
            </div>

            {/* Priority Distribution */}
            <div className="chart-card">
              <h3>Priority Distribution</h3>
              {priorityData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={priorityData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={4}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                      fontSize={12}
                    >
                      {priorityData.map((_entry, index) => {
                        const priorityColors: Record<string, string> = {
                          critical: '#ef4444', high: '#f97316', medium: '#eab308', low: '#22c55e',
                        };
                        return <Cell key={index} fill={priorityColors[_entry.name as string] || COLORS[index]} />;
                      })}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state" style={{ padding: 'var(--space-10) 0' }}>
                  <p>No priority data available.</p>
                </div>
              )}
            </div>

            {/* Source Distribution */}
            <div className="chart-card">
              <h3>Tasks by Source</h3>
              {sourceData.length > 0 ? (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={sourceData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={4}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                      fontSize={12}
                    >
                      {sourceData.map((_entry, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="empty-state" style={{ padding: 'var(--space-10) 0' }}>
                  <p>No source data available.</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {isManagerView && teamAnalytics && (
        <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', marginTop: 'var(--space-4)' }}>
          {/* Team Summary Stats */}
          <div className="stats-grid animate-fade-in-up stagger-1">
            <div className="stats-card">
              <div className="stats-card-content">
                <div className="stats-card-label">Total Team Active Tasks</div>
                <div className="stats-card-value">{teamAnalytics.total_team_tasks || 0}</div>
              </div>
            </div>
            <div className="stats-card">
              <div className="stats-card-content">
                <div className="stats-card-label">Avg Completion Rate</div>
                <div className="stats-card-value" style={{ color: 'var(--color-success)' }}>{teamAnalytics.aggregate_completion_rate || 0}%</div>
              </div>
            </div>
            <div className="stats-card">
              <div className="stats-card-content">
                <div className="stats-card-label">Team Size</div>
                <div className="stats-card-value">4 members</div>
              </div>
            </div>
            <div className="stats-card">
              <div className="stats-card-content">
                <div className="stats-card-label">Active Team Risks</div>
                <div className="stats-card-value" style={{ color: 'var(--color-critical)' }}>2 Alerts</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 'var(--space-6)' }}>
            {/* Team Members List */}
            <div className="card animate-fade-in-up stagger-2">
              <div className="card-header">
                <h3 className="card-title">Employee Performance & Workload</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                {teamAnalytics.team_members.map((member: any) => (
                  <div key={member.name} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-4)',
                    padding: 'var(--space-4)',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--color-bg-tertiary)',
                    border: '1px solid var(--color-border)',
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'all var(--transition-fast)'
                  }} className="team-member-row">
                    <div className="sidebar-avatar" style={{
                      background: 'var(--gradient-primary)',
                      width: 44,
                      height: 44,
                      fontSize: 'var(--font-size-md)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700
                    }}>
                      {member.avatar}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div className="font-semibold" style={{ fontSize: 'var(--font-size-md)' }}>{member.name}</div>
                      <div className="text-xs text-tertiary">{member.role}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div className="text-sm font-semibold" style={{ marginBottom: 2 }}>
                        {member.active_tasks} Active / {member.completed_tasks} Completed
                      </div>
                      <span className={`badge badge-${member.risk_level === 'critical' ? 'critical' : member.risk_level === 'warning' ? 'warning' : 'success'}`}>
                        {member.risk_message}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Team Alerts Sidebar */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }} className="animate-fade-in-up stagger-3">
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title" style={{ color: 'var(--color-critical)' }}>Team Risk Alerts</h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                  {teamAnalytics.team_risk_alerts.map((alert: any, idx: number) => (
                    <div key={idx} className={`risk-alert ${alert.severity}`} style={{ padding: 'var(--space-3)' }}>
                      <span style={{ fontWeight: 700 }}>{alert.member}:</span> {alert.message}
                    </div>
                  ))}
                </div>
              </div>

              {/* Workload Distribution Chart */}
              <div className="card">
                <div className="card-header">
                  <h3 className="card-title">Task Load Distribution</h3>
                </div>
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={teamAnalytics.team_members}>
                    <XAxis dataKey="avatar" fontSize={11} stroke="var(--color-text-tertiary)" />
                    <YAxis fontSize={11} stroke="var(--color-text-tertiary)" />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="active_tasks" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Active Tasks">
                      {teamAnalytics.team_members.map((_entry: any, index: number) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
