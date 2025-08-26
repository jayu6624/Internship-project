const express = require('express');
const router = express.Router();
const { auth, optionalAuth } = require('../middlewares/auth');
const {
  createPost,
  getFeed,
  getPost,
  getUserPosts,
  likePost,
  deletePost,
  getTrendingPosts,
  updatePost
} = require('../controllers/postController');

// @route   GET /api/posts/trending
router.get('/trending', getTrendingPosts);

// @route   GET /api/posts/feed
router.get('/feed', auth, getFeed);

// @route   POST /api/posts/create
router.post('/create', auth, createPost);

// @route   GET /api/posts/user/:userId
router.get('/user/:userId', getUserPosts);

// @route   GET /api/posts/:id
router.get('/:id', optionalAuth, getPost);

// @route   PUT /api/posts/like/:id
router.put('/like/:id', auth, likePost);

// @route   PUT /api/posts/:id
router.put('/:id', auth, updatePost);

// @route   DELETE /api/posts/:id
router.delete('/:id', auth, deletePost);

module.exports = router;