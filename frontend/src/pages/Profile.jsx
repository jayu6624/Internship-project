import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Settings, User, Grid, Heart } from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import Button from '../components/Button';

const Profile = () => {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [activeTab, setActiveTab] = useState('posts');

  const isOwnProfile = currentUser?._id === userId;

  useEffect(() => {
    fetchProfile();
    fetchUserPosts();
  }, [userId]);

  const fetchProfile = async () => {
    try {
      const response = await api.get(`/users/${userId}`);
      setProfile(response.data.user);
      setIsFollowing(response.data.user.followers.includes(currentUser?._id));
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const fetchUserPosts = async () => {
    try {
      const response = await api.get(`/posts/user/${userId}`);
      setPosts(response.data.posts);
    } catch (error) {
      console.error('Error fetching user posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    try {
      await api.put(`/users/follow/${userId}`);
      setIsFollowing(!isFollowing);
      setProfile(prev => ({
        ...prev,
        followers: isFollowing
          ? prev.followers.filter(id => id !== currentUser._id)
          : [...prev.followers, currentUser._id]
      }));
    } catch (error) {
      console.error('Error following/unfollowing user:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen" style={{ backgroundColor: 'var(--background-color)' }}>
        <div className="animate-spin rounded-full h-32 w-32 border-t-4 border-[var(--accent-color)] border-b-4 border-[var(--sidebar-bg)]"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-12 bg-white/5 rounded-xl backdrop-blur-md shadow-md" style={{ border: `1px solid ${'var(--border-color)'}` }}>
        <p className="text-lg" style={{ color: 'var(--text-color)' }}>User not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8" style={{ backgroundColor: 'var(--background-color)' }}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="space-y-10"
      >
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-10 p-6 rounded-xl bg-white/10 backdrop-blur-md shadow-lg" style={{ background: 'linear-gradient(135deg, rgba(107, 72, 255, 0.1), rgba(165, 110, 255, 0.1))' }}>
          <div className="flex-shrink-0">
            {profile.profilePic ? (
              <img
                src={profile.profilePic}
                alt={profile.username}
                className="h-40 w-40 rounded-full object-cover border-4 border-[var(--accent-color)] ring-2 ring-[var(--border-color)] shadow-md"
              />
            ) : (
              <div className="h-40 w-40 rounded-full bg-[var(--border-color)] flex items-center justify-center border-4 border-[var(--accent-color)] ring-2 ring-[var(--border-color)] shadow-md">
                <User className="h-20 w-20" style={{ color: 'var(--text-color)' }} />
              </div>
            )}
          </div>

          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
              <h1 className="text-4xl font-bold" style={{ color: 'var(--accent-color)', textShadow: '0 2px 4px rgba(0, 0, 0, 0.2)' }}>
                {profile.username}
              </h1>
              
              <div className="flex space-x-3">
                {isOwnProfile ? (
                  <>
                    <Link to="/edit-profile">
                      <Button variant="outline" className="border-[var(--border-color)] text-[var(--text-color)] hover:bg-white/10">Edit Profile</Button>
                    </Link>
                    <Link to="/settings/account">
                      <Button variant="outline" size="icon" className="border-[var(--border-color)] text-[var(--text-color)] hover:bg-white/10">
                        <Settings className="h-5 w-5" />
                      </Button>
                    </Link>
                  </>
                ) : (
                  <Button
                    onClick={handleFollow}
                    variant={isFollowing ? "outline" : "default"}
                    className={`px-6 py-2 rounded-full ${isFollowing ? 'border-[var(--border-color)] text-[var(--text-color)] hover:bg-white/10' : 'bg-[var(--accent-color)] text-white hover:bg-[var(--accent-color)]/80'}`}
                  >
                    {isFollowing ? 'Unfollow' : 'Follow'}
                  </Button>
                )}
              </div>
            </div>

            <div className="flex justify-center md:justify-start space-x-10 mt-6">
              <div className="text-center">
                <p className="text-2xl font-bold" style={{ color: 'var(--accent-color)' }}>{posts.length}</p>
                <p className="text-lg" style={{ color: 'var(--text-color)' }}>Posts</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold" style={{ color: 'var(--accent-color)' }}>{profile.followers?.length || 0}</p>
                <p className="text-lg" style={{ color: 'var(--text-color)' }}>Followers</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold" style={{ color: 'var(--accent-color)' }}>{profile.following?.length || 0}</p>
                <p className="text-lg" style={{ color: 'var(--text-color)' }}>Following</p>
              </div>
            </div>

            {profile.bio && (
              <p className="mt-6 text-lg" style={{ color: 'var(--text-color)', maxWidth: 'md' }}>
                {profile.bio}
              </p>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-[var(--border-color)]">
          <nav className="flex space-x-10">
            <button
              onClick={() => setActiveTab('posts')}
              className={`flex items-center space-x-2 py-3 px-2 border-b-2 font-semibold text-base ${
                activeTab === 'posts'
                  ? 'border-[var(--accent-color)] text-[var(--accent-color)]'
                  : 'border-transparent text-[var(--text-color)] hover:text-[var(--accent-color)]'
              }`}
            >
              <Grid className="h-5 w-5" />
              <span>Posts</span>
            </button>
            {isOwnProfile && (
              <button
                onClick={() => setActiveTab('liked')}
                className={`flex items-center space-x-2 py-3 px-2 border-b-2 font-semibold text-base ${
                  activeTab === 'liked'
                    ? 'border-[var(--accent-color)] text-[var(--accent-color)]'
                    : 'border-transparent text-[var(--text-color)] hover:text-[var(--accent-color)]'
                }`}
              >
                <Heart className="h-5 w-5" />
                <span>Liked</span>
              </button>
            )}
          </nav>
        </div>

        {/* Content */}
        <div>
          {activeTab === 'posts' && (
            <div className="space-y-8">
              {posts.length > 0 ? (
                posts.map((post) => (
                  <PostCard key={post._id} post={post} />
                ))
              ) : (
                <div className="text-center py-12 bg-white/5 rounded-xl backdrop-blur-md shadow-md" style={{ border: `1px solid ${'var(--border-color)'}` }}>
                  <p className="text-lg" style={{ color: 'var(--text-color)' }}>
                    {isOwnProfile ? "You haven't posted anything yet" : "No posts yet"}
                  </p>
                  {isOwnProfile && (
                    <Link to="/create-post" className="mt-4 inline-block">
                      <Button className="bg-[var(--accent-color)] text-white hover:bg-[var(--accent-color)]/80">Create your first post</Button>
                    </Link>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'liked' && isOwnProfile && (
            <div className="text-center py-12 bg-white/5 rounded-xl backdrop-blur-md shadow-md" style={{ border: `1px solid ${'var(--border-color)'}` }}>
              <p className="text-lg" style={{ color: 'var(--text-color)' }}>
                Liked posts will appear here
              </p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;