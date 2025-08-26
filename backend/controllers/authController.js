const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const { uploadToCloudinary } = require('../config/cloudinary');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: '30d'
  });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    const { username, email, password, bio, profilePic } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      return res.status(400).json({
        message: existingUser.email === email
          ? 'Email already registered'
          : 'Username already taken'
      });
    }

    // Create user
    const user = new User({
      username,
      email,
      password,
      bio: bio || '',
      profilePic: profilePic || ''
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id);

    // Return user data without password
    const userData = user.toObject();
    delete userData.password;

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: userData
    });
  } catch (error) {
    console.error('Registration error:', error.message, error.stack);
    res.status(500).json({
      message: 'Server error during registration',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res.status(400).json({
        message: 'Please provide email and password'
      });
    }

    // Check if user exists and get password
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Invalid email or password'
      });
    }

    // Update last active
    user.lastActive = new Date();
    await user.save();

    // Return user data without password
    const userData = user.toObject();
    delete userData.password;

    res.json({
      success: true,
      message: 'Login successful',
      token: generateToken(user._id),
      user: userData
    });
  } catch (error) {
    console.error('Login error:', error.message, error.stack);
    res.status(500).json({
      message: 'Server error during login',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Google Signup/Login
// @route   POST /api/auth/google
// @access  Public
const googleAuth = async (req, res) => {
  try {
    const { tokenId } = req.body;

    // Validate input
    if (!tokenId) {
      console.error('No tokenId provided in request');
      return res.status(400).json({
        message: 'Google token ID is required'
      });
    }

    // Validate environment variables
    if (!process.env.GOOGLE_CLIENT_ID) {
      console.error('GOOGLE_CLIENT_ID is not set in environment variables');
      return res.status(500).json({
        message: 'Server configuration error: Missing Google Client ID'
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is not set in environment variables');
      return res.status(500).json({
        message: 'Server configuration error: Missing JWT Secret'
      });
    }

    console.log('Received tokenId:', tokenId);
    console.log('GOOGLE_CLIENT_ID:', process.env.GOOGLE_CLIENT_ID);
    console.log('Token payload before verification:', JSON.stringify(require('jsonwebtoken').decode(tokenId), null, 2));

    // Verify Google token
    let ticket;
    try {
      ticket = await client.verifyIdToken({
        idToken: tokenId,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
    } catch (error) {
      console.error('Token verification error:', error.message, error.stack);
      return res.status(400).json({
        message: 'Invalid Google token',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }

    const { email, name, picture } = ticket.getPayload();

    // Check if user exists
    let user;
    try {
      user = await User.findOne({ email });
    } catch (error) {
      console.error('Database error during user lookup:', error.message, error.stack);
      return res.status(500).json({
        message: 'Database error during user lookup',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }

    if (!user) {
      // Generate a unique username
      let baseUsername = name ? name.replace(/\s+/g, '').toLowerCase() : email.split('@')[0];
      let username = baseUsername;
      let counter = 1;

      // Check for username conflicts
      try {
        while (await User.findOne({ username })) {
          username = `${baseUsername}${counter}`;
          counter++;
        }
      } catch (error) {
        console.error('Database error during username check:', error.message, error.stack);
        return res.status(500).json({
          message: 'Database error during username check',
          error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
      }

      // Create a new user (Google Signup)
      user = new User({
        username,
        email,
        profilePic: picture || '',
        password: Math.random().toString(36).slice(-8), // dummy password
        bio: ''
      });

      try {
        await user.save();
      } catch (error) {
        console.error('Database error during user save:', error.message, error.stack);
        return res.status(500).json({
          message: 'Database error during user creation',
          error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
      }
    }

    // Update last active
    try {
      user.lastActive = new Date();
      await user.save();
    } catch (error) {
      console.error('Database error during last active update:', error.message, error.stack);
      return res.status(500).json({
        message: 'Database error during user update',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }

    // Generate token
    const token = generateToken(user._id);

    // Remove password
    const userData = user.toObject();
    delete userData.password;

    res.json({
      success: true,
      message: user ? 'Google login successful' : 'Google signup successful',
      token,
      user: userData,
    });
  } catch (error) {
    console.error('Google auth error:', error.message, error.stack);
    res.status(500).json({
      message: 'Server error during Google authentication',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('followers', 'username profilePic')
      .populate('following', 'username profilePic');

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Get me error:', error.message, error.stack);
    res.status(500).json({
      message: 'Server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Logout user
// @route   POST /api/auth/logout
// @access  Private
const logout = async (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error.message, error.stack);
    res.status(500).json({
      message: 'Server error during logout',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// @desc    Refresh token
// @route   POST /api/auth/refresh
// @access  Private
const refreshToken = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      });
    }

    // Generate new token
    const token = generateToken(user._id);

    res.json({
      success: true,
      token,
      user: user.toObject()
    });
  } catch (error) {
    console.error('Refresh token error:', error.message, error.stack);
    res.status(500).json({
      message: 'Server error during token refresh',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

module.exports = {
  register,
  login,
  googleAuth,
  getMe,
  logout,
  refreshToken
};