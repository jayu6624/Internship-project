import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../utils/api';
import PostCard from '../components/PostCard';
import Input from '../components/Input';

const Explore = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState({ users: [], posts: [] });
  const [trendingPosts, setTrendingPosts] = useState([]);
  const [loading, setLoading] = useState(false);

  // Dummy data inspired by Instagram Explore
  const dummyData = {
    users: [
      { _id: '1', username: 'johndoe', profilePic: 'https://via.placeholder.com/150', bio: 'Photographer & traveler', followers: 1500 },
      { _id: '2', username: 'janedoe', profilePic: 'https://via.placeholder.com/150', bio: 'Fitness enthusiast', followers: 800 },
      { _id: '3', username: 'travelbug', profilePic: 'https://via.placeholder.com/150', bio: 'Exploring the world', followers: 2000 },
    ],
    posts: [
      { _id: '1', caption: 'Sunset vibes 🌅', mediaUrl: 'https://via.placeholder.com/400x400', likes: 120, comments: 15, createdAt: '2025-08-24T10:00:00Z', userId: { _id: 'u1', username: 'johndoe', profilePic: 'https://via.placeholder.com/150' } },
      { _id: '2', caption: 'Coffee time ☕', mediaUrl: 'https://via.placeholder.com/400x400', likes: 85, comments: 10, createdAt: '2025-08-23T14:30:00Z', userId: { _id: 'u2', username: 'janedoe', profilePic: 'https://via.placeholder.com/150' } },
      { _id: '3', caption: 'City lights at night 🌃', mediaUrl: 'https://via.placeholder.com/400x400', likes: 200, comments: 25, createdAt: '2025-08-22T20:15:00Z', userId: { _id: 'u3', username: 'travelbug', profilePic: 'https://via.placeholder.com/150' } },
    ],
  };

  useEffect(() => {
    // Simulate fetching trending posts with dummy data
    setTrendingPosts(dummyData.posts);
  }, []);

  useEffect(() => {
    if (searchTerm.trim()) {
      const debounceTimer = setTimeout(() => {
        handleSearch();
      }, 500);
      return () => clearTimeout(debounceTimer);
    } else {
      setSearchResults({ users: [], posts: [] });
    }
  }, [searchTerm]);

  const fetchTrendingPosts = async () => {
    try {
      const response = await api.get('/posts/trending');
      setTrendingPosts(response.data.posts);
    } catch (error) {
      console.error('Error fetching trending posts:', error);
      setTrendingPosts(dummyData.posts); // Fallback to dummy data
    }
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    
    setLoading(true);
    try {
      // Simulate search with dummy data
      const filteredUsers = dummyData.users.filter(user =>
        user.username.toLowerCase().includes(searchTerm.toLowerCase())
      );
      const filteredPosts = dummyData.posts.filter(post =>
        post.caption.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setSearchResults({ users: filteredUsers, posts: filteredPosts });
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8" style={{ backgroundColor: 'var(--background-color)' }}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        <div className="text-center">
          <h1 className="text-3xl font-bold" style={{ color: 'var(--text-color)' }}>Explore</h1>
          <div className="max-w-md mx-auto relative mt-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2" style={{ color: 'var(--text-color)' }} />
            <Input
              type="text"
              placeholder="Search users and posts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-full bg-white/5 border-[var(--border-color)] text-[var(--text-color)] placeholder:text-[var(--text-color)]/50 rounded-xl focus:border-[var(--accent-color)] focus:ring-[var(--accent-color)]/20"
            />
          </div>
        </div>

        {searchTerm && (
          <div className="space-y-6">
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--accent-color)] mx-auto"></div>
              </div>
            ) : (
              <>
                {/* Users Results */}
                {searchResults.users.length > 0 && (
                  <div>
                    <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--text-color)' }}>Users</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {searchResults.users.map((user) => (
                        <Link
                          key={user._id}
                          to={`/profile/${user._id}`}
                          className="flex items-center space-x-3 p-4 bg-white/5 border border-[var(--border-color)] rounded-xl hover:bg-[var(--accent-color)]/10 transition-colors backdrop-blur-md"
                        >
                          {user.profilePic ? (
                            <img
                              src={user.profilePic}
                              alt={user.username}
                              className="h-12 w-12 rounded-full object-cover"
                            />
                          ) : (
                            <div className="h-12 w-12 rounded-full bg-[var(--border-color)] flex items-center justify-center">
                              <User className="h-6 w-6" style={{ color: 'var(--text-color)' }} />
                            </div>
                          )}
                          <div>
                            <p className="font-semibold" style={{ color: 'var(--text-color)' }}>{user.username}</p>
                            <p className="text-sm" style={{ color: 'var(--text-color)' }}>
                              {user.followers || 0} followers
                            </p>
                            {user.bio && (
                              <p className="text-sm" style={{ color: 'var(--text-color)' }} truncate>
                                {user.bio}
                              </p>
                            )}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Posts Results */}
                {searchResults.posts.length > 0 && (
                  <div>
                    <h2 className="text-xl font-semibold mb-4" style={{ color: 'var(--text-color)' }}>Posts</h2>
                    <div className="space-y-6">
                      {searchResults.posts.map((post) => (
                        <PostCard key={post._id} post={post} />
                      ))}
                    </div>
                  </div>
                )}

                {searchResults.users.length === 0 && searchResults.posts.length === 0 && (
                  <div className="text-center py-8">
                    <p className="text-sm" style={{ color: 'var(--text-color)' }}>
                      No results found for "{searchTerm}"
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Trending Posts */}
        {!searchTerm && (
          <div>
            <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--text-color)' }}>Trending Posts</h2>
            {trendingPosts.length > 0 ? (
              <div className="space-y-6">
                {trendingPosts.map((post) => (
                  <PostCard key={post._id} post={post} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm" style={{ color: 'var(--text-color)' }}>
                  No trending posts available
                </p>
              </div>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default Explore;