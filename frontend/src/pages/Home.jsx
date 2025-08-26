import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { api } from '../utils/api';
import PostCard from '../components/PostCard';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Dummy data with images and videos
  const dummyData = [
    { 
      _id: '1', 
      caption: 'Sunset vibes 🌅', 
      mediaUrl: 'data:image/jpeg;base64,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', 
      mediaType: 'image', 
      likes: [1, 2, 3], 
      comments: [{ _id: 'c1', text: 'Beautiful!', userId: { _id: 'u1', username: 'johndoe', profilePic: 'https://via.placeholder.com/150' }, createdAt: '2025-08-24T10:00:00Z' }], 
      createdAt: '2025-08-24T10:00:00Z', 
      userId: { _id: 'u1', username: 'johndoe', profilePic: 'https://t3.ftcdn.net/jpg/02/43/12/34/360_F_243123463_zTooub557xEWABDLk0jJklDyLSGl2jrr.jpg' } 
    },
    { 
      _id: '2', 
      caption: 'Morning workout 🎥', 
      mediaUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSOxWgLbFiXFlR7ab2q-IADsaGyho99fJhwOg&s', 
      mediaType: 'video', 
      likes: [1, 2], 
      comments: [{ _id: 'c2', text: 'Great effort!', userId: { _id: 'u2', username: 'janedoe', profilePic: 'https://via.placeholder.com/150' }, createdAt: '2025-08-23T14:30:00Z' }], 
      createdAt: '2025-08-23T14:30:00Z', 
      userId: { _id: 'u2', username: 'janedoe', profilePic: 'https://via.placeholder.com/150' } 
    },
    { 
      _id: '3', 
      caption: 'City lights at night 🌃', 
      mediaUrl: 'https://thumbs.dreamstime.com/b/night-city-lights-suburbs-dark-night-skyline-city-lights-fill-all-streets-highways-roads-like-veins-last-113784151.jpg', 
      mediaType: 'image', 
      likes: [1, 2, 3, 4], 
      comments: [{ _id: 'c3', text: 'Amazing view!', userId: { _id: 'u3', username: 'travelbug', profilePic: 'https://via.placeholder.com/150' }, createdAt: '2025-08-22T20:15:00Z' }], 
      createdAt: '2025-08-22T20:15:00Z', 
      userId: { _id: 'u3', username: 'travelbug', profilePic: 'https://via.placeholder.com/150' } 
    },
  ];

  useEffect(() => {
    // Simulate fetching posts with dummy data
    setPosts(dummyData);
    setHasMore(false); // No more posts to load for demo
    setLoading(false);
  }, []);

  const fetchPosts = async (pageNum = 1) => {
    try {
      const response = await api.get(`/posts/feed?page=${pageNum}&limit=10`);
      const newPosts = response.data.posts;
      
      if (pageNum === 1) {
        setPosts(newPosts);
      } else {
        setPosts(prev => [...prev, ...newPosts]);
      }
      
      setHasMore(newPosts.length === 10);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching posts:', error);
      setLoading(false);
    }
  };

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchPosts(nextPage);
  };

  const handlePostUpdate = () => {
    fetchPosts(1);
    setPage(1);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen" style={{ backgroundColor: 'var(--background-color)' }}>
        <div className="animate-spin rounded-full h-32 w-32 border-t-4 border-[var(--accent-color)] border-b-4 border-[var(--sidebar-bg)]"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8" style={{ backgroundColor: 'var(--background-color)' }}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        <div className="text-center mb-8 p-6 rounded-xl bg-white/10 backdrop-blur-md shadow-lg" style={{ background: 'linear-gradient(135deg, rgba(107, 72, 255, 0.1), rgba(165, 110, 255, 0.1))' }}>
          <h1 className="text-4xl font-bold" style={{ color: 'var(--accent-color)', textShadow: '0 2px 4px rgba(0, 0, 0, 0.2)' }}>Your Feed</h1>
          <p className="text-lg" style={{ color: 'var(--text-color)' }}>
            Discover what your friends are sharing
          </p>
        </div>

        {posts.length === 0 ? (
          <div className="text-center py-12 bg-white/5 rounded-xl backdrop-blur-md shadow-md" style={{ border: `1px solid ${'var(--border-color)'}` }}>
            <p className="text-lg" style={{ color: 'var(--text-color)' }}>
              No posts to show. Follow some users to see their posts here!
            </p>
          </div>
        ) : (
          <>
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onUpdate={handlePostUpdate}
              />
            ))}

            {hasMore && (
              <div className="text-center py-8">
                <button
                  onClick={loadMore}
                  className="bg-gradient-to-r from-[var(--accent-color)] to-[var(--sidebar-bg)] text-white px-8 py-3 rounded-full hover:from-[var(--accent-color)]/80 hover:to-[var(--sidebar-bg)]/80 transition-all duration-300 shadow-md"
                >
                  Load More
                </button>
              </div>
            )}
          </>
        )}
      </motion.div>
    </div>
  );
};

export default Home;