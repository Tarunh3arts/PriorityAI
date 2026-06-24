import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { User, Palette, Bell, Brain } from 'lucide-react';

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'ai', label: 'AI Preferences', icon: Brain },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <h1>Settings</h1>
      </div>

      <div className="settings-layout">
        <div className="settings-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`settings-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <tab.icon size={16} style={{ display: 'inline', marginRight: 8, verticalAlign: 'text-bottom' }} />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="settings-content">
          {activeTab === 'profile' && (
            <div>
              <h3 style={{ marginBottom: 'var(--space-6)' }}>Profile Settings</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
                <div className="input-group">
                  <label className="input-label">Full Name</label>
                  <input className="input" defaultValue={user?.name || ''} id="settings-name" />
                </div>
                <div className="input-group">
                  <label className="input-label">Email</label>
                  <input className="input" defaultValue={user?.email || ''} disabled style={{ opacity: 0.6 }} />
                  <span className="text-xs text-tertiary">Email cannot be changed</span>
                </div>
                <div className="input-group">
                  <label className="input-label">Role</label>
                  <input className="input" defaultValue={user?.role || 'user'} disabled style={{ opacity: 0.6 }} />
                </div>
                <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Save Changes</button>
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div>
              <h3 style={{ marginBottom: 'var(--space-6)' }}>Appearance</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <div className="font-semibold">Theme</div>
                    <p className="text-sm text-tertiary">Choose between light and dark mode</p>
                  </div>
                  <button className="btn btn-secondary" onClick={toggleTheme}>
                    {theme === 'light' ? '🌙 Dark Mode' : '☀️ Light Mode'}
                  </button>
                </div>
                <div style={{ padding: 'var(--space-4)', background: 'var(--color-bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                  <p className="text-sm">Current theme: <strong>{theme}</strong></p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div>
              <h3 style={{ marginBottom: 'var(--space-6)' }}>Notification Preferences</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
                {[
                  { label: 'Overdue task alerts', desc: 'Get notified when tasks pass their due date', defaultChecked: true },
                  { label: 'Priority changes', desc: 'Notified when AI re-prioritizes a task', defaultChecked: true },
                  { label: 'Daily brief', desc: 'Receive a daily summary of your priorities', defaultChecked: true },
                  { label: 'New task suggestions', desc: 'Alert when AI discovers hidden tasks', defaultChecked: false },
                ].map((pref, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <div className="font-semibold">{pref.label}</div>
                      <p className="text-sm text-tertiary">{pref.desc}</p>
                    </div>
                    <label style={{ position: 'relative', display: 'inline-block', width: 44, height: 24 }}>
                      <input type="checkbox" defaultChecked={pref.defaultChecked} style={{ opacity: 0, width: 0, height: 0 }} />
                      <span style={{
                        position: 'absolute', cursor: 'pointer', inset: 0,
                        background: pref.defaultChecked ? 'var(--color-accent)' : 'var(--color-border)',
                        borderRadius: 'var(--radius-full)', transition: 'var(--transition-fast)',
                      }}>
                        <span style={{
                          position: 'absolute', left: pref.defaultChecked ? 22 : 2, top: 2,
                          width: 20, height: 20, background: 'white', borderRadius: '50%',
                          transition: 'var(--transition-fast)', boxShadow: 'var(--shadow-sm)',
                        }} />
                      </span>
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'ai' && (
            <div>
              <h3 style={{ marginBottom: 'var(--space-6)' }}>AI Preferences</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
                <div className="input-group">
                  <label className="input-label">Task Extraction Sensitivity</label>
                  <select className="input" defaultValue="balanced">
                    <option value="conservative">Conservative — Only high confidence tasks</option>
                    <option value="balanced">Balanced — Moderate confidence threshold</option>
                    <option value="aggressive">Aggressive — Extract all possible tasks</option>
                  </select>
                  <span className="text-xs text-tertiary">
                    Controls how aggressively the AI extracts tasks from messages and emails
                  </span>
                </div>
                <div className="input-group">
                  <label className="input-label">Priority Weight: Deadline</label>
                  <input type="range" min="0" max="100" defaultValue="25" className="input" style={{ padding: 0 }} />
                </div>
                <div className="input-group">
                  <label className="input-label">Priority Weight: Source Importance</label>
                  <input type="range" min="0" max="100" defaultValue="15" className="input" style={{ padding: 0 }} />
                </div>
                <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Save Preferences</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
