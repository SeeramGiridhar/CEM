import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Loader from '../components/Loader';
import { HiOutlineArrowLeft, HiOutlineDownload, HiOutlineCalendar, HiOutlineClock, HiOutlineLocationMarker } from 'react-icons/hi';
import { format } from 'date-fns';

export default function Ticket() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTicket();
  }, [id]);

  const fetchTicket = async () => {
    try {
      const res = await api.get(`/registrations/${id}/ticket`);
      setTicket(res.data.ticket);
    } catch {
      navigate('/my-registrations');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader text="Loading ticket..." />;
  if (!ticket) return null;

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 animate-fade-in">
      <div className="max-w-lg mx-auto">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-surface-200 hover:text-white transition-colors mb-6">
          <HiOutlineArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="glass rounded-2xl overflow-hidden">
          {/* Header */}
          <div className="gradient-bg px-6 py-5 text-center">
            <p className="text-white/70 text-xs uppercase tracking-widest mb-1">Event Ticket</p>
            <h2 className="text-xl font-bold text-white">{ticket.event?.title}</h2>
          </div>

          {/* QR Code */}
          <div className="px-6 py-8 flex justify-center">
            {ticket.qr_code && (
              <div className="bg-white p-4 rounded-xl shadow-lg">
                <img src={ticket.qr_code} alt="QR Code" className="w-48 h-48" />
              </div>
            )}
          </div>

          {/* Details */}
          <div className="px-6 pb-6 space-y-3">
            <div className="flex items-center gap-3 text-surface-200">
              <HiOutlineCalendar className="w-5 h-5 text-primary-400 flex-shrink-0" />
              <span className="text-sm">
                {ticket.event?.date ? format(new Date(ticket.event.date), 'EEEE, MMMM d, yyyy') : ''}
              </span>
            </div>
            <div className="flex items-center gap-3 text-surface-200">
              <HiOutlineClock className="w-5 h-5 text-primary-400 flex-shrink-0" />
              <span className="text-sm">
                {ticket.event?.start_time?.slice(0, 5)} — {ticket.event?.end_time?.slice(0, 5)}
              </span>
            </div>
            {ticket.event?.venue && (
              <div className="flex items-center gap-3 text-surface-200">
                <HiOutlineLocationMarker className="w-5 h-5 text-primary-400 flex-shrink-0" />
                <span className="text-sm">{ticket.event.venue.name}</span>
              </div>
            )}

            <div className="pt-4 border-t border-surface-700/50">
              <div className="flex justify-between text-xs text-surface-200/60">
                <span>Attendee</span>
                <span>Status</span>
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-sm font-medium text-white">{ticket.user?.name}</span>
                <span className={`text-sm font-semibold capitalize ${ticket.status === 'attended' ? 'text-success' : 'text-primary-400'}`}>
                  {ticket.status}
                </span>
              </div>
            </div>

            <p className="text-[10px] text-surface-200/40 text-center pt-2">
              ID: {ticket.registration_id}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
