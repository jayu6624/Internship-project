import { useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import Button from '../components/Button';
import Input from '../components/Input';

const AccountSettings = () => {
  const { user } = useAuth();
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [privacySettings, setPrivacySettings] = useState({
    isPrivate: false,
    allowComments: true,
    allowMessages: true,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePrivacyChange = (e) => {
    setPrivacySettings({
      ...privacySettings,
      [e.target.name]: e.target.checked,
    });
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('New passwords do not match');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await api.put('/users/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      
      setSuccess('Password updated successfully');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update password');
    } finally {
      setLoading(false);
    }
  };

  const handlePrivacySubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await api.put('/users/privacy-settings', privacySettings);
      setSuccess('Privacy settings updated successfully');
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update privacy settings');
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
        <div>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--text-color)' }}>Account Settings</h1>
          <p className="text-sm" style={{ color: 'var(--text-color)' }}>
            Manage your account security and privacy
          </p>
        </div>

        {(error || success) && (
          <div className={`px-4 py-3 rounded-lg ${
            error 
              ? 'bg-red-500/10 border border-red-500/20 text-red-300'
              : 'bg-green-500/10 border border-green-500/20 text-green-300'
          } backdrop-blur-sm`}>
            {error || success}
          </div>
        )}

        {/* Change Password */}
        <div className="bg-white/5 backdrop-blur-md border border-[var(--border-color)] rounded-xl p-6 shadow-lg">
          <h2 className="text-xl font-semibold" style={{ color: 'var(--text-color)' }}>Change Password</h2>
          <form onSubmit={handlePasswordSubmit} className="space-y-5 mt-4">
            <div>
              <label htmlFor="currentPassword" className="block text-sm font-medium" style={{ color: 'var(--text-color)' }}>
                Current Password
              </label>
              <Input
                id="currentPassword"
                name="currentPassword"
                type="password"
                required
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                placeholder="Enter current password"
                className="w-full bg-white/5 border-[var(--border-color)] text-[var(--text-color)] placeholder:text-[var(--text-color)]/50 rounded-xl focus:border-[var(--accent-color)] focus:ring-[var(--accent-color)]/20"
              />
            </div>

            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium" style={{ color: 'var(--text-color)' }}>
                New Password
              </label>
              <Input
                id="newPassword"
                name="newPassword"
                type="password"
                required
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                placeholder="Enter new password"
                className="w-full bg-white/5 border-[var(--border-color)] text-[var(--text-color)] placeholder:text-[var(--text-color)]/50 rounded-xl focus:border-[var(--accent-color)] focus:ring-[var(--accent-color)]/20"
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium" style={{ color: 'var(--text-color)' }}>
                Confirm New Password
              </label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                placeholder="Confirm new password"
                className="w-full bg-white/5 border-[var(--border-color)] text-[var(--text-color)] placeholder:text-[var(--text-color)]/50 rounded-xl focus:border-[var(--accent-color)] focus:ring-[var(--accent-color)]/20"
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full bg-[var(--accent-color)] hover:bg-[var(--accent-color)]/80 text-white rounded-xl">
              {loading ? 'Updating...' : 'Update Password'}
            </Button>
          </form>
        </div>

        {/* Privacy Settings */}
        <div className="bg-white/5 backdrop-blur-md border border-[var(--border-color)] rounded-xl p-6 shadow-lg">
          <h2 className="text-xl font-semibold" style={{ color: 'var(--text-color)' }}>Privacy Settings</h2>
          <form onSubmit={handlePrivacySubmit} className="space-y-5 mt-4">
            <div className="flex items-center justify-between">
              <div>
                <label htmlFor="isPrivate" className="text-sm font-medium" style={{ color: 'var(--text-color)' }}>
                  Private Account
                </label>
                <p className="text-sm" style={{ color: 'var(--text-color)' }}>
                  Only approved followers can see your posts
                </p>
              </div>
              <input
                id="isPrivate"
                name="isPrivate"
                type="checkbox"
                checked={privacySettings.isPrivate}
                onChange={handlePrivacyChange}
                className="h-5 w-5 text-[var(--accent-color)] focus:ring-[var(--accent-color)]/20 border-[var(--border-color)] rounded"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label htmlFor="allowComments" className="text-sm font-medium" style={{ color: 'var(--text-color)' }}>
                  Allow Comments
                </label>
                <p className="text-sm" style={{ color: 'var(--text-color)' }}>
                  Let others comment on your posts
                </p>
              </div>
              <input
                id="allowComments"
                name="allowComments"
                type="checkbox"
                checked={privacySettings.allowComments}
                onChange={handlePrivacyChange}
                className="h-5 w-5 text-[var(--accent-color)] focus:ring-[var(--accent-color)]/20 border-[var(--border-color)] rounded"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <label htmlFor="allowMessages" className="text-sm font-medium" style={{ color: 'var(--text-color)' }}>
                  Allow Messages
                </label>
                <p className="text-sm" style={{ color: 'var(--text-color)' }}>
                  Let others send you direct messages
                </p>
              </div>
              <input
                id="allowMessages"
                name="allowMessages"
                type="checkbox"
                checked={privacySettings.allowMessages}
                onChange={handlePrivacyChange}
                className="h-5 w-5 text-[var(--accent-color)] focus:ring-[var(--accent-color)]/20 border-[var(--border-color)] rounded"
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full bg-[var(--accent-color)] hover:bg-[var(--accent-color)]/80 text-white rounded-xl">
              {loading ? 'Saving...' : 'Save Privacy Settings'}
            </Button>
          </form>
        </div>

        {/* Account Information */}
        <div className="bg-white/5 backdrop-blur-md border border-[var(--border-color)] rounded-xl p-6 shadow-lg">
          <h2 className="text-xl font-semibold" style={{ color: 'var(--text-color)' }}>Account Information</h2>
          <div className="space-y-4 mt-4">
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--text-color)' }}>Username</p>
              <p className="text-sm" style={{ color: 'var(--text-color)' }}>{user?.username}</p>
            </div>
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--text-color)' }}>Email</p>
              <p className="text-sm" style={{ color: 'var(--text-color)' }}>{user?.email}</p>
            </div>
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--text-color)' }}>Member since</p>
              <p className="text-sm" style={{ color: 'var(--text-color)' }}>
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AccountSettings;