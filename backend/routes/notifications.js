const express = require('express');
const router = express.Router();
const { auth } = require('../middlewares/auth');
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount,
  deleteAllNotifications
} = require('../controllers/notificationController');

// @route   GET /api/notifications
router.get('/', auth, getNotifications);

// @route   GET /api/notifications/unread-count
router.get('/unread-count', auth, getUnreadCount);

// @route   PUT /api/notifications/read-all
router.put('/read-all', auth, markAllAsRead);

// @route   PUT /api/notifications/read/:id
router.put('/read/:id', auth, markAsRead);

// @route   DELETE /api/notifications/all
router.delete('/all', auth, deleteAllNotifications);

// @route   DELETE /api/notifications/:id
router.delete('/:id', auth, deleteNotification);

module.exports = router;