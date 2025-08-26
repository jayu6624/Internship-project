const crypto = require('crypto');

// Generate random string
const generateRandomString = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

// Validate email format
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Validate username format
const isValidUsername = (username) => {
  const usernameRegex = /^[a-zA-Z0-9_]{3,30}$/;
  return usernameRegex.test(username);
};

// Extract hashtags from text
const extractHashtags = (text) => {
  if (!text) return [];
  const hashtagRegex = /#[\w]+/g;
  const hashtags = text.match(hashtagRegex);
  return hashtags ? hashtags.map(tag => tag.slice(1).toLowerCase()) : [];
};

// Extract mentions from text
const extractMentions = (text) => {
  if (!text) return [];
  const mentionRegex = /@[\w]+/g;
  const mentions = text.match(mentionRegex);
  return mentions ? mentions.map(mention => mention.slice(1).toLowerCase()) : [];
};

// Sanitize text input
const sanitizeText = (text) => {
  if (!text) return '';
  return text.trim().replace(/\s+/g, ' ');
};

// Format date for display
const formatDate = (date) => {
  const now = new Date();
  const diff = now - new Date(date);
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  
  return new Date(date).toLocaleDateString();
};

// Generate slug from text
const generateSlug = (text) => {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

// Paginate results
const paginate = (page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  return { skip, limit: parseInt(limit) };
};

// Calculate engagement rate
const calculateEngagementRate = (likes, comments, followers) => {
  if (followers === 0) return 0;
  return ((likes + comments) / followers) * 100;
};

module.exports = {
  generateRandomString,
  isValidEmail,
  isValidUsername,
  extractHashtags,
  extractMentions,
  sanitizeText,
  formatDate,
  generateSlug,
  paginate,
  calculateEngagementRate
};