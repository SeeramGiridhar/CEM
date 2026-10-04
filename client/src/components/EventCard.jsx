import { Link } from 'react-router-dom';
import { HiOutlineCalendar, HiOutlineLocationMarker, HiOutlineClock, HiOutlineUsers, HiOutlineStar } from 'react-icons/hi';
import { format } from 'date-fns';

export default function EventCard({ event }) {
  const {
    id, title, date, start_time, end_time, fee,
    poster_url, status, capacity,
    venue, category, organizer,
    registration_count, seats_left, avg_rating,
  } = event;

  const regCount = registration_count ?? event.registrations?.[0]?.count ?? 0;
  const seatsRemaining = seats_left ?? (capacity - regCount);
  const isFree = !fee || parseFloat(fee) === 0;
  const eventDate = new Date(date);
  const isPast = eventDate < new Date().setHours(0, 0, 0, 0);

  return (
    <Link
      to={`/events/${id}`}
      className="group relative glass-light rounded-2xl overflow-hidden hover:border-primary-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary-500/10 hover:-translate-y-1"
    >
      {/* Poster */}
      <div className="relative h-48 overflow-hidden bg-surface-700">
        {poster_url ? (
          <img src={poster_url} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full gradient-bg opacity-60 flex items-center justify-center">
            <HiOutlineCalendar className="w-12 h-12 text-white/50" />
          </div>
        )}

        {/* Overlay badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          {category && (
            <span className="px-2.5 py-1 bg-black/50 backdrop-blur-sm text-white text-[11px] font-semibold rounded-full">
              {category.name}
            </span>
          )}
          {isFree ? (
            <span className="px-2.5 py-1 bg-success/80 backdrop-blur-sm text-white text-[11px] font-semibold rounded-full">
              Free
            </span>
          ) : (
            <span className="px-2.5 py-1 bg-accent-600/80 backdrop-blur-sm text-white text-[11px] font-semibold rounded-full">
              ₹{fee}
            </span>
          )}
        </div>

        {isPast && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-white/80 text-sm font-semibold uppercase tracking-wider">Past Event</span>
          </div>
        )}

        {seatsRemaining <= 0 && !isPast && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-danger text-sm font-semibold uppercase tracking-wider">Fully Booked</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="text-base font-semibold text-white group-hover:text-primary-400 transition-colors line-clamp-1 mb-2">
          {title}
        </h3>

        <div className="flex flex-col gap-1.5 mb-3">
          <div className="flex items-center gap-2 text-xs text-surface-200">
            <HiOutlineCalendar className="w-3.5 h-3.5 text-primary-400 flex-shrink-0" />
            {format(eventDate, 'MMM d, yyyy')}
          </div>
          <div className="flex items-center gap-2 text-xs text-surface-200">
            <HiOutlineClock className="w-3.5 h-3.5 text-primary-400 flex-shrink-0" />
            {start_time?.slice(0, 5)} - {end_time?.slice(0, 5)}
          </div>
          {venue && (
            <div className="flex items-center gap-2 text-xs text-surface-200">
              <HiOutlineLocationMarker className="w-3.5 h-3.5 text-primary-400 flex-shrink-0" />
              {venue.name}
            </div>
          )}
        </div>

        {/* Bottom row */}
        <div className="flex items-center justify-between pt-3 border-t border-surface-700/50">
          <div className="flex items-center gap-1.5 text-xs text-surface-200">
            <HiOutlineUsers className="w-3.5 h-3.5" />
            <span>{regCount}/{capacity}</span>
          </div>
          {avg_rating && (
            <div className="flex items-center gap-1 text-xs text-warning">
              <HiOutlineStar className="w-3.5 h-3.5 fill-current" />
              <span>{avg_rating}</span>
            </div>
          )}
          {organizer && (
            <span className="text-[11px] text-surface-200/60 truncate max-w-[100px]">
              by {organizer.name}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
