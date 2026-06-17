const User = require('../models/User');
const Order = require('../models/Order');
const asyncHandler = require('../utils/asyncHandler');
const { ValidationError, NotFoundError, AuthenticationError } = require('../utils/errors');

const getProfile = asyncHandler(async (req, res, next) => {
  const userId = req.user.userId;

  const user = await User.findById(userId).select('-password');
  if (!user) {
    throw new NotFoundError('User');
  }

  // Count user's orders (Requirement 10.2 / 295)
  const orderCount = await Order.countDocuments({ userId });

  res.status(200).json({
    success: true,
    data: {
      userId: user._id,
      username: user.username,
      email: user.email,
      isAdmin: user.isAdmin,
      registrationDate: user.registrationDate,
      orderCount
    }
  });
});

const updateProfile = asyncHandler(async (req, res, next) => {
  const userId = req.user.userId;
  const { username, email } = req.body;

  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError('User');
  }

  // Validate email uniqueness if changed
  if (email && email.toLowerCase() !== user.email.toLowerCase()) {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new ValidationError('Email is already in use by another account');
    }
    user.email = email;
  }

  if (username) {
    user.username = username;
  }

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: {
      userId: user._id,
      username: user.username,
      email: user.email,
      isAdmin: user.isAdmin
    }
  });
});

const changePassword = asyncHandler(async (req, res, next) => {
  const userId = req.user.userId;
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    throw new ValidationError('Current password and new password are required');
  }

  if (newPassword.length < 8) {
    throw new ValidationError('New password must be at least 8 characters long');
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new NotFoundError('User');
  }

  // Verify current password
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AuthenticationError('Incorrect current password');
  }

  // Update password (hashed in pre-save hook)
  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password changed successfully'
  });
});

module.exports = {
  getProfile,
  updateProfile,
  changePassword
};
