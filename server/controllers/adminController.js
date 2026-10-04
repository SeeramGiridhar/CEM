const supabase = require('../config/supabase');

/**
 * GET /api/admin/stats
 * Dashboard analytics
 */
exports.getStats = async (req, res, next) => {
  try {
    // Total events by status
    const { data: events } = await supabase.from('events').select('id, status');
    const totalEvents = events ? events.length : 0;
    const pendingEvents = events ? events.filter(e => e.status === 'pending').length : 0;
    const approvedEvents = events ? events.filter(e => e.status === 'approved').length : 0;

    // Total users by role
    const { data: users } = await supabase.from('users').select('id, role');
    const totalUsers = users ? users.length : 0;
    const studentCount = users ? users.filter(u => u.role === 'student').length : 0;
    const organizerCount = users ? users.filter(u => u.role === 'organizer').length : 0;

    // Registration stats
    const { data: registrations } = await supabase.from('registrations').select('id, status');
    const totalRegistrations = registrations ? registrations.length : 0;
    const attendedCount = registrations ? registrations.filter(r => r.status === 'attended').length : 0;
    const attendanceRate = totalRegistrations > 0
      ? Math.round((attendedCount / totalRegistrations) * 100)
      : 0;

    // Popular categories
    const { data: categoryStats } = await supabase
      .from('events')
      .select('category:categories(name)')
      .eq('status', 'approved');

    const categoryCounts = {};
    (categoryStats || []).forEach(e => {
      if (e.category && e.category.name) {
        categoryCounts[e.category.name] = (categoryCounts[e.category.name] || 0) + 1;
      }
    });

    const popularCategories = Object.entries(categoryCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Recent events
    const { data: recentEvents } = await supabase
      .from('events')
      .select('id, title, status, date, created_at')
      .order('created_at', { ascending: false })
      .limit(5);

    res.json({
      stats: {
        totalEvents,
        pendingEvents,
        approvedEvents,
        totalUsers,
        studentCount,
        organizerCount,
        totalRegistrations,
        attendedCount,
        attendanceRate,
        popularCategories,
      },
      recentEvents: recentEvents || [],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/admin/users
 */
exports.getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role, search } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let query = supabase
      .from('users')
      .select('id, name, email, role, department, year, created_at', { count: 'exact' });

    if (role) query = query.eq('role', role);
    if (search) query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%`);

    query = query.order('created_at', { ascending: false });
    query = query.range(offset, offset + parseInt(limit) - 1);

    const { data: users, error, count } = await query;

    if (error) return res.status(500).json({ error: 'Failed to fetch users' });

    res.json({
      users: users || [],
      pagination: { page: parseInt(page), limit: parseInt(limit), total: count || 0 },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/admin/users/:id/role
 */
exports.updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['student', 'organizer', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    const { data: user, error } = await supabase
      .from('users')
      .update({ role })
      .eq('id', id)
      .select('id, name, email, role')
      .single();

    if (error || !user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User role updated', user });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/admin/users/:id
 */
exports.deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    const { error } = await supabase.from('users').delete().eq('id', id);
    if (error) return res.status(500).json({ error: 'Failed to delete user' });

    res.json({ message: 'User deleted' });
  } catch (error) {
    next(error);
  }
};

// ---- VENUE MANAGEMENT ----

exports.getVenues = async (req, res, next) => {
  try {
    const { data: venues, error } = await supabase
      .from('venues')
      .select('*')
      .order('name');

    if (error) return res.status(500).json({ error: 'Failed to fetch venues' });
    res.json({ venues: venues || [] });
  } catch (error) {
    next(error);
  }
};

exports.createVenue = async (req, res, next) => {
  try {
    const { name, capacity, location } = req.body;
    if (!name || !capacity) {
      return res.status(400).json({ error: 'Name and capacity are required' });
    }

    const { data: venue, error } = await supabase
      .from('venues')
      .insert({ name, capacity: parseInt(capacity), location: location || null })
      .select('*')
      .single();

    if (error) return res.status(500).json({ error: 'Failed to create venue' });
    res.status(201).json({ venue });
  } catch (error) {
    next(error);
  }
};

exports.updateVenue = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, capacity, location } = req.body;

    const { data: venue, error } = await supabase
      .from('venues')
      .update({ name, capacity: parseInt(capacity), location })
      .eq('id', id)
      .select('*')
      .single();

    if (error || !venue) return res.status(404).json({ error: 'Venue not found' });
    res.json({ venue });
  } catch (error) {
    next(error);
  }
};

exports.deleteVenue = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { error } = await supabase.from('venues').delete().eq('id', id);
    if (error) return res.status(500).json({ error: 'Failed to delete venue' });
    res.json({ message: 'Venue deleted' });
  } catch (error) {
    next(error);
  }
};

// ---- CATEGORY MANAGEMENT ----

exports.getCategories = async (req, res, next) => {
  try {
    const { data: categories, error } = await supabase
      .from('categories')
      .select('*')
      .order('name');

    if (error) return res.status(500).json({ error: 'Failed to fetch categories' });
    res.json({ categories: categories || [] });
  } catch (error) {
    next(error);
  }
};

exports.createCategory = async (req, res, next) => {
  try {
    const { name, icon } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required' });

    const { data: category, error } = await supabase
      .from('categories')
      .insert({ name, icon: icon || null })
      .select('*')
      .single();

    if (error) return res.status(500).json({ error: 'Failed to create category' });
    res.status(201).json({ category });
  } catch (error) {
    next(error);
  }
};

exports.updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, icon } = req.body;

    const { data: category, error } = await supabase
      .from('categories')
      .update({ name, icon })
      .eq('id', id)
      .select('*')
      .single();

    if (error || !category) return res.status(404).json({ error: 'Category not found' });
    res.json({ category });
  } catch (error) {
    next(error);
  }
};

exports.deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) return res.status(500).json({ error: 'Failed to delete category' });
    res.json({ message: 'Category deleted' });
  } catch (error) {
    next(error);
  }
};
