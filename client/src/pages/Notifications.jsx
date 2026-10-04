import { useState, useEffect } from 'react';
import api from '../services/api';
import Loader from '../components/Loader';
import { HiOutlineBell, HiOutlineCheck, HiOutlineCalendar, HiOutlineTicket, HiOutlineSpeakerphone } from 'react-icons/hi';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await api.get('/notifications?limit=50');
      setNotifications(res.data.notifications || []);
      setUnread(res.data.unread_count || 0);
    } catch {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const markRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      setUnread(prev => Math.max(0, prev - 1));
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnread(0);
      toast.success('All marked as read');
    } catch {}
  };

  const iconMap = {
    event: HiOutlineCalendar,
    registration: HiOutlineTicket,
    announcement: HiOutlineSpeakerphone,
    default: HiOutlineBell,
  };

  if (loading) return <Loader text="Loading notifications..." />;

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 animate-fade-in">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Notifications</h1>
            <p className="text-surface-200">{unread} unread</p>
          </div>
          {unread > 0 && (
            <button onClick={markAllRead} className="flex items-center gap-2 px-4 py-2 glass-light rounded-xl text-sm text-primary-400 hover:bg-primary-500/10 transition-all">
              <HiOutlineCheck className="w-4 h-4" /> Mark all read
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="text-center py-16 glass-light rounded-2xl">
            <HiOutlineBell className="w-16 h-16 text-surface-200/20 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white">No notifications</h3>
            <p className="text-surface-200 mt-1">You're all caught up!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map(n => {
              const Icon = iconMap[n.type] || iconMap.default;
              return (
                <div
                  key={n.id}
                  onClick={() => !n.is_read && markRead(n.id)}
                  className={`flex items-start gap-4 p-4 rounded-xl transition-all cursor-pointer
                    ${n.is_read ? 'glass-light opacity-60' : 'glass hover:border-primary-500/20'}`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0
                    ${n.is_read ? 'bg-surface-700/50' : 'bg-primary-500/10'}`}>
                    <Icon className={`w-5 h-5 ${n.is_read ? 'text-surface-200/50' : 'text-primary-400'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm leading-relaxed ${n.is_read ? 'text-surface-200/60' : 'text-white'}`}>{n.message}</p>
                    <p className="text-xs text-surface-200/40 mt-1">
                      {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                    </p>
                  </div>
                  {!n.is_read && (
                    <div className="w-2.5 h-2.5 bg-primary-500 rounded-full flex-shrink-0 mt-1.5"></div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
