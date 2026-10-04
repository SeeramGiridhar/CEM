import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { HiOutlineMenu, HiOutlineX, HiOutlineBell, HiOutlineUser, HiOutlineLogout, HiOutlineCalendar, HiOutlineViewGrid, HiOutlinePlus, HiOutlineChevronDown } from 'react-icons/hi';
import api from '../services/api';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, isOrganizer, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      api.get('/notifications?limit=1')
        .then(res => setUnreadCount(res.data.unread_count))
        .catch(() => {});
    }
  }, [isAuthenticated, location.pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setProfileOpen(false);
    setMobileOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { to: '/events', label: 'Events', icon: HiOutlineCalendar },
  ];

  if (isAuthenticated) {
    if (isOrganizer || isAdmin) {
      navLinks.push({ to: '/dashboard', label: 'Dashboard', icon: HiOutlineViewGrid });
      navLinks.push({ to: '/events/create', label: 'Create Event', icon: HiOutlinePlus });
    }
    if (!isOrganizer && !isAdmin) {
      navLinks.push({ to: '/my-registrations', label: 'My Events', icon: HiOutlineCalendar });
    }
    if (isAdmin) {
      navLinks.push({ to: '/admin', label: 'Admin', icon: HiOutlineViewGrid });
    }
  }

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass shadow-lg shadow-black/20' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg gradient-bg flex items-center justify-center text-white font-bold text-sm group-hover:scale-110 transition-transform">
              CE
            </div>
            <span className="text-lg font-bold gradient-text hidden sm:block">CampusEvents</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                  ${isActive(link.to)
                    ? 'bg-primary-500/20 text-primary-400'
                    : 'text-surface-200 hover:text-white hover:bg-surface-700/50'
                  }`}
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                {/* Notification Bell */}
                <Link
                  to="/notifications"
                  className="relative p-2 rounded-lg text-surface-200 hover:text-white hover:bg-surface-700/50 transition-colors"
                >
                  <HiOutlineBell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-danger rounded-full text-[10px] font-bold flex items-center justify-center text-white animate-pulse">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* Profile Dropdown */}
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-surface-700/50 transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full gradient-bg flex items-center justify-center text-white text-sm font-semibold">
                      {user?.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <span className="text-sm font-medium text-surface-200 hidden sm:block">{user?.name?.split(' ')[0]}</span>
                    <HiOutlineChevronDown className={`w-4 h-4 text-surface-200 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-56 glass rounded-xl shadow-xl shadow-black/30 py-2 animate-slide-down">
                      <div className="px-4 py-3 border-b border-surface-700/50">
                        <p className="text-sm font-semibold text-white">{user?.name}</p>
                        <p className="text-xs text-surface-200 mt-0.5">{user?.email}</p>
                        <span className="inline-block mt-1.5 px-2 py-0.5 bg-primary-500/20 text-primary-400 text-[10px] font-semibold rounded-full uppercase tracking-wide">
                          {user?.role}
                        </span>
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-surface-200 hover:text-white hover:bg-surface-700/50 transition-colors"
                      >
                        <HiOutlineUser className="w-4 h-4" /> Profile
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-danger hover:bg-danger/10 transition-colors"
                      >
                        <HiOutlineLogout className="w-4 h-4" /> Log out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-6">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-medium text-surface-200 hover:text-white transition-colors"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 text-sm font-semibold text-white gradient-bg rounded-lg hover:opacity-90 transition-opacity"
                >
                  Sign up
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-lg text-surface-200 hover:bg-surface-700/50 transition-colors"
            >
              {mobileOpen ? <HiOutlineX className="w-5 h-5" /> : <HiOutlineMenu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && (
          <div className="md:hidden glass rounded-xl mt-2 p-3 animate-slide-down">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors
                  ${isActive(link.to)
                    ? 'bg-primary-500/20 text-primary-400'
                    : 'text-surface-200 hover:text-white hover:bg-surface-700/50'
                  }`}
              >
                <link.icon className="w-5 h-5" />
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
