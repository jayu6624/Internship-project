const express = require('express');
const router = express.Router();
const { auth } = require('../middlewares/auth');
const {
  getUserProfile,
  updateProfile,
  followUser,
  getUserFollowers,
  getUserFollowing,
  changePassword,
  updatePrivacySettings,
  getSuggestedUsers
} = require('../controllers/userController');

// @route   GET /api/users/suggestions
router.get('/suggestions', auth, getSuggestedUsers);

// @route   GET /api/users/:id
router.get('/:id', getUserProfile);

// @route   PUT /api/users/update
router.put('/update', auth, updateProfile);

// @route   PUT /api/users/follow/:id
router.put('/follow/:id', auth, followUser);

// @route   GET /api/users/:id/followers
router.get('/:id/followers', getUserFollowers);

// @route   GET /api/users/:id/following
router.get('/:id/following', getUserFollowing);

// @route   PUT /api/users/change-password
router.put('/change-password', auth, changePassword);

// @route   PUT /api/users/privacy-settings
router.put('/privacy-settings', auth, updatePrivacySettings);

module.exports = router;