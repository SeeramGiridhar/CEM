const express = require('express');
const router = express.Router();
const registrationsController = require('../controllers/registrationsController');
const { authenticate, authorize } = require('../middleware/auth');

// Student - my registrations
router.get('/my', authenticate, registrationsController.getMyRegistrations);

// Get ticket / QR code
router.get('/:id/ticket', authenticate, registrationsController.getTicket);

// Download certificate
router.get('/:id/certificate', authenticate, registrationsController.getCertificate);

// Organizer - mark attendance
router.patch('/:id/attend',
  authenticate,
  authorize('organizer', 'admin'),
  registrationsController.markAttendance
);

module.exports = router;
