import { useState, useEffect } from 'react';
import {
  CheckSquare, Plus, CalendarDays, AlertCircle,
  Check, X, Loader, ExternalLink, Search,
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

export default function Tasks() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', due_date: '', priority_label: 'medium' });
  const [creating, setCreating] = useState(false);
  const { addToast } = useToast();

  // Duplicates sub-tab states
  const [activeSubTab, setActiveSubTab] = useState<'list' | 'duplicates'>('list');
  const [duplicates, setDuplicates] = useState<any[]>([]);
  const [loadingDuplicates, setLoadingDuplicates] = useState(false);

  const loadDuplicates = async () => {
    setLoadingDuplicates(true);
    try {
      const result = await api.tasks.getDuplicates();
      setDuplicates(result.duplicates || []);
    } catch {
      addToast({ type: 'error', title: 'Failed to load duplicate detections' });
    } finally {
      setLoadingDuplicates(false);
    }
  };

  const handleMerge = async (keepId: string, duplicateId: string) => {
    try {
      await api.tasks.merge(keepId, duplicateId);
      addToast({ type: 'success', title: 'Tasks merged successfully!' });
      loadDuplicates();
      loadTasks();
    } catch {
      addToast({ type: 'error', title: 'Failed to merge tasks' });
    }
  };

  useEffect(() => {
    if (activeSubTab === 'duplicates') {
      loadDuplicates();
    }
  }, [activeSubTab]);

  const loadTasks = async () => {
    try {
      const filters: Record<string, string> = {};
      if (statusFilter) filters.status = statusFilter;
      if (sourceFilter) filters.source = sourceFilter;
      if (priorityFilter) filters.priority = priorityFilter;
      if (searchQuery) filters.search = searchQuery;
      const data = await api.tasks.getAll(filters);
      setTasks(data);
    } catch {
      addToast({ type: 'error', title: 'Failed to load tasks' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTasks(); }, [statusFilter, sourceFilter, priorityFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadTasks();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.title) return;
    setCreating(true);
    try {
      await api.tasks.create(newTask);
      addToast({ type: 'success', title: 'Task created' });
      setShowCreateModal(false);
      setNewTask({ title: '', description: '', due_date: '', priority_label: 'medium' });
      loadTasks();
    } catch {
      addToast({ type: 'error', title: 'Failed to create task' });
    } finally {
      setCreating(false);
    }
  };

  const handleConfirm = async (id: string) => {
    try {
      await api.tasks.confirm(id);
      addToast({ type: 'success', title: 'Task confirmed' });
      loadTasks();
    } catch {
      addToast({ type: 'error', title: 'Failed to confirm task' });
    }
  };

  const handleDismiss = async (id: string) => {
    try {
      await api.tasks.dismiss(id);
      addToast({ type: 'info', title: 'Task dismissed' });
      loadTasks();
    } catch {
      addToast({ type: 'error', title: 'Failed to dismiss task' });
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await api.tasks.update(id, { status });
      addToast({ type: 'success', title: `Task marked as ${status.replace('_', ' ')}` });
      loadTasks();
    } catch {
      addToast({ type: 'error', title: 'Failed to update task' });
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1>Tasks</h1>
        <button className="btn btn-primary" onClick={() => setShowCreateModal(true)} id="create-task-btn">
          <Plus size={18} /> New Task
        </button>
      </div>

      {/* Sub tabs */}
      <div className="settings-tabs" style={{ marginBottom: 'var(--space-6)', borderBottom: '1px solid var(--color-border)' }}>
        <button
          className={`settings-tab ${activeSubTab === 'list' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('list')}
          style={{ padding: 'var(--space-3) var(--space-4)' }}
        >
          Task Checklist
        </button>
        <button
          className={`settings-tab ${activeSubTab === 'duplicates' ? 'active' : ''}`}
          onClick={() => setActiveSubTab('duplicates')}
          style={{ padding: 'var(--space-3) var(--space-4)', position: 'relative' }}
        >
          AI Duplicate Detections
          {duplicates.length > 0 && (
            <span style={{
              marginLeft: '6px',
              padding: '2px 6px',
              background: 'var(--color-warning)',
              color: 'var(--color-text-inverse)',
              borderRadius: 'var(--radius-full)',
              fontSize: '10px',
              fontWeight: 700
            }}>
              {duplicates.length}
            </span>
          )}
        </button>
      </div>

      {activeSubTab === 'list' && (
        <>
          {/* Filters */}
          <div className="filters-bar">
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: 'var(--space-2)', flex: 1, maxWidth: 300 }}>
              <div style={{ position: 'relative', flex: 1 }}>
                <Search size={16} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-tertiary)' }} />
                <input
                  className="input"
                  placeholder="Search tasks..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{ paddingLeft: 'var(--space-8)', width: '100%' }}
                  id="task-search"
                />
              </div>
            </form>

            <select className="filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} id="status-filter">
              <option value="">All Statuses</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="blocked">Blocked</option>
              <option value="done">Done</option>
              <option value="suggested">Suggested</option>
            </select>

            <select className="filter-select" value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} id="source-filter">
              <option value="">All Sources</option>
              <option value="jira">Jira</option>
              <option value="slack">Slack</option>
              <option value="gmail">Gmail</option>
              <option value="calendar">Calendar</option>
              <option value="github">GitHub</option>
              <option value="manual">Manual</option>
            </select>

            <select className="filter-select" value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)} id="priority-filter">
              <option value="">All Priorities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {/* Tasks Table */}
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {[1, 2, 3, 4, 5].map((i) => <div key={i} className="skeleton" style={{ height: 72 }} />)}
            </div>
          ) : tasks.length === 0 ? (
            <div className="empty-state">
              <CheckSquare size={48} className="empty-state-icon" />
              <h3>No tasks found</h3>
              <p>Create a task or connect your integrations to get started.</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Task</th>
                    <th>Source</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Due Date</th>
                    <th>Confidence</th>
                    <th style={{ width: 140 }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {tasks.map((task) => (
                    <tr key={task.id}>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <span className="font-semibold truncate" style={{ maxWidth: 350 }}>{task.title}</span>
                          {task.description && (
                            <span className="text-xs text-tertiary truncate" style={{ maxWidth: 350 }}>
                              {task.description}
                            </span>
                          )}
                        </div>
                      </td>
                      <td><span className={`badge-source ${task.source}`}>{task.source}</span></td>
                      <td><span className={`badge badge-${task.priority_label}`}>{task.priority_label}</span></td>
                      <td>
                        <select
                          className="filter-select"
                          value={task.status}
                          onChange={(e) => handleStatusChange(task.id, e.target.value)}
                          style={{ minWidth: 110 }}
                        >
                          <option value="open">Open</option>
                          <option value="in_progress">In Progress</option>
                          <option value="blocked">Blocked</option>
                          <option value="done">Done</option>
                        </select>
                      </td>
                      <td>
                        <span className={isOverdue(task.due_date) ? 'task-card-due overdue' : 'task-card-due'} style={{ display: 'inline-flex' }}>
                          {isOverdue(task.due_date) && <AlertCircle size={13} />}
                          {!isOverdue(task.due_date) && task.due_date && <CalendarDays size={13} />}
                          {formatDate(task.due_date)}
                        </span>
                      </td>
                      <td>
                        <span className="text-sm">
                          {Math.round(task.confidence_score * 100)}%
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 'var(--space-1)' }}>
                          {!task.is_confirmed && task.status !== 'dismissed' && (
                            <>
                              <button className="btn btn-success btn-sm btn-icon" onClick={() => handleConfirm(task.id)} title="Confirm">
                                <Check size={14} />
                              </button>
                              <button className="btn btn-ghost btn-sm btn-icon" onClick={() => handleDismiss(task.id)} title="Dismiss">
                                <X size={14} />
                              </button>
                            </>
                          )}
                          {task.source_url && (
                            <a href={task.source_url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm btn-icon" title="Open source">
                              <ExternalLink size={14} />
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {activeSubTab === 'duplicates' && (
        <div>
          <p className="text-sm text-secondary" style={{ marginBottom: 'var(--space-5)' }}>
            The AI analyzed overlapping details across tools and identified the following potential duplicates.
          </p>

          {loadingDuplicates ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {[1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 160 }} />)}
            </div>
          ) : duplicates.length === 0 ? (
            <div className="empty-state">
              <CheckSquare size={48} className="empty-state-icon" style={{ color: 'var(--color-success)' }} />
              <h3>No duplicates detected</h3>
              <p>Excellent! Your workspace is clear of overlapping tasks.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
              {duplicates.map((dup, idx) => (
                <div key={idx} className="card animate-fade-in-up" style={{
                  padding: 'var(--space-5)',
                  border: '1px solid var(--color-border)',
                  boxShadow: 'var(--shadow-md)'
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid var(--color-border)',
                    paddingBottom: 'var(--space-3)',
                    marginBottom: 'var(--space-4)'
                  }}>
                    <span style={{
                      fontWeight: 700,
                      color: dup.is_likely_duplicate ? 'var(--color-critical)' : 'var(--color-warning)',
                      fontSize: 'var(--font-size-sm)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}>
                      <span className={`status-dot ${dup.is_likely_duplicate ? 'critical' : 'warning'}`} style={{
                        width: 8, height: 8, borderRadius: '50%',
                        background: dup.is_likely_duplicate ? 'var(--color-critical)' : 'var(--color-warning)'
                      }} />
                      {Math.round(dup.similarity * 100)}% Similarity Match — {dup.is_likely_duplicate ? 'Highly Probable Duplicate' : 'Potential Duplicate'}
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)', position: 'relative' }}>
                    {/* Left: Task A */}
                    <div style={{
                      padding: 'var(--space-4)',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--color-bg-tertiary)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--space-2)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="text-xs text-tertiary font-semibold uppercase">Option A</span>
                        <span className={`badge-source ${dup.task_a.source}`}>{dup.task_a.source}</span>
                      </div>
                      <h4 className="font-semibold" style={{ fontSize: 'var(--font-size-md)' }}>{dup.task_a.title}</h4>
                      <p className="text-xs text-secondary truncate">{dup.task_a.description || 'No description available.'}</p>
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ marginTop: 'auto', alignSelf: 'flex-start' }}
                        onClick={() => handleMerge(dup.task_a.id, dup.task_b.id)}
                      >
                        Keep This & Dismiss Option B
                      </button>
                    </div>

                    {/* Right: Task B */}
                    <div style={{
                      padding: 'var(--space-4)',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--color-bg-tertiary)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 'var(--space-2)'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="text-xs text-tertiary font-semibold uppercase">Option B</span>
                        <span className={`badge-source ${dup.task_b.source}`}>{dup.task_b.source}</span>
                      </div>
                      <h4 className="font-semibold" style={{ fontSize: 'var(--font-size-md)' }}>{dup.task_b.title}</h4>
                      <p className="text-xs text-secondary truncate">{dup.task_b.description || 'No description available.'}</p>
                      <button
                        className="btn btn-secondary btn-sm"
                        style={{ marginTop: 'auto', alignSelf: 'flex-start' }}
                        onClick={() => handleMerge(dup.task_b.id, dup.task_a.id)}
                      >
                        Keep This & Dismiss Option A
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Create Task Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Create New Task</h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowCreateModal(false)}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                <div className="input-group">
                  <label className="input-label">Title *</label>
                  <input
                    className="input"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    placeholder="What needs to be done?"
                    id="new-task-title"
                    autoFocus
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Description</label>
                  <textarea
                    className="input"
                    value={newTask.description}
                    onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                    placeholder="Add details..."
                    rows={3}
                    style={{ resize: 'vertical' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: 'var(--space-4)' }}>
                  <div className="input-group" style={{ flex: 1 }}>
                    <label className="input-label">Due Date</label>
                    <input
                      type="date"
                      className="input"
                      value={newTask.due_date}
                      onChange={(e) => setNewTask({ ...newTask, due_date: e.target.value })}
                    />
                  </div>
                  <div className="input-group" style={{ flex: 1 }}>
                    <label className="input-label">Priority</label>
                    <select
                      className="input"
                      value={newTask.priority_label}
                      onChange={(e) => setNewTask({ ...newTask, priority_label: e.target.value })}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={creating || !newTask.title}>
                  {creating ? <Loader size={16} className="spinner" /> : 'Create Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
