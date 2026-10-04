import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import EventCard from '../components/EventCard';
import Loader from '../components/Loader';
import { HiOutlineSearch, HiOutlineFilter, HiOutlineX, HiOutlineCalendar } from 'react-icons/hi';

export default function Events() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    date_from: searchParams.get('date_from') || '',
    date_to: searchParams.get('date_to') || '',
    fee_type: searchParams.get('fee_type') || '',
    sort: searchParams.get('sort') || 'date',
    order: searchParams.get('order') || 'asc',
  });

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchEvents();
  }, [searchParams]);

  const fetchCategories = async () => {
    try {
      const res = await api.get('/admin/categories');
      setCategories(res.data.categories || []);
    } catch {
      // Categories endpoint might need auth; ignore silently
    }
  };

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(searchParams);
      const res = await api.get('/events', { params: { ...params, limit: 12 } });
      setEvents(res.data.events);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error('Failed to fetch events:', err);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    const params = {};
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params[key] = value;
    });
    setSearchParams(params);
    setShowFilters(false);
  };

  const clearFilters = () => {
    setFilters({ search: '', category: '', date_from: '', date_to: '', fee_type: '', sort: 'date', order: 'asc' });
    setSearchParams({});
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    applyFilters();
  };

  const goToPage = (page) => {
    const params = Object.fromEntries(searchParams);
    params.page = page;
    setSearchParams(params);
  };

  const activeFilterCount = Object.values(filters).filter(v => v && v !== 'date' && v !== 'asc').length;

  return (
    <div className="min-h-screen pt-20 pb-12 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">Discover Events</h1>
          <p className="text-surface-200">Find the perfect events to attend on campus</p>
        </div>

        {/* Search & Filter Bar */}
        <div className="glass rounded-2xl p-4 mb-8 animate-slide-up">
          <form onSubmit={handleSearchSubmit} className="flex gap-3">
            <div className="relative flex-1">
              <HiOutlineSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-200/50" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                placeholder="Search events..."
                className="w-full pl-11 pr-4 py-3 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white placeholder:text-surface-200/30 focus:border-primary-500 outline-none transition-all text-sm"
                id="events-search"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all
                ${showFilters || activeFilterCount > 0 ? 'bg-primary-500/20 text-primary-400 border border-primary-500/30' : 'glass-light text-surface-200 hover:text-white'}`}
            >
              <HiOutlineFilter className="w-4 h-4" />
              Filters
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 bg-primary-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
            <button
              type="submit"
              className="px-6 py-3 gradient-bg rounded-xl text-white text-sm font-semibold hover:opacity-90 transition-all"
            >
              Search
            </button>
          </form>

          {/* Filter Panel */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-surface-700/50 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 animate-slide-down">
              {categories.length > 0 && (
                <div>
                  <label className="block text-xs font-medium text-surface-200 mb-1.5">Category</label>
                  <select
                    value={filters.category}
                    onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                    className="w-full px-3 py-2.5 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white text-sm outline-none focus:border-primary-500 appearance-none"
                  >
                    <option value="">All Categories</option>
                    {categories.map(c => (
                      <option key={c.id} value={c.id} className="bg-surface-800">{c.name}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-surface-200 mb-1.5">From Date</label>
                <input
                  type="date"
                  value={filters.date_from}
                  onChange={(e) => setFilters({ ...filters, date_from: e.target.value })}
                  className="w-full px-3 py-2.5 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white text-sm outline-none focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-surface-200 mb-1.5">To Date</label>
                <input
                  type="date"
                  value={filters.date_to}
                  onChange={(e) => setFilters({ ...filters, date_to: e.target.value })}
                  className="w-full px-3 py-2.5 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white text-sm outline-none focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-surface-200 mb-1.5">Fee Type</label>
                <select
                  value={filters.fee_type}
                  onChange={(e) => setFilters({ ...filters, fee_type: e.target.value })}
                  className="w-full px-3 py-2.5 bg-surface-800/50 border border-surface-700/50 rounded-xl text-white text-sm outline-none focus:border-primary-500 appearance-none"
                >
                  <option value="">All</option>
                  <option value="free" className="bg-surface-800">Free</option>
                  <option value="paid" className="bg-surface-800">Paid</option>
                </select>
              </div>

              <div className="sm:col-span-2 lg:col-span-4 flex justify-end gap-2">
                <button onClick={clearFilters} className="px-4 py-2 text-sm text-surface-200 hover:text-white transition-colors">
                  Clear all
                </button>
                <button onClick={applyFilters} className="px-6 py-2 gradient-bg rounded-lg text-white text-sm font-medium hover:opacity-90 transition-all">
                  Apply Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Results count */}
        {!loading && (
          <p className="text-sm text-surface-200 mb-6">
            {pagination.total} event{pagination.total !== 1 ? 's' : ''} found
          </p>
        )}

        {/* Events Grid */}
        {loading ? (
          <Loader text="Loading events..." />
        ) : events.length === 0 ? (
          <div className="text-center py-20">
            <HiOutlineCalendar className="w-16 h-16 text-surface-200/20 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No events found</h3>
            <p className="text-surface-200">Try adjusting your search or filters</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-12">
                <button
                  onClick={() => goToPage(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="px-4 py-2 glass-light rounded-lg text-sm text-surface-200 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  Previous
                </button>
                {Array.from({ length: Math.min(pagination.pages, 5) }, (_, i) => {
                  const pageNum = i + 1;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => goToPage(pageNum)}
                      className={`w-10 h-10 rounded-lg text-sm font-medium transition-all
                        ${pagination.page === pageNum ? 'gradient-bg text-white' : 'glass-light text-surface-200 hover:text-white'}`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() => goToPage(pagination.page + 1)}
                  disabled={pagination.page >= pagination.pages}
                  className="px-4 py-2 glass-light rounded-lg text-sm text-surface-200 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
