import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { HiOutlineCalendar, HiOutlineUserGroup, HiOutlineTicket, HiOutlineStar, HiOutlineArrowRight, HiOutlineShieldCheck, HiOutlineLightningBolt } from 'react-icons/hi';

export default function Home() {
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: HiOutlineCalendar,
      title: 'Discover Events',
      desc: 'Browse, search, and filter through all college events in one unified calendar.',
    },
    {
      icon: HiOutlineTicket,
      title: 'Instant Registration',
      desc: 'Register in one click and receive a QR-code ticket instantly via email.',
    },
    {
      icon: HiOutlineUserGroup,
      title: 'Organize & Manage',
      desc: 'Create events, track registrations, scan attendance, and export data effortlessly.',
    },
    {
      icon: HiOutlineStar,
      title: 'Feedback & Ratings',
      desc: 'Rate events, leave feedback, and help organizers improve future events.',
    },
    {
      icon: HiOutlineShieldCheck,
      title: 'Admin Controls',
      desc: 'Approve events, manage venues, prevent clashes, and monitor analytics.',
    },
    {
      icon: HiOutlineLightningBolt,
      title: 'Real-time Updates',
      desc: 'Get notified about approvals, reminders, and announcements instantly.',
    },
  ];

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent-600/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-500/5 rounded-full blur-3xl"></div>
        </div>

        {/* Grid pattern overlay */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'radial-gradient(circle, #6366f1 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}></div>

        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 glass rounded-full text-sm text-primary-400 font-medium mb-8 animate-slide-up">
            <span className="w-2 h-2 bg-success rounded-full animate-pulse"></span>
            Live — Managing campus events
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-7xl font-black mb-6 leading-tight">
            <span className="text-white">Your Campus.</span>
            <br />
            <span className="gradient-text">Your Events.</span>
          </h1>

          <p className="text-lg sm:text-xl text-surface-200 max-w-2xl mx-auto mb-10 leading-relaxed">
            Discover, register, and manage college events seamlessly. From tech fests to cultural nights — never miss a moment.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch justify-center gap-4 mb-12">
            <Link
              to="/events"
              className="group px-8 py-4 gradient-bg border border-transparent rounded-xl text-white font-semibold text-base hover:opacity-90 transition-all flex items-center justify-center gap-2 hover:gap-3 shadow-lg shadow-primary-500/25"
            >
              Explore Events
              <HiOutlineArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
            </Link>
            {!isAuthenticated && (
              <Link
                to="/register"
                className="px-8 py-4 bg-transparent border border-surface-200/30 rounded-xl text-white font-semibold text-base hover:bg-surface-700/50 transition-all flex items-center justify-center"
              >
                Create Account
              </Link>
            )}
          </div>

          {/* Stats */}
          <div className="flex flex-wrap items-center justify-center gap-12 max-w-2xl mx-auto">
            {[
              { value: '100+', label: 'Events' },
              { value: '2000+', label: 'Students' },
              { value: '50+', label: 'Clubs' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-2xl sm:text-3xl font-bold gradient-text">{stat.value}</div>
                <div className="text-xs text-surface-200 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-4 mt-24">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Everything you need</h2>
            <p className="text-surface-200 text-lg max-w-xl mx-auto">
              A complete platform for students, organizers, and administrators.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <div
                key={i}
                className="group p-8 h-full flex flex-col glass-light rounded-2xl hover:border-primary-500/30 transition-all duration-300 hover:-translate-y-1"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="w-12 h-12 rounded-xl bg-primary-500/10 flex items-center justify-center mb-4 group-hover:bg-primary-500/20 transition-colors">
                  <feature.icon className="w-6 h-6 text-primary-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-surface-100 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 mt-16">
        <div className="max-w-3xl mx-auto text-center">
          <div className="glass rounded-3xl p-12 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary-600/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Ready to get started?</h2>
              <p className="text-surface-200 mb-8 text-lg">
                Join thousands of students managing their campus event experience.
              </p>
              <Link
                to={isAuthenticated ? '/events' : '/register'}
                className="inline-flex items-center gap-2 px-8 py-4 gradient-bg rounded-xl text-white font-semibold hover:opacity-90 transition-all shadow-lg shadow-primary-500/25"
              >
                {isAuthenticated ? 'Browse Events' : 'Sign up for free'}
                <HiOutlineArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
