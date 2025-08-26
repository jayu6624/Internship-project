import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { api, uploadToCloudinary } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import Input from '../components/Input';

const EditProfile = () => {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    bio: '',
  });
  const [profilePic, setProfilePic] = useState(null);
  const [profilePicPreview, setProfilePicPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        username: user.username || '',
        bio: user.bio || '',
      });
      setProfilePicPreview(user.profilePic || '');
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePic(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      let profilePicUrl = user.profilePic;
      
      if (profilePic) {
        profilePicUrl = await uploadToCloudinary(profilePic);
      }

      const updateData = {
        username: formData.username,
        bio: formData.bio,
        profilePic: profilePicUrl,
      };

      const response = await api.put('/users/update', updateData);
      updateUser(response.data.user);
      navigate(`/profile/${user._id}`);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8" style={{ backgroundColor: 'var(--background-color)' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        <div className="text-center">
          <h1 className="text-3xl font-bold" style={{ color: 'var(--text-color)' }}>Edit Profile</h1>
          <p className="text-sm" style={{ color: 'var(--text-color)' }}>
            Update your profile information
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-300 px-4 py-3 rounded-xl backdrop-blur-sm">
              {error}
            </div>
          )}

          {/* Profile Picture */}
          <div className="flex justify-center">
            <div className="relative">
              <div className="h-32 w-32 rounded-full border-2 border-dashed border-[var(--border-color)] bg-white/5 flex items-center justify-center overflow-hidden backdrop-blur-md">
                {profilePicPreview ? (
                  <img
                    src={profilePicPreview}
                    alt="Profile preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-16 w-16" style={{ color: 'var(--text-color)' }} />
                )}
              </div>
              <label
                htmlFor="profilePic"
                className="absolute bottom-0 right-0 bg-[var(--accent-color)] text-white rounded-full p-3 cursor-pointer hover:bg-[var(--accent-color)]/80 transition-colors"
              >
                <Upload className="h-5 w-5" />
              </label>
              <input
                id="profilePic"
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium" style={{ color: 'var(--text-color)' }}>
                Username
              </label>
              <Input
                id="username"
                name="username"
                type="text"
                required
                value={formData.username}
                onChange={handleChange}
                placeholder="Enter your username"
                className="w-full bg-white/5 border-[var(--border-color)] text-[var(--text-color)] placeholder:text-[var(--text-color)]/50 rounded-xl focus:border-[var(--accent-color)] focus:ring-[var(--accent-color)]/20"
              />
            </div>

            <div>
              <label htmlFor="bio" className="block text-sm font-medium" style={{ color: 'var(--text-color)' }}>
                Bio
              </label>
              <textarea
                id="bio"
                name="bio"
                rows={4}
                value={formData.bio}
                onChange={handleChange}
                placeholder="Tell us about yourself"
                className="flex w-full rounded-xl border border-[var(--border-color)] bg-white/5 px-3 py-2 text-sm text-[var(--text-color)] placeholder:text-[var(--text-color)]/50 focus:border-[var(--accent-color)] focus:ring-[var(--accent-color)]/20 transition-colors"
              />
            </div>
          </div>

          <div className="flex space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(`/profile/${user._id}`)}
              className="flex-1 border-[var(--border-color)] text-[var(--text-color)] hover:bg-white/10"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-[var(--accent-color)] hover:bg-[var(--accent-color)]/80 text-white"
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default EditProfile;