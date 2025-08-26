import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Upload, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { uploadToCloudinary } from '../utils/api';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    bio: '',
  });
  const [profilePic, setProfilePic] = useState(null);
  const [profilePicPreview, setProfilePicPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { register, loginWithGoogle, loading: authLoading, error: authError } = useAuth();
  const navigate = useNavigate();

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

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      let profilePicUrl = '';
      if (profilePic) {
        profilePicUrl = await uploadToCloudinary(profilePic);
      }

      const userData = {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        bio: formData.bio,
        profilePic: profilePicUrl,
      };

      const result = await register(userData);

      if (result.success) {
        navigate('/');
      } else {
        setError(result.error);
      }
    } catch (error) {
      setError('Failed to upload profile picture');
    }

    setLoading(false);
  };

  const handleGoogleSignUp = async () => {
    setLoading(true);
    setError('');

    const result = await loginWithGoogle();
    if (result.success) {
      setError('Redirecting to Google authentication...');
    } else {
      setError(result.error);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4 sm:p-6">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900">
        <div className="absolute inset-0 opacity-20"></div>
      </div>

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative w-full max-w-md sm:max-w-lg"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl blur-xl opacity-30 transform rotate-6 scale-105"></div>

        <div className="relative bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 sm:p-8 shadow-2xl">
          {/* Header */}
          <div className="text-center mb-4 sm:mb-6">
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1 sm:mb-2">Create Account</h1>
            <p className="text-white/70 text-xs sm:text-sm">Join our community today</p>
          </div>

          {/* Error */}
          {(error || authError) && (
            <div className="mb-3 sm:mb-4 bg-red-500/20 border border-red-500/30 text-red-300 px-4 py-2 sm:py-3 rounded-xl text-xs sm:text-sm backdrop-blur-sm">
              {error || authError}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
            {/* Profile Picture Upload */}
            <div className="flex justify-center">
              <div className="relative">
                <div className="h-20 w-20 sm:h-24 sm:w-24 rounded-full border-2 border-dashed border-white/20 flex items-center justify-center overflow-hidden">
                  {profilePicPreview ? (
                    <img
                      src={profilePicPreview}
                      alt="Profile preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-6 w-6 sm:h-8 sm:w-8 text-white/50" />
                  )}
                </div>
                <label
                  htmlFor="profilePic"
                  className="absolute bottom-0 right-0 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-full p-1.5 sm:p-2 cursor-pointer hover:from-blue-600 hover:to-purple-700"
                >
                  <Upload className="h-3 w-3 sm:h-4 sm:w-4" />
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

            {/* Username */}
            <div className="space-y-1 sm:space-y-2">
              <label htmlFor="username" className="block text-white/90 text-xs sm:text-sm font-medium">
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                value={formData.username}
                onChange={handleChange}
                placeholder="Choose a username"
                className="w-full bg-white/10 border border-white/20 text-white placeholder:text-white/50 rounded-xl px-3 py-2 sm:px-4 sm:py-3 text-sm sm:text-base focus:bg-white/20 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/20 transition-all duration-200"
              />
            </div>

            {/* Email */}
            <div className="space-y-1 sm:space-y-2">
              <label htmlFor="email" className="block text-white/90 text-xs sm:text-sm font-medium">
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className="w-full bg-white/10 border border-white/20 text-white placeholder:text-white/50 rounded-xl px-3 py-2 sm:px-4 sm:py-3 text-sm sm:text-base focus:bg-white/20 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/20 transition-all duration-200"
              />
            </div>

            {/* Bio */}
            <div className="space-y-1 sm:space-y-2">
              <label htmlFor="bio" className="block text-white/90 text-xs sm:text-sm font-medium">
                Bio (optional)
              </label>
              <textarea
                id="bio"
                name="bio"
                rows={3}
                value={formData.bio}
                onChange={handleChange}
                placeholder="Tell us about yourself"
                className="w-full bg-white/10 border border-white/20 text-white placeholder:text-white/50 rounded-xl px-3 py-2 sm:px-4 sm:py-3 text-sm sm:text-base focus:bg-white/20 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/20 transition-all duration-200"
              />
            </div>

            {/* Password */}
            <div className="space-y-1 sm:space-y-2">
              <label htmlFor="password" className="block text-white/90 text-xs sm:text-sm font-medium">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a password"
                className="w-full bg-white/10 border border-white/20 text-white placeholder:text-white/50 rounded-xl px-3 py-2 sm:px-4 sm:py-3 text-sm sm:text-base focus:bg-white/20 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/20 transition-all duration-200"
              />
            </div>

            {/* Confirm Password */}
            <div className="space-y-1 sm:space-y-2">
              <label htmlFor="confirmPassword" className="block text-white/90 text-xs sm:text-sm font-medium">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm your password"
                className="w-full bg-white/10 border border-white/20 text-white placeholder:text-white/50 rounded-xl px-3 py-2 sm:px-4 sm:py-3 text-sm sm:text-base focus:bg-white/20 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-400/20 transition-all duration-200"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || authLoading}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-2 sm:py-3 px-6 rounded-xl shadow-lg transform transition-all duration-200 hover:scale-[1.02] hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          {/* Divider */}
          <div className="my-4 sm:my-6 flex items-center">
            <div className="flex-1 h-px bg-white/20"></div>
            <span className="px-3 text-white/50 text-xs sm:text-sm">or</span>
            <div className="flex-1 h-px bg-white/20"></div>
          </div>

          {/* Google Sign Up */}
          <button
            onClick={handleGoogleSignUp}
            disabled={loading || authLoading}
            className="w-full flex items-center justify-center gap-3 bg-white text-gray-800 font-medium py-2 sm:py-3 px-6 rounded-xl shadow-md hover:bg-gray-100 transform transition-all duration-200 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="Google"
              className="w-4 h-4 sm:w-5 sm:h-5"
            />
            {loading || authLoading ? 'Connecting...' : 'Sign up with Google'}
          </button>

          {/* Sign In Link */}
          <div className="mt-4 sm:mt-6 text-center">
            <p className="text-white/70 text-xs sm:text-sm">
              Already have an account?{' '}
              <Link
                to="/login"
                className="text-blue-400 hover:text-blue-300 font-medium transition-colors duration-200"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;