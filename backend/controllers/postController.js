const Post = require('../models/Post');
const User = require('../models/User');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');

// @desc    Create new post
// @route   POST /api/posts/create
// @access  Private
const createPost = async (req, res) => {
  try {
    const { caption, mediaUrl, tags, location } = req.body;
    const userId = req.user._id;

    if (!caption && !mediaUrl) {
      return res.status(400).json({
        message: 'Post must have either caption or media'
      });
    }

    // Determine media type
    let mediaType = '';
    if (mediaUrl) {
      if (mediaUrl.includes('video')) {
        mediaType = 'video';
      } else if (mediaUrl.includes('image')) {
        mediaType = 'image';
      }
    }

    const post = new Post({
      userId,
      caption: caption || '',
      mediaUrl: mediaUrl || '',
      mediaType,
      tags: tags || [],
      location: location || ''
    });

    await post.save();

    // Populate user data
    await post.populate('userId', 'username profilePic');

    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      post
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get user feed
// @route   GET /api/posts/feed
// @access  Private
const getFeed = async (req, res) => {
  try {
    const userId = req.user._id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Get current user's following list
    const currentUser = await User.findById(userId);
    const followingIds = [...currentUser.following, userId]; // Include own posts

    const posts = await Post.find({
      userId: { $in: followingIds },
      isArchived: false
    })
    .populate('userId', 'username profilePic')
    .populate({
      path: 'comments',
      populate: {
        path: 'userId',
        select: 'username profilePic'
      },
      options: { limit: 3, sort: { createdAt: -1 } }
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    res.json({
      success: true,
      posts,
      pagination: {
        page,
        limit,
        hasMore: posts.length === limit
      }
    });
  } catch (error) {
    console.error('Get feed error:', error);
    res.status(500).json({
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get single post
// @route   GET /api/posts/:id
// @access  Public
const getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('userId', 'username profilePic')
      .populate({
        path: 'comments',
        populate: {
          path: 'userId',
          select: 'username profilePic'
        },
        options: { sort: { createdAt: -1 } }
      });

    if (!post) {
      return res.status(404).json({
        message: 'Post not found'
      });
    }

    res.json({
      success: true,
      post
    });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get user posts
// @route   GET /api/posts/user/:userId
// @access  Public
const getUserPosts = async (req, res) => {
  try {
    const userId = req.params.userId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const posts = await Post.find({
      userId,
      isArchived: false
    })
    .populate('userId', 'username profilePic')
    .populate({
      path: 'comments',
      populate: {
        path: 'userId',
        select: 'username profilePic'
      },
      options: { limit: 3, sort: { createdAt: -1 } }
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

    res.json({
      success: true,
      posts,
      pagination: {
        page,
        limit,
        hasMore: posts.length === limit
      }
    });
  } catch (error) {
    console.error('Get user posts error:', error);
    res.status(500).json({
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Like/Unlike post
// @route   PUT /api/posts/like/:id
// @access  Private
const likePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user._id;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: 'Post not found'
      });
    }

    const isLiked = post.likes.includes(userId);

    if (isLiked) {
      // Unlike
      post.likes.pull(userId);
    } else {
      // Like
      post.likes.push(userId);

      // Create notification if not own post
      if (post.userId.toString() !== userId.toString()) {
        await Notification.createNotification({
          userId: post.userId,
          fromUser: userId,
          type: 'like',
          postId: post._id
        });
      }
    }

    await post.save();

    res.json({
      success: true,
      message: isLiked ? 'Post unliked' : 'Post liked',
      isLiked: !isLiked,
      likesCount: post.likes.length
    });
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Delete post
// @route   DELETE /api/posts/:id
// @access  Private
const deletePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user._id;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: 'Post not found'
      });
    }

    // Check if user owns the post
    if (post.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        message: 'Not authorized to delete this post'
      });
    }

    // Delete associated comments
    await Comment.deleteMany({ postId });

    // Delete associated notifications
    await Notification.deleteMany({ postId });

    // Delete the post
    await Post.findByIdAndDelete(postId);

    res.json({
      success: true,
      message: 'Post deleted successfully'
    });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get trending posts
// @route   GET /api/posts/trending
// @access  Public
const getTrendingPosts = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    
    const posts = await Post.getTrendingPosts(limit);

    res.json({
      success: true,
      posts
    });
  } catch (error) {
    console.error('Get trending posts error:', error);
    res.status(500).json({
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Update post
// @route   PUT /api/posts/:id
// @access  Private
const updatePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user._id;
    const { caption, tags, location } = req.body;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: 'Post not found'
      });
    }

    // Check if user owns the post
    if (post.userId.toString() !== userId.toString()) {
      return res.status(403).json({
        message: 'Not authorized to update this post'
      });
    }

    // Update post
    const updatedPost = await Post.findByIdAndUpdate(
      postId,
      {
        ...(caption !== undefined && { caption }),
        ...(tags !== undefined && { tags }),
        ...(location !== undefined && { location })
      },
      { new: true }
    ).populate('userId', 'username profilePic');

    res.json({
      success: true,
      message: 'Post updated successfully',
      post: updatedPost
    });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  createPost,
  getFeed,
  getPost,
  getUserPosts,
  likePost,
  deletePost,
  getTrendingPosts,
  updatePost
};