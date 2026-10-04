import { Link } from 'react-router-dom';
import { HiOutlineArrowLeft } from 'react-icons/hi';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="text-center animate-fade-in">
        <h1 className="text-8xl font-black gradient-text mb-4">404</h1>
        <h2 className="text-2xl font-bold text-white mb-3">Page not found</h2>
        <p className="text-surface-200 mb-8 max-w-md mx-auto">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 gradient-bg rounded-xl text-white font-semibold hover:opacity-90 transition-all shadow-lg shadow-primary-500/20"
        >
          <HiOutlineArrowLeft className="w-5 h-5" /> Go Home
        </Link>
      </div>
    </div>
  );
}
