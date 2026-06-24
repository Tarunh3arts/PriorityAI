import { Search, Bell, Sun, Moon, Menu } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface TopBarProps {
  onMenuClick: () => void;
}

export default function TopBar({ onMenuClick }: TopBarProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="topbar">
      <button className="topbar-btn mobile-menu-btn" onClick={onMenuClick}>
        <Menu size={20} />
      </button>

      <div className="topbar-search">
        <Search size={18} className="topbar-search-icon" />
        <input
          type="text"
          className="topbar-search-input"
          placeholder="Search tasks, projects, integrations..."
          id="global-search"
        />
      </div>

      <div className="topbar-actions">
        <button className="topbar-btn" onClick={toggleTheme} title="Toggle theme" id="theme-toggle">
          {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
        </button>
        <button className="topbar-btn" title="Notifications" id="notifications-btn">
          <Bell size={20} />
          <span className="notification-dot" />
        </button>
      </div>

      <style>{`
        .mobile-menu-btn {
          display: none;
        }
        @media (max-width: 768px) {
          .mobile-menu-btn {
            display: flex;
          }
        }
      `}</style>
    </header>
  );
}
