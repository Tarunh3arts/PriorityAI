import { useState, useEffect } from 'react';
import { RefreshCw, Loader, Check, X } from 'lucide-react';
import { api } from '../api/client';
import { useToast } from '../context/ToastContext';

const PROVIDERS = [
  { id: 'jira', name: 'Jira', desc: 'Track issues, sprints, and project boards', icon: '📋' },
  { id: 'slack', name: 'Slack', desc: 'Messages, mentions, and threaded conversations', icon: '💬' },
  { id: 'teams', name: 'MS Teams', desc: 'Chats, meetings, and team channels', icon: '👥' },
  { id: 'gmail', name: 'Gmail', desc: 'Emails, follow-ups, and flagged items', icon: '📧' },
  { id: 'outlook', name: 'Outlook', desc: 'Email and calendar from Microsoft 365', icon: '📬' },
  { id: 'calendar', name: 'Calendar', desc: 'Meetings, deadlines, and events', icon: '📅' },
  { id: 'github', name: 'GitHub', desc: 'Issues, pull requests, and code reviews', icon: '🐙' },
  { id: 'confluence', name: 'Confluence', desc: 'Sync wiki pages as tasks', icon: '📘' },
  { id: 'notion', name: 'Notion', desc: 'Pull databases & tasks', icon: '📝' },
  { id: 'zoom', name: 'Zoom', desc: 'Import recorded meetings', icon: '📹' },
  { id: 'google-meet', name: 'Google Meet', desc: 'Sync scheduled calls', icon: '🎙️' },
  { id: 'gitlab', name: 'GitLab', desc: 'Link merge requests', icon: '🦊' },
  { id: 'bitbucket', name: 'Bitbucket', desc: 'Track pull requests', icon: '🪣' },
];

export default function Integrations() {
  const [statuses, setStatuses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const { addToast } = useToast();

  const loadStatuses = async () => {
    try {
      const data = await api.integrations.getStatus();
      setStatuses(data);
    } catch {
      addToast({ type: 'error', title: 'Failed to load integrations' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadStatuses(); }, []);

  const handleConnect = async (provider: string) => {
    setActionLoading(provider);

    try {
      const token = localStorage.getItem('awcc_token');
      let userId = '';
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        userId = payload.userId || payload.id;
      }

      if (!userId) {
        throw new Error('User not authenticated');
      }

      // Hardcoded backend URL for demo
      const authUrl = `http://localhost:4000/api/integrations/auth/${provider}?userId=${userId}`;
      const width = 600;
      const height = 700;
      const left = window.screen.width / 2 - width / 2;
      const top = window.screen.height / 2 - height / 2;
      
      const popup = window.open(
        authUrl,
        'OAuth Login',
        `width=${width},height=${height},left=${left},top=${top}`
      );

      const messageListener = (event: MessageEvent) => {
        if (event.data?.type === 'oauth_success' && event.data?.provider === provider) {
          addToast({ type: 'success', title: `${provider} connected!`, message: 'You can now sync tasks from this source.' });
          loadStatuses();
          setActionLoading(null);
          window.removeEventListener('message', messageListener);
        }
      };
      
      window.addEventListener('message', messageListener);

      const timer = setInterval(() => {
        if (popup?.closed) {
          clearInterval(timer);
          setActionLoading(null);
          window.removeEventListener('message', messageListener);
        }
      }, 500);
    } catch (err: any) {
      addToast({ type: 'error', title: 'Connection failed', message: err.message });
      setActionLoading(null);
    }
  };

  const handleDisconnect = async (provider: string) => {
    setActionLoading(provider);
    try {
      await api.integrations.disconnect(provider);
      addToast({ type: 'info', title: `${provider} disconnected` });
      loadStatuses();
    } catch (err: any) {
      addToast({ type: 'error', title: 'Disconnect failed', message: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const handleSync = async (provider: string) => {
    setActionLoading(`sync-${provider}`);
    try {
      const result = await api.sync.runProvider(provider);
      addToast({
        type: 'success',
        title: `Synced ${provider}`,
        message: `${result.created} new tasks, ${result.skipped} skipped`,
      });
    } catch {
      addToast({ type: 'error', title: `Failed to sync ${provider}` });
    } finally {
      setActionLoading(null);
    }
  };

  const getStatus = (providerId: string) => {
    return statuses.find((s) => s.provider === providerId);
  };

  if (loading) {
    return (
      <div>
        <div className="page-header"><h1>Integrations</h1></div>
        <div className="integrations-grid">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => <div key={i} className="skeleton" style={{ height: 200 }} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h1>Integrations</h1>
          <p style={{ marginTop: 'var(--space-1)' }}>Connect your tools to aggregate tasks automatically</p>
        </div>
      </div>

      <div className="integrations-grid">
        {PROVIDERS.map((provider, index) => {
          const status = getStatus(provider.id);
          const isConnected = status?.status === 'active';
          const isLoading = actionLoading === provider.id || actionLoading === `sync-${provider.id}`;

          return (
            <div
              key={provider.id}
              className="integration-card animate-fade-in-up"
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <div className="integration-card-header">
                <div className={`integration-icon ${provider.id}`}>
                  <span style={{ fontSize: '24px' }}>{provider.icon}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: 'var(--font-size-md)', marginBottom: 2 }}>{provider.name}</h3>
                  <div className="integration-status">
                    <span className={`status-dot ${isConnected ? 'active' : 'disconnected'}`} />
                    <span className="text-sm text-tertiary">
                      {isConnected ? 'Connected' : 'Not connected'}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-sm" style={{ color: 'var(--color-text-tertiary)' }}>{provider.desc}</p>

              {status?.last_synced_at && (
                <p className="text-xs text-tertiary">
                  Last synced: {new Date(status.last_synced_at).toLocaleString()}
                </p>
              )}

              <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'auto' }}>
                {isConnected ? (
                  <>
                    <button
                      className="btn btn-secondary btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => handleSync(provider.id)}
                      disabled={isLoading}
                    >
                      {isLoading ? <Loader size={14} className="spinner" /> : <RefreshCw size={14} />}
                      Sync Now
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleDisconnect(provider.id)}
                      disabled={isLoading}
                      title="Disconnect"
                    >
                      <X size={16} />
                    </button>
                  </>
                ) : (
                  <button
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => handleConnect(provider.id)}
                    disabled={isLoading}
                  >
                    {isLoading ? <Loader size={14} className="spinner" /> : <Check size={14} />}
                    Connect
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
