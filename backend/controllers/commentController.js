const Comment = require('../models/Comment');
const Post = require('../models/Post');
const Notification = require('../models/Notification');

// @desc    Add comment to post
// @route   POST /api/comments/add/:postId
// @access  Private
const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const postId = req.params.postId;
    const userId = req.user._id;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: 'Comment text is required'
      });
    }

    // Check if post exists
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({
        message: 'Post not found'
      });
    }

    // Create comment
    const comment = new Comment({
      userId,
      postId,
      text: text.trim()
    });

    await comment.save();

    // Add comment to post
    post.comments.push(comment._id);
    await post.save();

    // Populate user data
    await comment.populate('userId', 'username profilePic');

    // Create notification if not own post
    if (post.userId.toString() !== userId.toString()) {
      await Notification.createNotification({
        userId: post.userId,
        fromUser: userId,
        type: 'comment',
        postId: post._id,
        commentId: comment._id
      });
    }

    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      comment
    });
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get comments for a post
// @route   GET /api/comments/:postId
// @access  Public
const getComments = async (req, res) => {
  try {
    const postId = req.params.postId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const comments = await Comment.find({ 
      postId,
      parentComment: null // Only get top-level comments
    })
    .populate('userId', 'username profilePic')
    .populate({
      path: 'replies',
      populate: {
        path: 'userId',
        select: 'username profilePic'
      },
      options: { limit: 5, sort: { createdAt: 1 } }
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    res.json({
      success: true,
      comments,
      pagination: {
        page,
        limit,
        hasMore: comments.length === limit
      }
    });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:commentId
// @access  Private
const deleteComment = async (req, res) => {
  try {
    const commentId = req.params.commentId;
    const userId = req.user._id;

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({
        message: 'Comment not found'
      });
    }

    // Check if user owns the comment or the post
    const post = await Post.findById(comment.postId);
    const canDelete = comment.userId.toString() === userId.toString() || 
                     post.userId.toString() === userId.toString();

    if (!canDelete) {
      return res.status(403).json({
        message: 'Not authorized to delete this comment'
      });
    }

    // Remove comment from post
    await Post.findByIdAndUpdate(comment.postId, {
      $pull: { comments: commentId }
    });

    // Delete replies if any
    await Comment.deleteMany({ parentComment: commentId });

    // Delete the comment
    await Comment.findByIdAndDelete(commentId);

    // Delete associated notifications
    await Notification.deleteMany({ commentId });

    res.json({
      success: true,
      message: 'Comment deleted successfully'
    });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Like/Unlike comment
// @route   PUT /api/comments/like/:commentId
// @access  Private
const likeComment = async (req, res) => {
  try {
    const commentId = req.params.commentId;
    const userId = req.user._id;

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({
        message: 'Comment not found'
      });
    }

    const isLiked = comment.likes.includes(userId);

    if (isLiked) {
      // Unlike
      comment.likes.pull(userId);
    } else {
      // Like
      comment.likes.push(userId);

      // Create notification if not own comment
      if (comment.userId.toString() !== userId.toString()) {
        await Notification.createNotification({
          userId: comment.userId,
          fromUser: userId,
          type: 'like',
          commentId: comment._id
        });
      }
    }

    await comment.save();

    res.json({
      success: true,
      message: isLiked ? 'Comment unliked' : 'Comment liked',
      isLiked: !isLiked,
      likesCount: comment.likes.length
    });
  } catch (error) {
    console.error('Like comment error:', error);
    res.status(500).json({
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Reply to comment
// @route   POST /api/comments/reply/:commentId
// @access  Private
const replyToComment = async (req, res) => {
  try {
    const { text } = req.body;
    const parentCommentId = req.params.commentId;
    const userId = req.user._id;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: 'Reply text is required'
      });
    }

    // Check if parent comment exists
    const parentComment = await Comment.findById(parentCommentId);
    if (!parentComment) {
      return res.status(404).json({
        message: 'Comment not found'
      });
    }

    // Create reply
    const reply = new Comment({
      userId,
      postId: parentComment.postId,
      text: text.trim(),
      parentComment: parentCommentId
    });

    await reply.save();

    // Add reply to parent comment
    parentComment.replies.push(reply._id);
    await parentComment.save();

    // Populate user data
    await reply.populate('userId', 'username profilePic');

    // Create notification for parent comment owner
    if (parentComment.userId.toString() !== userId.toString()) {
      await Notification.createNotification({
        userId: parentComment.userId,
        fromUser: userId,
        type: 'comment',
        commentId: reply._id
      });
    }

    res.status(201).json({
      success: true,
      message: 'Reply added successfully',
      comment: reply
    });
  } catch (error) {
    console.error('Reply to comment error:', error);
    res.status(500).json({
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update comment
// @route   PUT /api/comments/:commentId
// @access  Private
const updateComment = async (req, res) => {
  try {
    const { text } = req.body;
    const commentId = req.params.commentId;
    const userId = req.user._id;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: 'Comment text is required'
      });
    }

    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({
        message: 'Comment not found'
      });
    }

    // Check if user owns the comment
    if (comment.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        message: 'Not authorized to update this comment'
      });
    }

    // Update comment
    comment.text = text.trim();
    await comment.save();

    // Populate user data
    await comment.populate('userId', 'username profilePic');

    res.json({
      success: true,
      message: 'Comment updated successfully',
      comment
    });
  } catch (error) {
    console.error('Update comment error:', error);
    res.status(500).json({
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  addComment,
  getComments,
  deleteComment,
  likeComment,
  replyToComment,
  updateComment
};