const express = require('express');
const router = express.Router();
const notificationsController = require('../controllers/notificationsController');
const { authenticate } = require('../middleware/auth');

// Get user's notifications
router.get('/', authenticate, notificationsController.getNotifications);

// Mark notification as read
router.patch('/:id/read', authenticate, notificationsController.markAsRead);

// Mark all as read
router.patch('/read-all', authenticate, notificationsController.markAllAsRead);

module.exports = router;
