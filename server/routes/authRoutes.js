const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');
const {
  validateRegistration,
  validateLogin,
  handleValidationErrors
} = require('../middleware/validator');

router.post(
  '/register',
  validateRegistration,
  handleValidationErrors,
  authController.register
);

router.post(
  '/login',
  authLimiter,
  validateLogin,
  handleValidationErrors,
  authController.login
);

router.post(
  '/logout',
  authMiddleware,
  authController.logout
);

router.post(
  '/admin/login',
  authLimiter,
  validateLogin,
  handleValidationErrors,
  authController.adminLogin
);

module.exports = router;
