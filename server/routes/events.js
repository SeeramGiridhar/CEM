const express = require('express');
const router = express.Router();
const { body, query } = require('express-validator');
const eventsController = require('../controllers/eventsController');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// Public routes
router.get('/', eventsController.getEvents);
router.get('/:id', eventsController.getEventById);
router.get('/:id/feedback', eventsController.getEventFeedback);

// Student routes
router.post('/:id/register', authenticate, eventsController.registerForEvent);
router.delete('/:id/register', authenticate, eventsController.cancelRegistration);
router.post('/:id/feedback', authenticate, [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().trim(),
], eventsController.submitFeedback);

// Organizer routes
router.post('/',
  authenticate,
  authorize('organizer', 'admin'),
  upload.single('poster'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('date').isISO8601().withMessage('Valid date is required'),
    body('start_time').notEmpty().withMessage('Start time is required'),
    body('end_time').notEmpty().withMessage('End time is required'),
    body('capacity').isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
  ],
  eventsController.createEvent
);

router.put('/:id',
  authenticate,
  authorize('organizer', 'admin'),
  upload.single('poster'),
  eventsController.updateEvent
);

router.delete('/:id',
  authenticate,
  authorize('organizer', 'admin'),
  eventsController.deleteEvent
);

// Organizer - view registrations for own event
router.get('/:id/registrations',
  authenticate,
  authorize('organizer', 'admin'),
  eventsController.getEventRegistrations
);

// Admin - approve/reject
router.patch('/:id/status',
  authenticate,
  authorize('admin'),
  eventsController.updateEventStatus
);

module.exports = router;
