const supabase = require('../config/supabase');
const QRCode = require('qrcode');
const PDFDocument = require('pdfkit');

/**
 * GET /api/registrations/my
 * Student - get own registrations with event details
 */
exports.getMyRegistrations = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const { data: registrations, error } = await supabase
      .from('registrations')
      .select(`
        *,
        event:events(
          id, title, description, date, start_time, end_time, poster_url, status, fee,
          venue:venues(id, name, location),
          category:categories(id, name, icon),
          organizer:users!organizer_id(id, name)
        )
      `)
      .eq('user_id', userId)
      .order('registered_at', { ascending: false });

    if (error) {
      return res.status(500).json({ error: 'Failed to fetch registrations' });
    }

    // Split into upcoming and past
    const now = new Date().toISOString().split('T')[0];
    const upcoming = [];
    const past = [];

    (registrations || []).forEach(reg => {
      if (reg.event && reg.event.date >= now && reg.status !== 'cancelled') {
        upcoming.push(reg);
      } else {
        past.push(reg);
      }
    });

    res.json({ registrations: registrations || [], upcoming, past });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/registrations/:id/ticket
 * Student - get QR ticket for a registration
 */
exports.getTicket = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { data: registration } = await supabase
      .from('registrations')
      .select(`
        *,
        event:events(id, title, date, start_time, end_time, venue:venues(name, location)),
        user:users(id, name, email)
      `)
      .eq('id', id)
      .single();

    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    if (registration.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (registration.status === 'cancelled') {
      return res.status(400).json({ error: 'Registration has been cancelled' });
    }

    res.json({
      ticket: {
        registration_id: registration.id,
        event: registration.event,
        user: registration.user,
        qr_code: registration.qr_code,
        status: registration.status,
        registered_at: registration.registered_at,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/registrations/:id/attend
 * Organizer - mark attendance
 */
exports.markAttendance = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { data: registration } = await supabase
      .from('registrations')
      .select('*, event:events(organizer_id, title)')
      .eq('id', id)
      .single();

    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    // Verify organizer owns the event
    if (registration.event.organizer_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (registration.status === 'cancelled') {
      return res.status(400).json({ error: 'Cannot mark cancelled registration as attended' });
    }

    const { data: updated, error } = await supabase
      .from('registrations')
      .update({ status: 'attended' })
      .eq('id', id)
      .select('*')
      .single();

    if (error) {
      return res.status(500).json({ error: 'Failed to update attendance' });
    }

    // Notify student
    await supabase.from('notifications').insert({
      user_id: registration.user_id,
      message: `Your attendance for "${registration.event.title}" has been marked`,
      type: 'registration',
      reference_id: registration.id,
    });

    res.json({ message: 'Attendance marked', registration: updated });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/registrations/:id/certificate
 * Student - download participation certificate PDF
 */
exports.getCertificate = async (req, res, next) => {
  try {
    const { id } = req.params;

    const { data: registration } = await supabase
      .from('registrations')
      .select(`
        *,
        event:events(title, date, organizer:users!organizer_id(name)),
        user:users(name, email, department)
      `)
      .eq('id', id)
      .single();

    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    if (registration.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    if (registration.status !== 'attended') {
      return res.status(400).json({ error: 'Certificate is only available for attended events' });
    }

    // Generate PDF
    const doc = new PDFDocument({
      layout: 'landscape',
      size: 'A4',
      margins: { top: 50, bottom: 50, left: 72, right: 72 },
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=certificate-${id}.pdf`);
    doc.pipe(res);

    // Certificate design
    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;

    // Border
    doc.rect(30, 30, pageWidth - 60, pageHeight - 60).stroke('#6366f1');
    doc.rect(35, 35, pageWidth - 70, pageHeight - 70).stroke('#6366f1');

    // Header
    doc.fontSize(14).fillColor('#6366f1').text('CAMPUSEVENTS', 0, 70, { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(36).fillColor('#1e293b').text('Certificate of Participation', 0, 100, { align: 'center' });
    doc.moveDown(1);

    // Decorative line
    doc.moveTo(pageWidth / 2 - 100, 160).lineTo(pageWidth / 2 + 100, 160).stroke('#6366f1');

    // Body
    doc.moveDown(2);
    doc.fontSize(16).fillColor('#475569').text('This is to certify that', 0, 190, { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(28).fillColor('#1e293b').text(registration.user.name, 0, 220, { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(16).fillColor('#475569').text('has successfully participated in', 0, 265, { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(22).fillColor('#6366f1').text(`"${registration.event.title}"`, 0, 295, { align: 'center' });
    doc.moveDown(0.5);
    doc.fontSize(14).fillColor('#475569').text(
      `held on ${new Date(registration.event.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`,
      0, 335, { align: 'center' }
    );

    // Footer
    doc.moveDown(4);
    doc.fontSize(12).fillColor('#94a3b8').text(
      `Certificate ID: ${registration.id}`,
      0, pageHeight - 120, { align: 'center' }
    );
    doc.text(
      `Issued on: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`,
      0, pageHeight - 100, { align: 'center' }
    );

    doc.end();
  } catch (error) {
    next(error);
  }
};
