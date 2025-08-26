const express = require('express');
const router = express.Router();
const { auth } = require('../middlewares/auth');
const {
  addComment,
  getComments,
  deleteComment,
  likeComment,
  replyToComment,
  updateComment
} = require('../controllers/commentController');

// @route   POST /api/comments/add/:postId
router.post('/add/:postId', auth, addComment);

// @route   GET /api/comments/:postId
router.get('/:postId', getComments);

// @route   POST /api/comments/reply/:commentId
router.post('/reply/:commentId', auth, replyToComment);

// @route   PUT /api/comments/like/:commentId
router.put('/like/:commentId', auth, likeComment);

// @route   PUT /api/comments/:commentId
router.put('/:commentId', auth, updateComment);

// @route   DELETE /api/comments/:commentId
router.delete('/:commentId', auth, deleteComment);

module.exports = router;