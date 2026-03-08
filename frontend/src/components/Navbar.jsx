import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { RiStickyNoteLine } from 'react-icons/ri';
import { HiOutlineLogout, HiOutlineViewGrid, HiOutlineChartBar, HiOutlineMap, HiOutlineCalendar, HiOutlineViewBoards } from 'react-icons/hi';
import toast from 'react-hot-toast';

const NAV_ITEMS = [
  { path: '/dashboard', icon: HiOutlineViewGrid, label: 'Notes', id: 'nav-notes' },
  { path: '/mindmap', icon: HiOutlineMap, label: 'Mind Map', id: 'nav-mindmap' },
  { path: '/kanban', icon: HiOutlineViewBoards, label: 'Kanban', id: 'nav-kanban' },
  { path: '/calendar', icon: HiOutlineCalendar, label: 'Calendar', id: 'nav-calendar' },
  { path: '/analytics', icon: HiOutlineChartBar, label: 'Analytics', id: 'nav-analytics' },
];

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <RiStickyNoteLine className="navbar-logo" />
        <span className="navbar-title">Smart Notes</span>
      </div>

      <div className="navbar-views">
        {NAV_ITEMS.map(item => (
          <button
            key={item.path}
            id={item.id}
            className={`nav-view-btn ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
            title={item.label}
          >
            <item.icon />
            <span className="nav-view-label">{item.label}</span>
          </button>
        ))}
        {user?.role === 'admin' && (
          <button
            key="/admin"
            id="nav-admin"
            className={`nav-view-btn ${location.pathname === '/admin' ? 'active' : ''}`}
            onClick={() => navigate('/admin')}
            title="Admin Dashboard"
          >
            <HiOutlineViewGrid />
            <span className="nav-view-label">Admin</span>
          </button>
        )}
      </div>

      <div className="navbar-user">
        <div className="user-avatar">
          {user?.name?.charAt(0)?.toUpperCase() || 'U'}
        </div>
        <span className="user-name">{user?.name}</span>
        <button id="logout-btn" className="logout-btn" onClick={handleLogout} title="Logout">
          <HiOutlineLogout />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
