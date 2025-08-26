const express = require('express');
const router = express.Router();
const { optionalAuth } = require('../middlewares/auth');
const {
  search,
  searchUsers,
  searchPosts,
  getTrendingTags
} = require('../controllers/searchController');

// @route   GET /api/search
router.get('/', optionalAuth, search);

// @route   GET /api/search/users
router.get('/users', optionalAuth, searchUsers);

// @route   GET /api/search/posts
router.get('/posts', optionalAuth, searchPosts);

// @route   GET /api/search/trending-tags
router.get('/trending-tags', getTrendingTags);

module.exports = router;