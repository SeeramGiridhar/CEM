import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { HiOutlineUser, HiOutlineMail, HiOutlineLockClosed, HiOutlineEye, HiOutlineEyeOff, HiOutlineAcademicCap, HiOutlineOfficeBuilding } from 'react-icons/hi';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    department: '', year: '', role: 'student',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (form.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const { confirmPassword, ...data } = form;
      if (data.year) data.year = parseInt(data.year);
      const user = await register(data);
      toast.success(`Welcome, ${user.name}!`);
      navigate('/events');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-20">
      <div className="fixed inset-0 -z-10">
        <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-primary-600/15 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 left-1/3 w-64 h-64 bg-accent-600/10 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full max-w-md animate-slide-up">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center text-white font-bold">CE</div>
          </Link>
          <h1 className="text-3xl font-bold text-white mb-2">Create account</h1>
          <p className="text-surface-200">Join CampusEvents today</p>
        </div>

        <form onSubmit={handleSubmit} className="glass rounded-2xl p-8 space-y-4">
          {/* Role selector */}
          <div className="flex gap-2 p-1 bg-surface-800/50 rounded-xl">
            {['student', 'organizer'].map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setForm({ ...form, role })}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all capitalize
                  ${form.role === role ? 'gradient-bg text-white shadow-md' : 'text-surface-200 hover:text-white'}`}
              >
                {role}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-200 mb-2">Full Name *</label>
            <div className="relative">
              <HiOutlineUser className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-200/50" />
              <input
                type="text"
                value={form.name}
                onChange={update('name')}
                placeholder="John Doe"
                className="w-full pl-11 pr-4 py-3 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white placeholder:text-surface-200/30 focus:border-primary-500 focus:ring-1 focus:ring-primary-500/50 outline-none transition-all text-sm"
                id="register-name"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-200 mb-2">Email *</label>
            <div className="relative">
              <HiOutlineMail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-200/50" />
              <input
                type="email"
                value={form.email}
                onChange={update('email')}
                placeholder="you@college.edu"
                className="w-full pl-11 pr-4 py-3 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white placeholder:text-surface-200/30 focus:border-primary-500 focus:ring-1 focus:ring-primary-500/50 outline-none transition-all text-sm"
                id="register-email"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-surface-200 mb-2">Department</label>
              <div className="relative">
                <HiOutlineOfficeBuilding className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-200/50" />
                <input
                  type="text"
                  value={form.department}
                  onChange={update('department')}
                  placeholder="CSE"
                  className="w-full pl-11 pr-4 py-3 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white placeholder:text-surface-200/30 focus:border-primary-500 focus:ring-1 focus:ring-primary-500/50 outline-none transition-all text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-surface-200 mb-2">Year</label>
              <div className="relative">
                <HiOutlineAcademicCap className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-200/50" />
                <select
                  value={form.year}
                  onChange={update('year')}
                  className="w-full pl-11 pr-4 py-3 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500/50 outline-none transition-all text-sm appearance-none"
                >
                  <option value="">Select</option>
                  {[1, 2, 3, 4, 5].map(y => (
                    <option key={y} value={y} className="bg-surface-800">Year {y}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-200 mb-2">Password *</label>
            <div className="relative">
              <HiOutlineLockClosed className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-200/50" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={update('password')}
                placeholder="Min 6 characters"
                className="w-full pl-11 pr-12 py-3 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white placeholder:text-surface-200/30 focus:border-primary-500 focus:ring-1 focus:ring-primary-500/50 outline-none transition-all text-sm"
                id="register-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-surface-200/50 hover:text-surface-200 transition-colors"
              >
                {showPassword ? <HiOutlineEyeOff className="w-5 h-5" /> : <HiOutlineEye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-200 mb-2">Confirm Password *</label>
            <div className="relative">
              <HiOutlineLockClosed className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-200/50" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={form.confirmPassword}
                onChange={update('confirmPassword')}
                placeholder="Repeat password"
                className="w-full pl-11 pr-4 py-3 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white placeholder:text-surface-200/30 focus:border-primary-500 focus:ring-1 focus:ring-primary-500/50 outline-none transition-all text-sm"
                id="register-confirm-password"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 gradient-bg rounded-xl text-white font-semibold hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg shadow-primary-500/20 mt-2"
            id="register-submit"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Creating account...
              </>
            ) : (
              'Create account'
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-surface-200">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
