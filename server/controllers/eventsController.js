const { validationResult } = require('express-validator');
const supabase = require('../config/supabase');
const cloudinary = require('../config/cloudinary');
const QRCode = require('qrcode');
const { ApiError } = require('../middleware/errorHandler');

/**
 * GET /api/events
 * Public - list approved events with filters and pagination
 */
exports.getEvents = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      search,
      category,
      date_from,
      date_to,
      status,
      organizer_id,
      fee_type, // 'free' or 'paid'
      sort = 'date',
      order = 'asc',
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    let query = supabase
      .from('events')
      .select(`
        *,
        venue:venues(id, name, location, capacity),
        organizer:users!organizer_id(id, name, email),
        category:categories(id, name, icon),
        registrations(count)
      `, { count: 'exact' });

    // Default: only show approved events for public
    if (status) {
      query = query.eq('status', status);
    } else {
      query = query.eq('status', 'approved');
    }

    // Filter by organizer (for organizer dashboard)
    if (organizer_id) {
      query = query.eq('organizer_id', organizer_id);
    }

    // Search
    if (search) {
      query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
    }

    // Category filter
    if (category) {
      query = query.eq('category_id', category);
    }

    // Date range
    if (date_from) {
      query = query.gte('date', date_from);
    }
    if (date_to) {
      query = query.lte('date', date_to);
    }

    // Fee type filter
    if (fee_type === 'free') {
      query = query.eq('fee', 0);
    } else if (fee_type === 'paid') {
      query = query.gt('fee', 0);
    }

    // Sorting
    const sortColumn = sort === 'created' ? 'created_at' : 'date';
    query = query.order(sortColumn, { ascending: order === 'asc' });

    // Pagination
    query = query.range(offset, offset + parseInt(limit) - 1);

    const { data: events, error, count } = await query;

    if (error) {
      console.error('Events fetch error:', error);
      return res.status(500).json({ error: 'Failed to fetch events' });
    }

    res.json({
      events: events || [],
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: count || 0,
        pages: Math.ceil((count || 0) / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/events/:id
 * Public - single event details
 */
exports.getEventById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { data: event, error } = await supabase
      .from('events')
      .select(`
        *,
        venue:venues(id, name, location, capacity),
        organizer:users!organizer_id(id, name, email, department),
        category:categories(id, name, icon)
      `)
      .eq('id', id)
      .single();

    if (error || !event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Get registration count
    const { count: registrationCount } = await supabase
      .from('registrations')
      .select('id', { count: 'exact', head: true })
      .eq('event_id', id)
      .eq('status', 'registered');

    // Get average rating
    const { data: feedbackStats } = await supabase
      .from('feedback')
      .select('rating')
      .eq('event_id', id);

    const avgRating = feedbackStats && feedbackStats.length > 0
      ? feedbackStats.reduce((sum, f) => sum + f.rating, 0) / feedbackStats.length
      : null;

    res.json({
      event: {
        ...event,
        registration_count: registrationCount || 0,
        seats_left: event.capacity - (registrationCount || 0),
        avg_rating: avgRating ? parseFloat(avgRating.toFixed(1)) : null,
        feedback_count: feedbackStats ? feedbackStats.length : 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/events
 * Organizer - create event
 */
exports.createEvent = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      title, description, category_id, date, start_time, end_time,
      venue_id, capacity, fee,
    } = req.body;

    // Upload poster to Cloudinary if provided
    let posterUrl = null;
    if (req.file) {
      try {
        const result = await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: 'cem/posters', transformation: [{ width: 800, quality: 'auto' }] },
            (error, result) => {
              if (error) reject(error);
              else resolve(result);
            }
          );
          stream.end(req.file.buffer);
        });
        posterUrl = result.secure_url;
      } catch (uploadError) {
        console.error('Cloudinary upload error:', uploadError.message);
        // Continue without poster
      }
    }

    // Check venue time clash
    if (venue_id) {
      const { data: clashes } = await supabase
        .from('events')
        .select('id, title')
        .eq('venue_id', venue_id)
        .eq('date', date)
        .in('status', ['approved', 'pending'])
        .or(`and(start_time.lt.${end_time},end_time.gt.${start_time})`);

      if (clashes && clashes.length > 0) {
        return res.status(409).json({
          error: 'Venue time clash detected',
          clashing_events: clashes,
        });
      }
    }

    const { data: event, error } = await supabase
      .from('events')
      .insert({
        title,
        description,
        category_id: category_id || null,
        date,
        start_time,
        end_time,
        venue_id: venue_id || null,
        organizer_id: req.user.id,
        capacity: parseInt(capacity),
        fee: parseFloat(fee) || 0,
        poster_url: posterUrl,
        status: 'pending',
      })
      .select(`
        *,
        venue:venues(id, name),
        category:categories(id, name)
      `)
      .single();

    if (error) {
      console.error('Event creation error:', error);
      return res.status(500).json({ error: 'Failed to create event' });
    }

    // Notify admins about new pending event
    const { data: admins } = await supabase
      .from('users')
      .select('id')
      .eq('role', 'admin');

    if (admins && admins.length > 0) {
      const notifications = admins.map(admin => ({
        user_id: admin.id,
        message: `New event "${title}" submitted for approval`,
        type: 'event',
        reference_id: event.id,
      }));

      await supabase.from('notifications').insert(notifications);
    }

    res.status(201).json({ message: 'Event created and submitted for approval', event });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/events/:id
 * Organizer - update own event
 */
exports.updateEvent = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Verify ownership
    const { data: existing } = await supabase
      .from('events')
      .select('organizer_id, status')
      .eq('id', id)
      .single();

    if (!existing) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (existing.organizer_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only edit your own events' });
    }

    const updates = {};
    const fields = ['title', 'description', 'category_id', 'date', 'start_time', 'end_time', 'venue_id', 'capacity', 'fee'];
    fields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // Upload new poster if provided
    if (req.file) {
      try {
        const result = await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream(
            { folder: 'cem/posters', transformation: [{ width: 800, quality: 'auto' }] },
            (error, result) => {
              if (error) reject(error);
              else resolve(result);
            }
          );
          stream.end(req.file.buffer);
        });
        updates.poster_url = result.secure_url;
      } catch (uploadError) {
        console.error('Cloudinary upload error:', uploadError.message);
      }
    }

    // Reset to pending if significant changes
    if (updates.date || updates.venue_id || updates.start_time || updates.end_time) {
      updates.status = 'pending';
    }

    const { data: event, error } = await supabase
      .from('events')
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to update event' });
    }

    res.json({ message: 'Event updated', event });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/events/:id
 * Organizer - delete own event
 */
