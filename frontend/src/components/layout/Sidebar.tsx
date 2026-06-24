import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, CheckSquare, Link2, BarChart3, Settings, Zap,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/tasks', label: 'Tasks', icon: CheckSquare },
  { path: '/integrations', label: 'Integrations', icon: Link2 },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user, logout } = useAuth();
  const location = useLocation();

  const initials = user?.name
    ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : 'U';

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <Zap size={20} />
          </div>
          <div>
            <div className="sidebar-title">AWCC</div>
            <div className="sidebar-subtitle">AI Work Command Center</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-section-title">Main Menu</span>
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <item.icon size={20} className="sidebar-link-icon" />
              <span>{item.label}</span>
              {item.path === '/tasks' && location.pathname !== '/tasks' && (
                <span className="sidebar-badge" style={{ display: 'none' }}>3</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">{initials}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="sidebar-user-name truncate">{user?.name || 'User'}</div>
              <div className="sidebar-user-email truncate">{user?.email || ''}</div>
            </div>
            <button
              className="btn-icon btn-ghost"
              onClick={logout}
              title="Logout"
              style={{ flexShrink: 0 }}
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </aside>
      <style>{`
        .sidebar-backdrop {
          display: none;
        }
        @media (max-width: 768px) {
          .sidebar-backdrop {
            display: block;
            position: fixed;
            inset: 0;
            background: var(--color-bg-overlay);
            z-index: calc(var(--z-sidebar) - 1);
          }
        }
      `}</style>
    </>
  );
}
