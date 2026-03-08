import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { HiOutlineUserGroup, HiOutlineTrash, HiOutlineMail, HiOutlineDocumentText, HiOutlineGlobeAlt, HiOutlineChartBar, HiOutlineEye } from 'react-icons/hi';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('users'); // 'users', 'activity', 'publicNotes'
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [publicNotes, setPublicNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user: currentUser } = useAuth();

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'users') {
        const res = await API.get('/admin/users');
        setUsers(res.data);
      } else if (activeTab === 'activity') {
        const res = await API.get('/admin/stats');
        setStats(res.data);
      } else if (activeTab === 'publicNotes') {
        const res = await API.get('/admin/public-notes');
        setPublicNotes(res.data);
      }
    } catch (error) {
      toast.error(`Failed to fetch ${activeTab} data`);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (id, name) => {
    if (id === currentUser._id) {
      toast.error('You cannot delete your own admin account');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete ${name} and all their notes? This action cannot be undone.`)) return;

    try {
      await API.delete(`/admin/users/${id}`);
      toast.success('User deleted successfully');
      setUsers(users.filter(u => u._id !== id));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete user');
    }
  };

  const handleDeleteNote = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete the public note "${title}"? This action cannot be undone.`)) return;

    try {
      await API.delete(`/notes/${id}`);
      toast.success('Note deleted successfully');
      setPublicNotes(publicNotes.filter(n => n._id !== id));
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete note');
    }
  };

  return (
    <div>
      <div className="admin-header" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '20px', marginBottom: '20px' }}>
        <div>
          <h1 className="admin-title">Admin Dashboard</h1>
          <p className="admin-subtitle">Manage users, view system activity, and monitor public notes.</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '20px', marginBottom: '20px', borderBottom: '1px solid var(--border)' }}>
        <button 
          onClick={() => setActiveTab('users')}
          style={{ padding: '10px 20px', background: 'none', border: 'none', borderBottom: activeTab === 'users' ? '2px solid var(--primary)' : '2px solid transparent', color: activeTab === 'users' ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: activeTab === 'users' ? '600' : '400', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s' }}
        >
          <HiOutlineUserGroup size={20} /> Users
        </button>
        <button 
          onClick={() => setActiveTab('activity')}
          style={{ padding: '10px 20px', background: 'none', border: 'none', borderBottom: activeTab === 'activity' ? '2px solid var(--primary)' : '2px solid transparent', color: activeTab === 'activity' ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: activeTab === 'activity' ? '600' : '400', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s' }}
        >
          <HiOutlineChartBar size={20} /> System Activity
        </button>
        <button 
          onClick={() => setActiveTab('publicNotes')}
          style={{ padding: '10px 20px', background: 'none', border: 'none', borderBottom: activeTab === 'publicNotes' ? '2px solid var(--primary)' : '2px solid transparent', color: activeTab === 'publicNotes' ? 'var(--primary)' : 'var(--text-secondary)', fontWeight: activeTab === 'publicNotes' ? '600' : '400', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.2s' }}
        >
          <HiOutlineGlobeAlt size={20} /> Public Notes
        </button>
      </div>

      {loading ? (
        <div className="loading-state" style={{ minHeight: '300px' }}><div className="loading-spinner"></div></div>
      ) : (
        <>
          {/* Users Tab */}
          {activeTab === 'users' && (
            <div className="table-container">
              <div style={{ overflowX: 'auto' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Role</th>
                      <th>Notes</th>
                      <th>Joined</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user._id}>
                        <td>
                          <div className="user-info">
                            <span className="user-name">
                              {user.name}
                              {user._id === currentUser._id && (
                                <span className="chip mini" style={{ background: 'rgba(0,122,255,0.15)', color: 'var(--blue)' }}>You</span>
                              )}
                            </span>
                            <span className="user-email">
                              <HiOutlineMail /> {user.email}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className={`role-badge ${user.role}`}>{user.role}</span>
                        </td>
                        <td>
                          <div style={{ color: 'var(--text-primary)', fontWeight: '600', fontSize: '15px' }}>{user.noteCount || 0}</div>
                          <div style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>total notes</div>
                        </td>
                        <td>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                            {new Date(user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          {user._id !== currentUser._id && (
                            <button onClick={() => handleDeleteUser(user._id, user.name)} className="table-action-btn delete" title="Delete User & All Notes">
                              <HiOutlineTrash />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                    {users.length === 0 && (
                      <tr><td colSpan="5" className="placeholder-text" style={{ padding: '60px 0' }}>No users found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Activity Tab */}
          {activeTab === 'activity' && stats && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
              <div style={{ background: 'var(--surface)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border)', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(0, 122, 255, 0.1)', color: 'var(--blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <HiOutlineUserGroup size={24} />
                </div>
                <h3 style={{ fontSize: '36px', fontWeight: '700', marginBottom: '8px', color: 'var(--text-primary)' }}>{stats.totalUsers}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: '500' }}>Total Registered Users</p>
              </div>
              <div style={{ background: 'var(--surface)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border)', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(52, 199, 89, 0.1)', color: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <HiOutlineDocumentText size={24} />
                </div>
                <h3 style={{ fontSize: '36px', fontWeight: '700', marginBottom: '8px', color: 'var(--text-primary)' }}>{stats.totalNotes}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: '500' }}>Total Notes Created</p>
              </div>
              <div style={{ background: 'var(--surface)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border)', textAlign: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'rgba(255, 149, 0, 0.1)', color: 'var(--orange)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <HiOutlineGlobeAlt size={24} />
                </div>
                <h3 style={{ fontSize: '36px', fontWeight: '700', marginBottom: '8px', color: 'var(--text-primary)' }}>{stats.publicNotes}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: '500' }}>Publicly Shared Notes</p>
              </div>
            </div>
          )}

          {/* Public Notes Tab */}
          {activeTab === 'publicNotes' && (
            <div className="table-container">
              <div style={{ overflowX: 'auto' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Note Details</th>
                      <th>Author</th>
                      <th>Created</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {publicNotes.map((note) => (
                      <tr key={note._id}>
                        <td style={{ maxWidth: '300px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <span style={{ fontWeight: '600', color: 'var(--text-primary)', fontSize: '15px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{note.title}</span>
                            <span style={{ color: 'var(--text-secondary)', fontSize: '13px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {note.content?.substring(0, 100) || 'No content...'}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <span style={{ fontSize: '14px', color: 'var(--text-primary)', fontWeight: '500' }}>{note.user?.name || 'Unknown User'}</span>
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{note.user?.email || 'No email provided'}</span>
                          </div>
                        </td>
                        <td>
                          <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                            {new Date(note.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button onClick={() => window.open(`/shared/${note._id}`, '_blank')} className="table-action-btn" title="View Public Note" style={{ marginRight: '8px', color: 'var(--blue)' }}>
                            <HiOutlineEye />
                          </button>
                          <button onClick={() => handleDeleteNote(note._id, note.title)} className="table-action-btn delete" title="Delete Content">
                            <HiOutlineTrash />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {publicNotes.length === 0 && (
                      <tr><td colSpan="4" className="placeholder-text" style={{ padding: '60px 0' }}>No public notes found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminDashboard;

