const User = require('../models/User');
const Admin = require('../models/Admin');
const asyncHandler = require('../utils/asyncHandler');
const { ValidationError, AuthenticationError } = require('../utils/errors');
const { comparePassword } = require('../utils/hashPassword');
const { generateToken } = require('../utils/generateToken');

const register = asyncHandler(async (req, res, next) => {
  const { username, email, password } = req.body;

  // Check if email already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ValidationError('Email is already registered');
  }

  // Create new user (password is hashed in pre-save hook)
  const user = new User({
    username,
    email,
    password
  });
  await user.save();

  // Generate token
  const token = user.generateAuthToken();

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    data: {
      userId: user._id,
      username: user.username,
      email: user.email,
      token
    }
  });
});

const login = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Find user by email
  const user = await User.findOne({ email });
  if (!user) {
    // Avoid revealing details about incorrect email vs password
    throw new AuthenticationError('Invalid email or password');
  }

  // Verify password
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AuthenticationError('Invalid email or password');
  }

  // Generate token
  const token = user.generateAuthToken();

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      userId: user._id,
      username: user.username,
      email: user.email,
      isAdmin: user.isAdmin,
      token
    }
  });
});

const logout = asyncHandler(async (req, res, next) => {
  res.status(200).json({
    success: true,
    message: 'Logout successful'
  });
});

const adminLogin = asyncHandler(async (req, res, next) => {
  const { email, password } = req.body;

  // Find admin by email
  const admin = await Admin.findOne({ email });
  if (!admin) {
    throw new AuthenticationError('Invalid email or password');
  }

  // Verify password
  const isMatch = await comparePassword(password, admin.password);
  if (!isMatch) {
    throw new AuthenticationError('Invalid email or password');
  }

  // Generate token with admin flag
  const token = generateToken(admin._id, admin.email, true);

  res.status(200).json({
    success: true,
    message: 'Admin login successful',
    data: {
      adminId: admin._id,
      username: admin.username,
      email: admin.email,
      role: admin.role,
      token
    }
  });
});

module.exports = {
  register,
  login,
  logout,
  adminLogin
};
