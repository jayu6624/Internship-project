const User = require('../models/User');
const Post = require('../models/Post');

// @desc    Search users and posts
// @route   GET /api/search?q=searchTerm
// @access  Public
const search = async (req, res) => {
  try {
    const { q } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        message: 'Search query must be at least 2 characters long'
      });
    }

    const searchTerm = q.trim();
    const searchRegex = new RegExp(searchTerm, 'i');

    // Search users
    const users = await User.find({
      $or: [
        { username: searchRegex },
        { bio: searchRegex }
      ]
    })
    .select('username profilePic bio followerCount')
    .limit(limit)
    .sort({ followerCount: -1 });

    // Search posts
    const posts = await Post.find({
      $or: [
        { caption: searchRegex },
        { tags: { $in: [searchRegex] } }
      ],
      isArchived: false,
      visibility: 'public'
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
      users,
      posts,
      searchTerm,
      pagination: {
        page,
        limit,
        hasMore: posts.length === limit
      }
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Search users only
// @route   GET /api/search/users?q=searchTerm
// @access  Public
const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        message: 'Search query must be at least 2 characters long'
      });
    }

    const searchTerm = q.trim();
    const searchRegex = new RegExp(searchTerm, 'i');

    const users = await User.find({
      $or: [
        { username: searchRegex },
        { bio: searchRegex }
      ]
    })
    .select('username profilePic bio followerCount followingCount')
    .sort({ followerCount: -1 })
    .skip(skip)
    .limit(limit);

    res.json({
      success: true,
      users,
      searchTerm,
      pagination: {
        page,
        limit,
        hasMore: users.length === limit
      }
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Search posts only
// @route   GET /api/search/posts?q=searchTerm
// @access  Public
const searchPosts = async (req, res) => {
  try {
    const { q } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        message: 'Search query must be at least 2 characters long'
      });
    }

    const searchTerm = q.trim();
    const searchRegex = new RegExp(searchTerm, 'i');

    const posts = await Post.find({
      $or: [
        { caption: searchRegex },
        { tags: { $in: [searchRegex] } }
      ],
      isArchived: false,
      visibility: 'public'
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
      searchTerm,
      pagination: {
        page,
        limit,
        hasMore: posts.length === limit
      }
    });
  } catch (error) {
    console.error('Search posts error:', error);
    res.status(500).json({
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Get trending hashtags
// @route   GET /api/search/trending-tags
// @access  Public
const getTrendingTags = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    // Get trending hashtags from the last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const trendingTags = await Post.aggregate([
      {
        $match: {
          createdAt: { $gte: sevenDaysAgo },
          tags: { $exists: true, $ne: [] },
          isArchived: false,
          visibility: 'public'
        }
      },
      {
        $unwind: '$tags'
      },
      {
        $group: {
          _id: '$tags',
          count: { $sum: 1 },
          posts: { $addToSet: '$_id' }
        }
      },
      {
        $project: {
          tag: '$_id',
          count: 1,
          postCount: { $size: '$posts' }
        }
      },
      {
        $sort: { count: -1 }
      },
      {
        $limit: limit
      }
    ]);

    res.json({
      success: true,
      tags: trendingTags
    });
  } catch (error) {
    console.error('Get trending tags error:', error);
    res.status(500).json({
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  search,
  searchUsers,
  searchPosts,
  getTrendingTags
};