import { useState, useEffect } from 'react';
import api from '../services/api';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';
import {
  HiOutlineCalendar, HiOutlineUsers, HiOutlineTicket, HiOutlineChartBar,
  HiOutlineCheck, HiOutlineX, HiOutlineTrash, HiOutlinePlus,
} from 'react-icons/hi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState([]);
  const [users, setUsers] = useState([]);
  const [venues, setVenues] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [venueForm, setVenueForm] = useState({ name: '', capacity: '', location: '' });
  const [categoryForm, setCategoryForm] = useState({ name: '', icon: '' });

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [statsRes, pendingRes, usersRes, venuesRes, catsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/events?status=pending&limit=50'),
        api.get('/admin/users?limit=100'),
        api.get('/admin/venues'),
        api.get('/admin/categories'),
      ]);
      setStats(statsRes.data.stats);
      setPending(pendingRes.data.events || []);
      setUsers(usersRes.data.users || []);
      setVenues(venuesRes.data.venues || []);
      setCategories(catsRes.data.categories || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (eventId, status, comment = '') => {
    try {
      await api.patch(`/events/${eventId}/status`, { status, admin_comment: comment });
      toast.success(`Event ${status}`);
      setPending(prev => prev.filter(e => e.id !== eventId));
      fetchAll();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role });
      toast.success('Role updated');
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role } : u));
    } catch {
      toast.error('Failed to update role');
    }
  };

  const handleCreateVenue = async (e) => {
    e.preventDefault();
    if (!venueForm.name || !venueForm.capacity) return;
    try {
      const res = await api.post('/admin/venues', venueForm);
      setVenues(prev => [...prev, res.data.venue]);
      setVenueForm({ name: '', capacity: '', location: '' });
      toast.success('Venue created');
    } catch {
      toast.error('Failed to create venue');
    }
  };

  const handleDeleteVenue = async (id) => {
    if (!window.confirm('Delete this venue?')) return;
    try {
      await api.delete(`/admin/venues/${id}`);
      setVenues(prev => prev.filter(v => v.id !== id));
      toast.success('Venue deleted');
    } catch {
      toast.error('Failed to delete venue');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!categoryForm.name) return;
    try {
      const res = await api.post('/admin/categories', categoryForm);
      setCategories(prev => [...prev, res.data.category]);
      setCategoryForm({ name: '', icon: '' });
      toast.success('Category created');
    } catch {
      toast.error('Failed to create category');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await api.delete(`/admin/categories/${id}`);
      setCategories(prev => prev.filter(c => c.id !== id));
      toast.success('Category deleted');
    } catch {
      toast.error('Failed to delete category');
    }
  };

  if (loading) return <Loader text="Loading admin dashboard..." />;

  const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#10b981', '#f59e0b'];

  const tabs = [
    { id: 'overview', label: 'Overview', icon: HiOutlineChartBar },
    { id: 'approvals', label: `Approvals (${pending.length})`, icon: HiOutlineCalendar },
    { id: 'users', label: 'Users', icon: HiOutlineUsers },
    { id: 'venues', label: 'Venues', icon: HiOutlineTicket },
    { id: 'categories', label: 'Categories', icon: HiOutlineCalendar },
  ];

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 animate-fade-in">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-2">Admin Dashboard</h1>
        <p className="text-surface-200 mb-8">System overview and management</p>

        {/* Tabs */}
        <div className="flex gap-1 p-1 glass-light rounded-xl mb-8 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all
                ${activeTab === t.id ? 'gradient-bg text-white shadow-md' : 'text-surface-200 hover:text-white'}`}
            >
              <t.icon className="w-4 h-4" /> {t.label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && stats && (
          <div className="space-y-8">
            {/* Stats grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Events', value: stats.totalEvents, color: 'text-primary-400' },
                { label: 'Pending', value: stats.pendingEvents, color: 'text-warning' },
                { label: 'Total Users', value: stats.totalUsers, color: 'text-info' },
                { label: 'Attendance Rate', value: `${stats.attendanceRate}%`, color: 'text-success' },
                { label: 'Registrations', value: stats.totalRegistrations, color: 'text-accent-400' },
                { label: 'Students', value: stats.studentCount, color: 'text-primary-300' },
                { label: 'Organizers', value: stats.organizerCount, color: 'text-accent-500' },
                { label: 'Attended', value: stats.attendedCount, color: 'text-success' },
              ].map((s, i) => (
                <div key={i} className="glass-light rounded-xl p-5">
                  <p className="text-xs font-medium text-surface-200 uppercase tracking-wider mb-1">{s.label}</p>
                  <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {stats.popularCategories?.length > 0 && (
                <div className="glass-light rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Popular Categories</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={stats.popularCategories}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                      <YAxis stroke="#94a3b8" fontSize={12} />
                      <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#f1f5f9' }} />
                      <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}

              {stats.popularCategories?.length > 0 && (
                <div className="glass-light rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Category Distribution</h3>
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie data={stats.popularCategories} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                        {stats.popularCategories.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', color: '#f1f5f9' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Approvals Tab */}
        {activeTab === 'approvals' && (
          <div className="space-y-4">
            {pending.length === 0 ? (
              <div className="text-center py-16 glass-light rounded-2xl">
                <HiOutlineCheck className="w-16 h-16 text-success/30 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-white">All caught up!</h3>
                <p className="text-surface-200">No pending events to review</p>
              </div>
            ) : (
              pending.map(event => (
                <div key={event.id} className="glass-light rounded-xl p-5 flex flex-col sm:flex-row gap-4">
                  <div className="w-full sm:w-40 h-28 rounded-lg overflow-hidden bg-surface-700 flex-shrink-0">
                    {event.poster_url ? (
                      <img src={event.poster_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full gradient-bg opacity-30" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white">{event.title}</h3>
                    <p className="text-sm text-surface-200 line-clamp-2 mt-1">{event.description}</p>
                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-surface-200">
                      <span>📅 {event.date}</span>
                      <span>🕐 {event.start_time?.slice(0, 5)}</span>
                      <span>👥 Cap: {event.capacity}</span>
                      {event.organizer && <span>by {event.organizer.name}</span>}
                    </div>
                    <div className="flex gap-2 mt-4">
                      <button
                        onClick={() => handleApproval(event.id, 'approved')}
                        className="flex items-center gap-1.5 px-4 py-2 bg-success/20 text-success rounded-lg text-sm font-medium hover:bg-success/30 transition-all"
                      >
                        <HiOutlineCheck className="w-4 h-4" /> Approve
                      </button>
                      <button
                        onClick={() => {
                          const comment = window.prompt('Rejection reason (optional):');
                          handleApproval(event.id, 'rejected', comment || '');
                        }}
                        className="flex items-center gap-1.5 px-4 py-2 bg-danger/20 text-danger rounded-lg text-sm font-medium hover:bg-danger/30 transition-all"
                      >
                        <HiOutlineX className="w-4 h-4" /> Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="glass-light rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-surface-700/50">
                    <th className="text-left px-5 py-4 text-xs font-semibold text-surface-200 uppercase tracking-wider">Name</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-surface-200 uppercase tracking-wider">Email</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-surface-200 uppercase tracking-wider">Role</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-surface-200 uppercase tracking-wider">Department</th>
                    <th className="text-left px-5 py-4 text-xs font-semibold text-surface-200 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id} className="border-b border-surface-700/30 hover:bg-surface-700/20 transition-colors">
                      <td className="px-5 py-3 text-white font-medium">{u.name}</td>
                      <td className="px-5 py-3 text-surface-200">{u.email}</td>
                      <td className="px-5 py-3">
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          className="px-2 py-1 bg-surface-800/50 border border-surface-700/50 rounded-lg text-white text-xs outline-none"
                        >
                          <option value="student">Student</option>
                          <option value="organizer">Organizer</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="px-5 py-3 text-surface-200">{u.department || '-'}</td>
                      <td className="px-5 py-3">
                        <button
                          onClick={async () => {
                            if (!window.confirm(`Delete ${u.name}?`)) return;
                            try {
                              await api.delete(`/admin/users/${u.id}`);
                              setUsers(prev => prev.filter(x => x.id !== u.id));
                              toast.success('User deleted');
                            } catch { toast.error('Failed'); }
                          }}
                          className="text-danger/60 hover:text-danger transition-colors"
                        >
                          <HiOutlineTrash className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Venues Tab */}
        {activeTab === 'venues' && (
          <div className="space-y-6">
            <form onSubmit={handleCreateVenue} className="glass rounded-xl p-5 flex flex-col sm:flex-row gap-3">
              <input type="text" placeholder="Venue name" value={venueForm.name} onChange={(e) => setVenueForm({...venueForm, name: e.target.value})}
                className="flex-1 px-4 py-2.5 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white text-sm placeholder:text-surface-200/30 outline-none" />
              <input type="number" placeholder="Capacity" value={venueForm.capacity} onChange={(e) => setVenueForm({...venueForm, capacity: e.target.value})}
                className="w-32 px-4 py-2.5 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white text-sm placeholder:text-surface-200/30 outline-none" />
              <input type="text" placeholder="Location" value={venueForm.location} onChange={(e) => setVenueForm({...venueForm, location: e.target.value})}
                className="flex-1 px-4 py-2.5 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white text-sm placeholder:text-surface-200/30 outline-none" />
              <button type="submit" className="px-6 py-2.5 gradient-bg rounded-xl text-white text-sm font-medium flex items-center gap-1.5">
                <HiOutlinePlus className="w-4 h-4" /> Add
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {venues.map(v => (
                <div key={v.id} className="glass-light rounded-xl p-5 flex justify-between items-start">
                  <div>
                    <h4 className="text-white font-semibold">{v.name}</h4>
                    <p className="text-xs text-surface-200 mt-1">Capacity: {v.capacity}</p>
                    {v.location && <p className="text-xs text-surface-200/60 mt-0.5">{v.location}</p>}
                  </div>
                  <button onClick={() => handleDeleteVenue(v.id)} className="text-danger/50 hover:text-danger transition-colors">
                    <HiOutlineTrash className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Categories Tab */}
        {activeTab === 'categories' && (
          <div className="space-y-6">
            <form onSubmit={handleCreateCategory} className="glass rounded-xl p-5 flex gap-3">
              <input type="text" placeholder="Category name" value={categoryForm.name} onChange={(e) => setCategoryForm({...categoryForm, name: e.target.value})}
                className="flex-1 px-4 py-2.5 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white text-sm placeholder:text-surface-200/30 outline-none" />
              <input type="text" placeholder="Icon (emoji)" value={categoryForm.icon} onChange={(e) => setCategoryForm({...categoryForm, icon: e.target.value})}
                className="w-24 px-4 py-2.5 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white text-sm placeholder:text-surface-200/30 outline-none" />
              <button type="submit" className="px-6 py-2.5 gradient-bg rounded-xl text-white text-sm font-medium flex items-center gap-1.5">
                <HiOutlinePlus className="w-4 h-4" /> Add
              </button>
            </form>

            <div className="flex flex-wrap gap-3">
              {categories.map(c => (
                <div key={c.id} className="glass-light rounded-xl px-4 py-3 flex items-center gap-3">
                  {c.icon && <span className="text-lg">{c.icon}</span>}
                  <span className="text-white font-medium text-sm">{c.name}</span>
                  <button onClick={() => handleDeleteCategory(c.id)} className="text-danger/50 hover:text-danger transition-colors ml-1">
                    <HiOutlineX className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
