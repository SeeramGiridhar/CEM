import { Link } from 'react-router-dom';
import { HiOutlineHeart } from 'react-icons/hi';

export default function Footer() {
  return (
    <footer className="border-t border-surface-700/50 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center text-white font-bold text-sm">CE</div>
              <span className="text-lg font-bold gradient-text">CampusEvents</span>
            </div>
            <p className="text-sm text-surface-200 leading-relaxed">
              Discover, register, and manage college events all in one place. Never miss an event again.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3 uppercase tracking-wider">Quick Links</h3>
            <div className="flex flex-col gap-2">
              <Link to="/events" className="text-sm text-surface-200 hover:text-primary-400 transition-colors">Browse Events</Link>
              <Link to="/register" className="text-sm text-surface-200 hover:text-primary-400 transition-colors">Create Account</Link>
              <Link to="/login" className="text-sm text-surface-200 hover:text-primary-400 transition-colors">Sign In</Link>
            </div>
          </div>

          {/* Info */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-3 uppercase tracking-wider">Info</h3>
            <div className="flex flex-col gap-2">
              <span className="text-sm text-surface-200">Built for college event management</span>
              <span className="text-sm text-surface-200">Manage venues, registrations & more</span>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-surface-700/30 flex flex-col sm:flex-row items-baseline justify-between gap-4">
          <p className="text-xs text-surface-200/60">
            © {new Date().getFullYear()} CampusEvents. All rights reserved.
          </p>
          <p className="text-xs text-surface-200/60 flex items-center gap-1">
            Made with <HiOutlineHeart className="w-3 h-3 text-danger" /> for students
          </p>
        </div>
      </div>
    </footer>
  );
}
