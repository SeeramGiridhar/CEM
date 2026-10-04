import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Loader from '../components/Loader';
import { format } from 'date-fns';
import { HiOutlineCalendar, HiOutlineTicket, HiOutlineDownload, HiOutlineStar } from 'react-icons/hi';
import toast from 'react-hot-toast';

export default function MyRegistrations() {
  const [data, setData] = useState({ upcoming: [], past: [] });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming');
  const [feedbackForm, setFeedbackForm] = useState({ eventId: null, rating: 5, comment: '' });

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const fetchRegistrations = async () => {
    try {
      const res = await api.get('/registrations/my');
      setData({ upcoming: res.data.upcoming || [], past: res.data.past || [] });
    } catch {
      toast.error('Failed to load registrations');
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (eventId) => {
    try {
      await api.post(`/events/${eventId}/feedback`, {
        rating: feedbackForm.rating,
        comment: feedbackForm.comment,
      });
      toast.success('Feedback submitted!');
      setFeedbackForm({ eventId: null, rating: 5, comment: '' });
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit feedback');
    }
  };

  const activeList = tab === 'upcoming' ? data.upcoming : data.past;

  if (loading) return <Loader text="Loading your events..." />;

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 animate-fade-in">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-2">My Events</h1>
        <p className="text-surface-200 mb-8">Your event registrations and history</p>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-surface-800/50 rounded-xl mb-8 max-w-xs">
          {['upcoming', 'past'].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium capitalize transition-all
                ${tab === t ? 'gradient-bg text-white shadow-md' : 'text-surface-200 hover:text-white'}`}
            >
              {t} ({data[t].length})
            </button>
          ))}
        </div>

        {/* Registration list */}
        {activeList.length === 0 ? (
          <div className="text-center py-16 glass-light rounded-2xl">
            <HiOutlineCalendar className="w-16 h-16 text-surface-200/20 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No {tab} events</h3>
            <p className="text-surface-200 mb-6">
              {tab === 'upcoming' ? 'Browse events and register!' : 'Your past events will appear here'}
            </p>
            <Link to="/events" className="inline-flex items-center gap-2 px-6 py-3 gradient-bg rounded-xl text-white font-semibold text-sm">
              Browse Events
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {activeList.map((reg) => (
              <div key={reg.id} className="glass-light rounded-xl p-5 flex flex-col sm:flex-row gap-4 hover:border-primary-500/20 transition-all">
                {/* Poster thumbnail */}
                <div className="w-full sm:w-32 h-24 rounded-lg overflow-hidden bg-surface-700 flex-shrink-0">
                  {reg.event?.poster_url ? (
                    <img src={reg.event.poster_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full gradient-bg opacity-30 flex items-center justify-center">
                      <HiOutlineCalendar className="w-8 h-8 text-white/30" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <Link to={`/events/${reg.event_id}`} className="text-lg font-semibold text-white hover:text-primary-400 transition-colors">
                    {reg.event?.title}
                  </Link>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-surface-200">
                    <span>{reg.event?.date ? format(new Date(reg.event.date), 'MMM d, yyyy') : ''}</span>
                    <span>{reg.event?.start_time?.slice(0, 5)}</span>
                    {reg.event?.venue && <span>{reg.event.venue.name}</span>}
                  </div>

                  {/* Status */}
                  <div className="flex items-center gap-3 mt-3">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize
                      ${reg.status === 'registered' ? 'bg-primary-500/20 text-primary-400' :
                        reg.status === 'attended' ? 'bg-success/20 text-success' :
                        'bg-surface-200/10 text-surface-200'}`}>
                      {reg.status}
                    </span>

                    {reg.status !== 'cancelled' && (
                      <Link
                        to={`/ticket/${reg.id}`}
                        className="flex items-center gap-1 text-xs text-primary-400 hover:text-primary-300"
                      >
                        <HiOutlineTicket className="w-3.5 h-3.5" /> View Ticket
                      </Link>
                    )}

                    {reg.status === 'attended' && (
                      <>
                        <a
                          href={`/api/registrations/${reg.id}/certificate`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-xs text-success hover:text-success/80"
                        >
                          <HiOutlineDownload className="w-3.5 h-3.5" /> Certificate
                        </a>
                        <button
                          onClick={() => setFeedbackForm({ ...feedbackForm, eventId: reg.event_id })}
                          className="flex items-center gap-1 text-xs text-warning hover:text-warning/80"
                        >
                          <HiOutlineStar className="w-3.5 h-3.5" /> Feedback
                        </button>
                      </>
                    )}
                  </div>

                  {/* Feedback form */}
                  {feedbackForm.eventId === reg.event_id && (
                    <div className="mt-4 p-4 glass rounded-xl animate-slide-down">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-sm text-surface-200">Rating:</span>
                        {[1, 2, 3, 4, 5].map(s => (
                          <button
                            key={s}
                            onClick={() => setFeedbackForm({ ...feedbackForm, rating: s })}
                            className={`w-8 h-8 rounded-lg text-sm font-medium transition-all
                              ${feedbackForm.rating >= s ? 'bg-warning text-white' : 'glass-light text-surface-200'}`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                      <textarea
                        value={feedbackForm.comment}
                        onChange={(e) => setFeedbackForm({ ...feedbackForm, comment: e.target.value })}
                        placeholder="Share your experience..."
                        rows={2}
                        className="w-full px-3 py-2 bg-surface-800/50 border border-surface-700/50 rounded-lg text-white text-sm placeholder:text-surface-200/30 outline-none focus:border-primary-500 resize-none"
                      />
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => handleFeedback(reg.event_id)}
                          className="px-4 py-2 gradient-bg rounded-lg text-white text-sm font-medium"
                        >
                          Submit
                        </button>
                        <button
                          onClick={() => setFeedbackForm({ eventId: null, rating: 5, comment: '' })}
                          className="px-4 py-2 glass-light rounded-lg text-surface-200 text-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
