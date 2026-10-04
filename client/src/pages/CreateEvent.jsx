import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';
import { HiOutlinePhotograph, HiOutlineArrowLeft } from 'react-icons/hi';

export default function CreateEvent() {
  const { id } = useParams(); // if editing
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!!id);
  const [venues, setVenues] = useState([]);
  const [categories, setCategories] = useState([]);
  const [posterPreview, setPosterPreview] = useState(null);
  const [posterFile, setPosterFile] = useState(null);

  const [form, setForm] = useState({
    title: '', description: '', category_id: '', date: '',
    start_time: '', end_time: '', venue_id: '', capacity: '',
    fee: '0',
  });

  useEffect(() => {
    fetchOptions();
    if (id) fetchEvent();
  }, [id]);

  const fetchOptions = async () => {
    try {
      const [venuesRes, catsRes] = await Promise.all([
        api.get('/admin/venues'),
        api.get('/admin/categories'),
      ]);
      setVenues(venuesRes.data.venues || []);
      setCategories(catsRes.data.categories || []);
    } catch {}
  };

  const fetchEvent = async () => {
    try {
      const res = await api.get(`/events/${id}`);
      const e = res.data.event;
      setForm({
        title: e.title, description: e.description || '',
        category_id: e.category_id || '', date: e.date,
        start_time: e.start_time, end_time: e.end_time,
        venue_id: e.venue_id || '', capacity: e.capacity.toString(),
        fee: e.fee?.toString() || '0',
      });
      if (e.poster_url) setPosterPreview(e.poster_url);
    } catch {
      toast.error('Failed to load event');
      navigate('/dashboard');
    } finally {
      setFetching(false);
    }
  };

  const handlePosterChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPosterFile(file);
      setPosterPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.date || !form.start_time || !form.end_time || !form.capacity) {
      toast.error('Please fill in all required fields');
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => {
        if (val) formData.append(key, val);
      });
      if (posterFile) formData.append('poster', posterFile);

      if (id) {
        await api.put(`/events/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Event updated!');
      } else {
        await api.post('/events', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Event created and submitted for approval!');
      }
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save event');
    } finally {
      setLoading(false);
    }
  };

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  if (fetching) return <Loader text="Loading event..." />;

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 animate-fade-in">
      <div className="max-w-3xl mx-auto">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-surface-200 hover:text-white transition-colors mb-6">
          <HiOutlineArrowLeft className="w-4 h-4" /> Back
        </button>

        <h1 className="text-3xl font-bold text-white mb-2">{id ? 'Edit Event' : 'Create Event'}</h1>
        <p className="text-surface-200 mb-8">
          {id ? 'Update your event details' : 'Fill in the details to submit your event for approval'}
        </p>

        <form onSubmit={handleSubmit} className="glass rounded-2xl p-8 space-y-6">
          {/* Poster Upload */}
          <div>
            <label className="block text-sm font-medium text-surface-200 mb-2">Event Poster</label>
            <label className="block cursor-pointer">
              <div className={`relative h-48 rounded-xl overflow-hidden border-2 border-dashed transition-colors
                ${posterPreview ? 'border-primary-500/30' : 'border-surface-700/50 hover:border-primary-500/30'}`}>
                {posterPreview ? (
                  <img src={posterPreview} alt="Poster preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-surface-200/50">
                    <HiOutlinePhotograph className="w-10 h-10 mb-2" />
                    <p className="text-sm">Click to upload poster (JPEG, PNG, WebP)</p>
                    <p className="text-xs mt-1">Max 5MB</p>
                  </div>
                )}
              </div>
              <input type="file" accept="image/*" onChange={handlePosterChange} className="hidden" />
            </label>
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-surface-200 mb-2">Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={update('title')}
              placeholder="Event title"
              className="w-full px-4 py-3 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white placeholder:text-surface-200/30 focus:border-primary-500 outline-none transition-all text-sm"
              id="event-title"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-surface-200 mb-2">Description *</label>
            <textarea
              value={form.description}
              onChange={update('description')}
              placeholder="Describe your event..."
              rows={5}
              className="w-full px-4 py-3 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white placeholder:text-surface-200/30 focus:border-primary-500 outline-none transition-all text-sm resize-none"
              id="event-description"
            />
          </div>

          {/* Category & Venue */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-surface-200 mb-2">Category</label>
              <select
                value={form.category_id}
                onChange={update('category_id')}
                className="w-full px-4 py-3 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white focus:border-primary-500 outline-none transition-all text-sm appearance-none"
              >
                <option value="">Select category</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id} className="bg-surface-800">{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-200 mb-2">Venue</label>
              <select
                value={form.venue_id}
                onChange={update('venue_id')}
                className="w-full px-4 py-3 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white focus:border-primary-500 outline-none transition-all text-sm appearance-none"
              >
                <option value="">Select venue</option>
                {venues.map(v => (
                  <option key={v.id} value={v.id} className="bg-surface-800">{v.name} (cap: {v.capacity})</option>
                ))}
              </select>
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-surface-200 mb-2">Date *</label>
              <input
                type="date"
                value={form.date}
                onChange={update('date')}
                className="w-full px-4 py-3 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white focus:border-primary-500 outline-none transition-all text-sm"
                id="event-date"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-200 mb-2">Start Time *</label>
              <input
                type="time"
                value={form.start_time}
                onChange={update('start_time')}
                className="w-full px-4 py-3 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white focus:border-primary-500 outline-none transition-all text-sm"
                id="event-start-time"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-200 mb-2">End Time *</label>
              <input
                type="time"
                value={form.end_time}
                onChange={update('end_time')}
                className="w-full px-4 py-3 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white focus:border-primary-500 outline-none transition-all text-sm"
                id="event-end-time"
              />
            </div>
          </div>

          {/* Capacity & Fee */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-surface-200 mb-2">Capacity *</label>
              <input
                type="number"
                min="1"
                value={form.capacity}
                onChange={update('capacity')}
                placeholder="Max attendees"
                className="w-full px-4 py-3 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white placeholder:text-surface-200/30 focus:border-primary-500 outline-none transition-all text-sm"
                id="event-capacity"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-200 mb-2">Fee (₹)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.fee}
                onChange={update('fee')}
                placeholder="0 for free"
                className="w-full px-4 py-3 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white placeholder:text-surface-200/30 focus:border-primary-500 outline-none transition-all text-sm"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="flex-1 py-3.5 glass-light rounded-xl text-surface-200 font-medium hover:text-white transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3.5 gradient-bg rounded-xl text-white font-semibold hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-primary-500/20"
            >
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  {id ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                id ? 'Update Event' : 'Submit for Approval'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
