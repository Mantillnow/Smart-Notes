import { useEffect } from 'react';
import Sidebar from './Sidebar';
import API from '../api/axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const Layout = ({ children }) => {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    let checkedIds = new Set(); // Prevent spamming notifications in current session

    const checkReminders = async () => {
      try {
        const res = await API.get('/notes');
        const now = new Date();
        
        res.data.forEach(note => {
          note.reminders?.forEach(r => {
            const rDate = new Date(r.date);
            const rId = r._id || `${note._id}-${r.date}`;
            
            if (!r.isNotified && !checkedIds.has(rId) && rDate <= now) {
              toast.success(`Reminder: ${r.title}`, { duration: 10000, icon: '🔔' });
              checkedIds.add(rId);
            }
          });
        });
      } catch (err) {
        console.error('Error checking reminders', err);
      }
    };

    checkReminders();
    const interval = setInterval(checkReminders, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [user]);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        {children}
      </main>
    </div>
  );
};

export default Layout;
