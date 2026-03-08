import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { HiOutlineLogout, HiOutlineShieldCheck } from 'react-icons/hi';
import { RiStickyNoteLine } from 'react-icons/ri';
import { BsGrid, BsDiagram3, BsKanban, BsCalendar3, BsBarChartLine } from 'react-icons/bs';

const NAV_ITEMS = [
  { path: '/dashboard', icon: BsGrid, label: 'All Notes' },
  { path: '/mindmap', icon: BsDiagram3, label: 'Mind Map' },
  { path: '/kanban', icon: BsKanban, label: 'Kanban' },
  { path: '/calendar', icon: BsCalendar3, label: 'Calendar' },
  { path: '/analytics', icon: BsBarChartLine, label: 'Analytics' },
];

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="sidebar-brand">
          <RiStickyNoteLine className="sidebar-logo" />
          <span>Smart Notes</span>
        </div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map(item => (
            <button
              key={item.path}
              className={`sidebar-link ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <item.icon className="sidebar-link-icon" />
              <span>{item.label}</span>
            </button>
          ))}
          
          {user?.role === 'admin' && (
            <button
              className={`sidebar-link ${location.pathname === '/admin' ? 'active' : ''} mt-4 !text-accent hover:!bg-accent/10 border border-transparent hover:border-accent/20`}
              onClick={() => navigate('/admin')}
            >
              <HiOutlineShieldCheck className="sidebar-link-icon" />
              <span>Admin Portal</span>
            </button>
          )}
        </nav>
      </div>
      <div className="sidebar-bottom">
        <div className="sidebar-user">
          <div className="sidebar-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="sidebar-user-info">
            <span className="sidebar-user-name">{user?.name}</span>
            <span className="sidebar-user-email">{user?.email?.split('@')[0]}</span>
          </div>
        </div>
        <button className="sidebar-logout" onClick={handleLogout} title="Sign out">
          <HiOutlineLogout />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
