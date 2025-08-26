const express = require('express');
const router = express.Router();
const { auth } = require('../middlewares/auth');
const {
  register,
  login,
  getMe,
  logout,
  refreshToken,
  googleAuth   // 👈 import googleAuth controller
} = require('../controllers/authController');

// @route   POST /api/auth/register
router.post('/register', register);

// @route   POST /api/auth/login
router.post('/login', login);

// @route   POST /api/auth/google
router.post('/google', googleAuth);   // 👈 add google login/signup route

// @route   GET /api/auth/me
router.get('/me', auth, getMe);

// @route   POST /api/auth/logout
router.post('/logout', auth, logout);

// @route   POST /api/auth/refresh
router.post('/refresh', auth, refreshToken);

module.exports = router;
