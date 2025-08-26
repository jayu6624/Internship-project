const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  fromUser: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'From User ID is required']
  },
  type: {
    type: String,
    enum: ['like', 'comment', 'follow', 'mention', 'post'],
    required: [true, 'Notification type is required']
  },
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    default: null
  },
  commentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment',
    default: null
  },
  message: {
    type: String,
    maxlength: [200, 'Message cannot exceed 200 characters']
  },
  read: {
    type: Boolean,
    default: false
  },
  readAt: {
    type: Date
  }
}, {
  timestamps: true
});

// Indexes for better query performance
notificationSchema.index({ userId: 1, createdAt: -1 });
notificationSchema.index({ fromUser: 1 });
notificationSchema.index({ read: 1 });
notificationSchema.index({ type: 1 });

// Compound index for efficient queries
notificationSchema.index({ userId: 1, read: 1, createdAt: -1 });

// Pre-save middleware to set readAt when notification is marked as read
notificationSchema.pre('save', function(next) {
  if (this.isModified('read') && this.read && !this.readAt) {
    this.readAt = new Date();
  }
  next();
});

// Static method to create notification
notificationSchema.statics.createNotification = async function(data) {
  const { userId, fromUser, type, postId, commentId, message } = data;
  
  // Don't create notification if user is notifying themselves
  if (userId.toString() === fromUser.toString()) {
    return null;
  }
  
  // Check if similar notification already exists (to avoid spam)
  const existingNotification = await this.findOne({
    userId,
    fromUser,
    type,
    postId,
    commentId,
    createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Within last 24 hours
  });
  
  if (existingNotification) {
    // Update the existing notification timestamp
    existingNotification.createdAt = new Date();
    existingNotification.read = false;
    existingNotification.readAt = null;
    return await existingNotification.save();
  }
  
  // Create new notification
  return await this.create({
    userId,
    fromUser,
    type,
    postId,
    commentId,
    message
  });
};

// Static method to mark all notifications as read for a user
notificationSchema.statics.markAllAsRead = async function(userId) {
  return await this.updateMany(
    { userId, read: false },
    { 
      read: true, 
      readAt: new Date() 
    }
  );
};

// Static method to get unread count
notificationSchema.statics.getUnreadCount = async function(userId) {
  return await this.countDocuments({ userId, read: false });
};

module.exports = mongoose.model('Notification', notificationSchema);