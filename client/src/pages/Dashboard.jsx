import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import EventCard from '../components/EventCard';
import Loader from '../components/Loader';
import { HiOutlinePlus, HiOutlineCalendar, HiOutlineClock, HiOutlineCheckCircle, HiOutlineXCircle } from 'react-icons/hi';

export default function Dashboard() {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyEvents();
  }, []);

  const fetchMyEvents = async () => {
    try {
      const res = await api.get('/events', {
        params: { organizer_id: user.id, status: '', limit: 50 },
      });
      setEvents(res.data.events);
    } catch (err) {
      console.error('Failed to fetch events:', err);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { label: 'Total Events', value: events.length, icon: HiOutlineCalendar, color: 'text-primary-400' },
    { label: 'Pending', value: events.filter(e => e.status === 'pending').length, icon: HiOutlineClock, color: 'text-warning' },
    { label: 'Approved', value: events.filter(e => e.status === 'approved').length, icon: HiOutlineCheckCircle, color: 'text-success' },
    { label: 'Rejected', value: events.filter(e => e.status === 'rejected').length, icon: HiOutlineXCircle, color: 'text-danger' },
  ];

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 animate-fade-in">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Dashboard</h1>
            <p className="text-surface-200">Manage your events, {user?.name?.split(' ')[0]}</p>
          </div>
          <Link
            to="/events/create"
            className="inline-flex items-center gap-2 px-6 py-3 gradient-bg rounded-xl text-white font-semibold text-sm hover:opacity-90 transition-all shadow-lg shadow-primary-500/20"
          >
            <HiOutlinePlus className="w-5 h-5" /> Create Event
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((stat, i) => (
            <div key={i} className="glass-light rounded-xl p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-surface-200 uppercase tracking-wider">{stat.label}</span>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Events List */}
        <h2 className="text-xl font-bold text-white mb-4">Your Events</h2>
        {loading ? (
          <Loader text="Loading your events..." />
        ) : events.length === 0 ? (
          <div className="text-center py-16 glass-light rounded-2xl">
            <HiOutlineCalendar className="w-16 h-16 text-surface-200/20 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No events yet</h3>
            <p className="text-surface-200 mb-6">Create your first event to get started</p>
            <Link to="/events/create" className="inline-flex items-center gap-2 px-6 py-3 gradient-bg rounded-xl text-white font-semibold text-sm">
              <HiOutlinePlus className="w-5 h-5" /> Create Event
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map(event => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
