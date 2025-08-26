import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Share, MoreHorizontal, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import Button from './Button';

const PostCard = ({ post, onUpdate }) => {
  const { user } = useAuth();
  // Ensure post.likes is treated as an array, default to empty array if not
  const likesArray = Array.isArray(post.likes) ? post.likes : [];
  const [isLiked, setIsLiked] = useState(likesArray.includes(user?._id));
  const [likesCount, setLikesCount] = useState(likesArray.length);
  const [showComments, setShowComments] = useState(false);
  const [comment, setComment] = useState('');

  const handleLike = async () => {
    try {
      await api.put(`/posts/like/${post._id}`);
      setIsLiked(!isLiked);
      setLikesCount(isLiked ? likesCount - 1 : likesCount + 1);
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;

    try {
      const response = await api.post(`/comments/add/${post._id}`, {
        text: comment,
      });
      setComment('');
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-white/5 border border-[var(--border-color)] rounded-xl overflow-hidden mb-6 backdrop-blur-md shadow-lg"
    >
      {/* Post Header */}
      <div className="flex items-center justify-between p-4">
        <Link
          to={`/profile/${post.userId._id}`}
          className="flex items-center space-x-3"
        >
          {post.userId.profilePic ? (
            <img
              src={post.userId.profilePic}
              alt={post.userId.username}
              className="h-10 w-10 rounded-full object-cover ring-1 ring-[var(--border-color)]"
            />
          ) : (
            <div className="h-10 w-10 rounded-full bg-[var(--border-color)] flex items-center justify-center">
              <User className="h-5 w-5" style={{ color: 'var(--text-color)' }} />
            </div>
          )}
          <div>
            <p className="font-semibold" style={{ color: 'var(--text-color)' }}>{post.userId.username}</p>
            <p className="text-sm" style={{ color: 'var(--text-color)' }}>
              {formatDate(post.createdAt)}
            </p>
          </div>
        </Link>
        <Button variant="ghost" size="icon" className="hover:bg-[var(--accent-color)]/10">
          <MoreHorizontal className="h-4 w-4" style={{ color: 'var(--text-color)' }} />
        </Button>
      </div>

      {/* Post Content */}
      {post.caption && (
        <div className="px-4 pb-2">
          <p className="text-[var(--text-color)]">{post.caption}</p>
        </div>
      )}

      {/* Post Media */}
      {post.mediaUrl && (
        <div className="relative">
          <img
            src={post.mediaUrl}
            alt="Post content"
            className="w-full max-h-96 object-cover rounded-xl"
          />
        </div>
      )}

      {/* Post Actions */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLike}
              className={`flex items-center space-x-1 ${isLiked ? 'text-red-500' : ''}`}
            >
              <Heart
                className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`}
              />
              <span style={{ color: 'var(--text-color)' }}>{likesCount}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowComments(!showComments)}
              className="flex items-center space-x-1"
            >
              <MessageCircle className="h-5 w-5" style={{ color: 'var(--text-color)' }} />
              <span style={{ color: 'var(--text-color)' }}>{post.comments?.length || 0}</span>
            </Button>
            <Button variant="ghost" size="sm" className="hover:bg-[var(--accent-color)]/10">
              <Share className="h-5 w-5" style={{ color: 'var(--text-color)' }} />
            </Button>
          </div>
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="mt-4 space-y-3">
            {post.comments?.map((comment) => (
              <div key={comment._id} className="flex items-start space-x-2">
                <Link to={`/profile/${comment.userId._id}`}>
                  {comment.userId.profilePic ? (
                    <img
                      src={comment.userId.profilePic}
                      alt={comment.userId.username}
                      className="h-6 w-6 rounded-full object-cover ring-1 ring-[var(--border-color)]"
                    />
                  ) : (
                    <div className="h-6 w-6 rounded-full bg-[var(--border-color)] flex items-center justify-center">
                      <User className="h-3 w-3" style={{ color: 'var(--text-color)' }} />
                    </div>
                  )}
                </Link>
                <div className="flex-1">
                  <p className="text-sm">
                    <Link
                      to={`/profile/${comment.userId._id}`}
                      className="font-semibold hover:underline"
                      style={{ color: 'var(--text-color)' }}
                    >
                      {comment.userId.username}
                    </Link>{' '}
                    <span style={{ color: 'var(--text-color)' }}>{comment.text}</span>
                  </p>
                  <p className="text-xs" style={{ color: 'var(--text-color)' }}>
                    {formatDate(comment.createdAt)}
                  </p>
                </div>
              </div>
            ))}

            {/* Add Comment */}
            <form onSubmit={handleComment} className="flex items-center space-x-2">
              <input
                type="text"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add a comment..."
                className="flex-1 bg-white/5 rounded-xl px-4 py-2 text-sm text-[var(--text-color)] placeholder:text-[var(--text-color)]/50 focus:border-[var(--accent-color)] focus:ring-[var(--accent-color)]/20 border-[var(--border-color)]"
              />
              <Button type="submit" size="sm" disabled={!comment.trim()} className="bg-[var(--accent-color)] text-white hover:bg-[var(--accent-color)]/80">
                Post
              </Button>
            </form>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default PostCard;