exports.deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { data: existing } = await supabase
      .from('events')
      .select('organizer_id, status')
      .eq('id', id)
      .single();

    if (!existing) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (existing.organizer_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'You can only delete your own events' });
    }

    // Check for active registrations
    const { count } = await supabase
      .from('registrations')
      .select('id', { count: 'exact', head: true })
      .eq('event_id', id)
      .eq('status', 'registered');

    if (count > 0 && existing.status === 'approved') {
      return res.status(400).json({
        error: 'Cannot delete an approved event with active registrations. Cancel it instead.',
      });
    }

    const { error } = await supabase.from('events').delete().eq('id', id);
    if (error) {
      return res.status(500).json({ error: 'Failed to delete event' });
    }

    res.json({ message: 'Event deleted' });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/events/:id/status
 * Admin - approve/reject event
 */
exports.updateEventStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, admin_comment } = req.body;

    if (!['approved', 'rejected', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const { data: event, error } = await supabase
      .from('events')
      .update({ status, admin_comment: admin_comment || null })
      .eq('id', id)
      .select('*, organizer:users!organizer_id(id, name, email)')
      .single();

    if (error || !event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Notify organizer
    await supabase.from('notifications').insert({
      user_id: event.organizer_id,
      message: `Your event "${event.title}" has been ${status}${admin_comment ? `: ${admin_comment}` : ''}`,
      type: 'event',
      reference_id: event.id,
    });

    res.json({ message: `Event ${status}`, event });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/events/:id/register
 * Student - register for event
 */
exports.registerForEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Fetch event
    const { data: event } = await supabase
      .from('events')
      .select('id, title, status, capacity, date')
      .eq('id', id)
      .single();

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.status !== 'approved') {
      return res.status(400).json({ error: 'Event is not open for registration' });
    }

    if (new Date(event.date) < new Date().setHours(0, 0, 0, 0)) {
      return res.status(400).json({ error: 'Cannot register for past events' });
    }

    // Check if already registered
    const { data: existing } = await supabase
      .from('registrations')
      .select('id, status')
      .eq('event_id', id)
      .eq('user_id', userId)
      .single();

    if (existing && existing.status === 'registered') {
      return res.status(400).json({ error: 'You are already registered for this event' });
    }

    // Check capacity
    const { count: currentCount } = await supabase
      .from('registrations')
      .select('id', { count: 'exact', head: true })
      .eq('event_id', id)
      .eq('status', 'registered');

    if (currentCount >= event.capacity) {
      return res.status(400).json({ error: 'Event is at full capacity' });
    }

    // Generate QR code
    const qrData = JSON.stringify({ eventId: id, userId, registeredAt: new Date().toISOString() });
    const qrCode = await QRCode.toDataURL(qrData);

    // Create or update registration
    let registration;
    if (existing) {
      // Re-register (was cancelled before)
      const { data, error } = await supabase
        .from('registrations')
        .update({ status: 'registered', qr_code: qrCode, registered_at: new Date().toISOString() })
        .eq('id', existing.id)
        .select('*')
        .single();
      if (error) return res.status(500).json({ error: 'Registration failed' });
      registration = data;
    } else {
      const { data, error } = await supabase
        .from('registrations')
        .insert({ event_id: id, user_id: userId, qr_code: qrCode })
        .select('*')
        .single();
      if (error) return res.status(500).json({ error: 'Registration failed' });
      registration = data;
    }

    // Create notification
    await supabase.from('notifications').insert({
      user_id: userId,
      message: `You have successfully registered for "${event.title}"`,
      type: 'registration',
      reference_id: registration.id,
    });

    res.status(201).json({
      message: 'Successfully registered',
      registration,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/events/:id/register
 * Student - cancel registration
 */
exports.cancelRegistration = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const { data: registration } = await supabase
      .from('registrations')
      .select('id, status')
      .eq('event_id', id)
      .eq('user_id', userId)
      .single();

    if (!registration || registration.status !== 'registered') {
      return res.status(400).json({ error: 'No active registration found' });
    }

    // Check if event hasn't passed
    const { data: event } = await supabase
      .from('events')
      .select('date, title')
      .eq('id', id)
      .single();

    if (new Date(event.date) < new Date().setHours(0, 0, 0, 0)) {
      return res.status(400).json({ error: 'Cannot cancel registration for past events' });
    }

    const { error } = await supabase
      .from('registrations')
      .update({ status: 'cancelled' })
      .eq('id', registration.id);

    if (error) {
      return res.status(500).json({ error: 'Failed to cancel registration' });
    }

    res.json({ message: 'Registration cancelled' });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/events/:id/registrations
 * Organizer - view registrations for own event
 */
exports.getEventRegistrations = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Verify ownership (or admin)
    const { data: event } = await supabase
      .from('events')
      .select('organizer_id, title')
      .eq('id', id)
      .single();

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.organizer_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { data: registrations, error } = await supabase
      .from('registrations')
      .select(`
        *,
        user:users(id, name, email, department, year)
      `)
      .eq('event_id', id)
      .order('registered_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch registrations' });
    }

    res.json({ registrations: registrations || [] });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/events/:id/feedback
 * Student - submit feedback
 */
exports.submitFeedback = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user.id;

    // Check if user attended the event
    const { data: registration } = await supabase
      .from('registrations')
      .select('status')
      .eq('event_id', id)
      .eq('user_id', userId)
      .single();

    if (!registration || registration.status !== 'attended') {
      return res.status(400).json({ error: 'You can only provide feedback for events you attended' });
    }

    // Check if already submitted
    const { data: existingFeedback } = await supabase
      .from('feedback')
      .select('id')
      .eq('event_id', id)
      .eq('user_id', userId)
      .single();

    if (existingFeedback) {
      return res.status(400).json({ error: 'You have already submitted feedback for this event' });
    }

    const { data: feedback, error } = await supabase
      .from('feedback')
      .insert({ event_id: id, user_id: userId, rating, comment: comment || null })
      .select('*')
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to submit feedback' });
    }

    res.status(201).json({ message: 'Feedback submitted', feedback });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/events/:id/feedback
 * Public - get feedback for an event
 */
exports.getEventFeedback = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { data: feedbackList, error } = await supabase
      .from('feedback')
      .select(`
        *,
        user:users(id, name)
      `)
      .eq('event_id', id)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch feedback' });
    }

    res.json({ feedback: feedbackList || [] });
  } catch (error) {
    next(error);
  }
};
