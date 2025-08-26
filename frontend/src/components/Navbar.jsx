import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Bell, User, LogOut, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showDropdown, setShowDropdown] = useState(false); // Default to hidden

  const handleLogout = () => {
    logout();
    navigate('/login');
    setShowDropdown(false); // Ensure dropdown closes on logout
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-16 w-full">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-[var(--navbar-bg)] via-[var(--accent-color)] to-[var(--sidebar-bg)] w-full">
        <div className="absolute inset-0 opacity-20 bg-[var(--border-color)] w-full" ></div>
      </div>

      {/* Navbar Content */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative w-full mx-auto px-4 sm:px-6 lg:px-8 h-full bg-white/10 backdrop-blur-xl border-b border-[var(--border-color)] shadow-lg w-full"
      >
        <div className="flex justify-between items-center h-full">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              className="text-2xl font-bold"
              style={{ color: 'var(--text-color)' }}
            >
              SocialApp
            </motion.div>
          </Link>

          {/* Search Bar */}
          <div className="flex-1 max-w-md mx-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2" style={{ color: 'var(--text-color)' }} />
              <input
                type="text"
                placeholder="Search users and posts..."
                className="w-full pl-10 pr-4 py-2 bg-white/10 border border-[var(--border-color)] text-[var(--text-color)] placeholder:text-[var(--text-color)]/50 rounded-xl focus:bg-white/20 focus:border-[var(--accent-color)] focus:ring-2 focus:ring-[var(--accent-color)]/20 transition-all duration-200"
              />
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-4">
            {/* Notifications */}
            <Link to="/notifications">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                className="relative p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-all duration-200"
              >
                <Bell className="h-5 w-5" style={{ color: 'var(--text-color)' }} />
                <span className="absolute -top-1 -right-1 bg-[var(--accent-color)] text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  3
                </span>
              </motion.div>
            </Link>

            {/* User Dropdown */}
            <div className="relative">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowDropdown(!showDropdown)}
                className="p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-all duration-200 cursor-pointer"
              >
                {user?.profilePic ? (
                  <img
                    src={user.profilePic}
                    alt={user.username}
                    className="h-8 w-8 rounded-full object-cover ring-1 ring-[var(--border-color)]"
                  />
                ) : (
                  <User className="h-5 w-5" style={{ color: 'var(--text-color)' }} />
                )}
              </motion.div>

              {/* Dropdown conditionally rendered */}
              {showDropdown && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="absolute right-0 mt-2 w-48 bg-white/10 backdrop-blur-xl border border-[var(--border-color)] rounded-xl shadow-2xl py-1 z-50"
                  onMouseLeave={() => setShowDropdown(false)} // Optional: Close on mouse leave
                >
                  <Link
                    to={`/profile/${user?._id}`}
                    className="flex items-center px-4 py-2 text-sm text-[var(--text-color)] hover:bg-white/20 transition-all duration-200"
                    onClick={() => setShowDropdown(false)}
                  >
                    <User className="h-4 w-4 mr-2" style={{ color: 'var(--text-color)' }} />
                    Profile
                  </Link>
                  <Link
                    to="/settings/account"
                    className="flex items-center px-4 py-2 text-sm text-[var(--text-color)] hover:bg-white/20 transition-all duration-200"
                    onClick={() => setShowDropdown(false)}
                  >
                    <Settings className="h-4 w-4 mr-2" style={{ color: 'var(--text-color)' }} />
                    Settings
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-2 text-sm text-[var(--accent-color)] hover:bg-white/20 transition-all duration-200"
                  >
                    <LogOut className="h-4 w-4 mr-2" style={{ color: 'var(--accent-color)' }} />
                    Logout
                  </button>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </nav>
  );
};

export default Navbar;