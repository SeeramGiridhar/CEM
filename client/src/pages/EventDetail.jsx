import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Loader from '../components/Loader';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import {
  HiOutlineCalendar, HiOutlineClock, HiOutlineLocationMarker, HiOutlineUsers,
  HiOutlineStar, HiOutlineTicket, HiOutlineCurrencyRupee, HiOutlineArrowLeft,
  HiOutlineBadgeCheck, HiOutlineX,
} from 'react-icons/hi';

export default function EventDetail() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [myRegistration, setMyRegistration] = useState(null);
  const [feedback, setFeedback] = useState([]);

  useEffect(() => {
    fetchEvent();
    if (isAuthenticated) fetchMyRegistration();
    fetchFeedback();
  }, [id]);

  const fetchEvent = async () => {
    try {
      const res = await api.get(`/events/${id}`);
      setEvent(res.data.event);
    } catch {
      toast.error('Event not found');
      navigate('/events');
    } finally {
      setLoading(false);
    }
  };

  const fetchMyRegistration = async () => {
    try {
      const res = await api.get('/registrations/my');
      const reg = res.data.registrations?.find(r => r.event_id === id && r.status !== 'cancelled');
      setMyRegistration(reg || null);
    } catch {}
  };

  const fetchFeedback = async () => {
    try {
      const res = await api.get(`/events/${id}/feedback`);
      setFeedback(res.data.feedback || []);
    } catch {}
  };

  const handleRegister = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setRegistering(true);
    try {
      await api.post(`/events/${id}/register`);
      toast.success('Successfully registered!');
      fetchEvent();
      fetchMyRegistration();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Cancel your registration?')) return;
    try {
      await api.delete(`/events/${id}/register`);
      toast.success('Registration cancelled');
      fetchEvent();
      setMyRegistration(null);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to cancel');
    }
  };

  if (loading) return <Loader text="Loading event..." />;
  if (!event) return null;

  const isFree = !event.fee || parseFloat(event.fee) === 0;
  const isPast = new Date(event.date) < new Date().setHours(0, 0, 0, 0);
  const isFull = event.seats_left <= 0;

  const statusColors = {
    pending: 'bg-warning/20 text-warning',
    approved: 'bg-success/20 text-success',
    rejected: 'bg-danger/20 text-danger',
    completed: 'bg-info/20 text-info',
    cancelled: 'bg-surface-200/20 text-surface-200',
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 animate-fade-in">
      <div className="max-w-5xl mx-auto">
        {/* Back button */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-surface-200 hover:text-white transition-colors mb-6">
          <HiOutlineArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Poster */}
            <div className="relative rounded-2xl overflow-hidden h-64 sm:h-80 bg-surface-700">
              {event.poster_url ? (
                <img src={event.poster_url} alt={event.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full gradient-bg opacity-40 flex items-center justify-center">
                  <HiOutlineCalendar className="w-20 h-20 text-white/30" />
                </div>
              )}
              <div className="absolute top-4 left-4 flex gap-2">
                <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${statusColors[event.status]}`}>
                  {event.status}
                </span>
              </div>
            </div>

            {/* Title & Description */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">{event.title}</h1>
              {event.category && (
                <span className="inline-block px-3 py-1 bg-primary-500/10 text-primary-400 text-xs font-semibold rounded-full mb-4">
                  {event.category.name}
                </span>
              )}
              <div className="prose prose-invert max-w-none">
                <p className="text-surface-200 leading-relaxed whitespace-pre-wrap">{event.description}</p>
              </div>
            </div>

            {/* Organizer */}
            {event.organizer && (
              <div className="glass-light rounded-xl p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full gradient-bg flex items-center justify-center text-white font-bold">
                  {event.organizer.name?.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{event.organizer.name}</p>
                  <p className="text-xs text-surface-200">Organizer{event.organizer.department ? ` • ${event.organizer.department}` : ''}</p>
                </div>
              </div>
            )}

            {/* Feedback Section */}
            {feedback.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-white mb-4">
                  Feedback ({feedback.length})
                  {event.avg_rating && (
                    <span className="ml-2 text-base text-warning">
                      <HiOutlineStar className="inline w-5 h-5 fill-current -mt-0.5" /> {event.avg_rating}
                    </span>
                  )}
                </h2>
                <div className="space-y-3">
                  {feedback.slice(0, 5).map((fb) => (
                    <div key={fb.id} className="glass-light rounded-xl p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-white">{fb.user?.name || 'Anonymous'}</span>
                        <div className="flex items-center gap-1 text-warning text-sm">
                          {Array.from({ length: fb.rating }).map((_, i) => (
                            <HiOutlineStar key={i} className="w-4 h-4 fill-current" />
                          ))}
                        </div>
                      </div>
                      {fb.comment && <p className="text-sm text-surface-200">{fb.comment}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Details Card */}
            <div className="glass rounded-2xl p-6 space-y-4 sticky top-24">
              <div className="flex items-center gap-3 text-surface-200">
                <HiOutlineCalendar className="w-5 h-5 text-primary-400" />
                <div>
                  <p className="text-sm font-medium text-white">{format(new Date(event.date), 'EEEE, MMMM d, yyyy')}</p>
                  <p className="text-xs text-surface-200/60">Date</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-surface-200">
                <HiOutlineClock className="w-5 h-5 text-primary-400" />
                <div>
                  <p className="text-sm font-medium text-white">{event.start_time?.slice(0, 5)} — {event.end_time?.slice(0, 5)}</p>
                  <p className="text-xs text-surface-200/60">Time</p>
                </div>
              </div>

              {event.venue && (
                <div className="flex items-center gap-3 text-surface-200">
                  <HiOutlineLocationMarker className="w-5 h-5 text-primary-400" />
                  <div>
                    <p className="text-sm font-medium text-white">{event.venue.name}</p>
                    <p className="text-xs text-surface-200/60">{event.venue.location || 'Venue'}</p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 text-surface-200">
                <HiOutlineUsers className="w-5 h-5 text-primary-400" />
                <div>
                  <p className="text-sm font-medium text-white">{event.registration_count} / {event.capacity}</p>
                  <p className="text-xs text-surface-200/60">{event.seats_left} seats left</p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-surface-200">
                <HiOutlineCurrencyRupee className="w-5 h-5 text-primary-400" />
                <div>
                  <p className="text-sm font-medium text-white">{isFree ? 'Free' : `₹${event.fee}`}</p>
                  <p className="text-xs text-surface-200/60">Registration Fee</p>
                </div>
              </div>

              {/* Capacity bar */}
              <div>
                <div className="h-2 bg-surface-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${event.seats_left <= 5 ? 'bg-danger' : 'bg-primary-500'}`}
                    style={{ width: `${Math.min(100, (event.registration_count / event.capacity) * 100)}%` }}
                  ></div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2">
                {myRegistration ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 px-4 py-3 bg-success/10 border border-success/20 rounded-xl">
                      <HiOutlineBadgeCheck className="w-5 h-5 text-success" />
                      <span className="text-sm font-medium text-success">
                        {myRegistration.status === 'attended' ? 'Attended' : 'Registered'}
                      </span>
                    </div>
                    <Link
                      to={`/ticket/${myRegistration.id}`}
                      className="block w-full py-3 text-center glass-light rounded-xl text-sm font-medium text-primary-400 hover:bg-primary-500/10 transition-all"
                    >
                      <HiOutlineTicket className="inline w-4 h-4 mr-1.5" /> View Ticket
                    </Link>
                    {!isPast && myRegistration.status === 'registered' && (
                      <button
                        onClick={handleCancel}
                        className="w-full py-3 text-center glass-light rounded-xl text-sm font-medium text-danger hover:bg-danger/10 transition-all"
                      >
                        <HiOutlineX className="inline w-4 h-4 mr-1.5" /> Cancel Registration
                      </button>
                    )}
                  </div>
                ) : event.status === 'approved' && !isPast && !isFull ? (
                  <button
                    onClick={handleRegister}
                    disabled={registering}
                    className="w-full py-3.5 gradient-bg rounded-xl text-white font-semibold hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-primary-500/20"
                  >
                    {registering ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        Registering...
                      </>
                    ) : (
                      <>
                        <HiOutlineTicket className="w-5 h-5" />
                        Register Now
                      </>
                    )}
                  </button>
                ) : (
                  <div className="py-3 text-center glass-light rounded-xl text-sm font-medium text-surface-200/60">
                    {isPast ? 'Event has ended' : isFull ? 'Fully booked' : 'Registration unavailable'}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
