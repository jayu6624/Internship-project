import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../utils/api';
import PostCard from '../components/PostCard';
import Button from '../components/Button';

const SinglePost = () => {
  const { postId } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPost();
  }, [postId]);

  const fetchPost = async () => {
    try {
      const response = await api.get(`/posts/${postId}`);
      setPost(response.data.post);
    } catch (error) {
      setError('Post not found');
      console.error('Error fetching post:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePostUpdate = () => {
    fetchPost();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="text-center py-12">
          <p className="text-muted-foreground text-lg mb-4">{error}</p>
          <Link to="/">
            <Button>Go back to feed</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex items-center space-x-4">
          <Link to="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-foreground">Post</h1>
        </div>

        {/* Post */}
        <PostCard post={post} onUpdate={handlePostUpdate} />

        {/* Related Posts */}
        <div className="mt-12">
          <h2 className="text-xl font-semibold mb-6">
            More from {post.userId.username}
          </h2>
          <div className="grid grid-cols-3 gap-1">
            {/* Placeholder for related posts grid */}
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="aspect-square bg-muted rounded-lg flex items-center justify-center"
              >
                <User className="h-8 w-8 text-muted-foreground" />
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SinglePost;