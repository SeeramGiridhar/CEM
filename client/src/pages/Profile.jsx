import { useAuth } from '../context/AuthContext';
import { HiOutlineUser, HiOutlineMail, HiOutlineOfficeBuilding, HiOutlineAcademicCap, HiOutlineCalendar } from 'react-icons/hi';
import { format } from 'date-fns';

export default function Profile() {
  const { user } = useAuth();

  if (!user) return null;

  const roleColors = {
    student: 'bg-primary-500/20 text-primary-400',
    organizer: 'bg-accent-500/20 text-accent-400',
    admin: 'bg-danger/20 text-danger',
  };

  return (
    <div className="min-h-screen pt-20 pb-12 px-4 animate-fade-in">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">Profile</h1>

        <div className="glass rounded-2xl p-8">
          {/* Avatar */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-24 h-24 rounded-full gradient-bg flex items-center justify-center text-white text-3xl font-bold mb-4 shadow-lg shadow-primary-500/20">
              {user.name?.charAt(0)?.toUpperCase()}
            </div>
            <h2 className="text-xl font-bold text-white">{user.name}</h2>
            <span className={`mt-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${roleColors[user.role]}`}>
              {user.role}
            </span>
          </div>

          {/* Details */}
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 glass-light rounded-xl">
              <HiOutlineMail className="w-5 h-5 text-primary-400" />
              <div>
                <p className="text-xs text-surface-200/60">Email</p>
                <p className="text-sm text-white">{user.email}</p>
              </div>
            </div>

            {user.department && (
              <div className="flex items-center gap-4 p-4 glass-light rounded-xl">
                <HiOutlineOfficeBuilding className="w-5 h-5 text-primary-400" />
                <div>
                  <p className="text-xs text-surface-200/60">Department</p>
                  <p className="text-sm text-white">{user.department}</p>
                </div>
              </div>
            )}

            {user.year && (
              <div className="flex items-center gap-4 p-4 glass-light rounded-xl">
                <HiOutlineAcademicCap className="w-5 h-5 text-primary-400" />
                <div>
                  <p className="text-xs text-surface-200/60">Year</p>
                  <p className="text-sm text-white">Year {user.year}</p>
                </div>
              </div>
            )}

            {user.created_at && (
              <div className="flex items-center gap-4 p-4 glass-light rounded-xl">
                <HiOutlineCalendar className="w-5 h-5 text-primary-400" />
                <div>
                  <p className="text-xs text-surface-200/60">Member Since</p>
                  <p className="text-sm text-white">{format(new Date(user.created_at), 'MMMM d, yyyy')}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
