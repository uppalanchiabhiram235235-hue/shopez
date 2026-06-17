const { body, param, validationResult } = require('express-validator');
const { ValidationError } = require('../utils/errors');

const validateRegistration = [
  body('username')
    .trim()
    .notEmpty().withMessage('Username is required')
    .isLength({ min: 3, max: 50 }).withMessage('Username must be between 3 and 50 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
];

const validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email address'),
  body('password')
    .notEmpty().withMessage('Password is required'),
];

const validateProduct = [
  body('name')
    .trim()
    .notEmpty().withMessage('Product name is required')
    .isLength({ max: 200 }).withMessage('Product name must not exceed 200 characters'),
  body('description')
    .trim()
    .notEmpty().withMessage('Product description is required')
    .isLength({ max: 2000 }).withMessage('Product description must not exceed 2000 characters'),
  body('price')
    .notEmpty().withMessage('Product price is required')
    .isFloat({ min: 0 }).withMessage('Price must be a non-negative number'),
  body('discount')
    .optional()
    .isFloat({ min: 0, max: 100 }).withMessage('Discount must be between 0 and 100'),
  body('category')
    .trim()
    .notEmpty().withMessage('Product category is required'),
  body('image')
    .trim()
    .notEmpty().withMessage('Product image URL is required'),
];

const validateOrder = [
  body('shippingAddress')
    .notEmpty().withMessage('Shipping address is required'),
  body('shippingAddress.street')
    .trim()
    .notEmpty().withMessage('Street address is required'),
  body('shippingAddress.city')
    .trim()
    .notEmpty().withMessage('City is required'),
  body('shippingAddress.state')
    .trim()
    .notEmpty().withMessage('State is required'),
  body('shippingAddress.postalCode')
    .trim()
    .notEmpty().withMessage('Postal code is required'),
  body('shippingAddress.country')
    .trim()
    .notEmpty().withMessage('Country is required'),
  body('paymentMethod')
    .trim()
    .notEmpty().withMessage('Payment method is required')
    .isIn(['credit_card', 'debit_card', 'paypal', 'cash_on_delivery'])
    .withMessage('Payment method must be one of: credit_card, debit_card, paypal, cash_on_delivery'),
  body('productRequirements')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Product requirements must not exceed 1000 characters')
];

const validateCartItem = [
  body('productId')
    .if((value, { req }) => req.method === 'POST')
    .trim()
    .notEmpty().withMessage('Product ID is required')
    .isMongoId().withMessage('Invalid product ID format'),
  param('productId')
    .if((value, { req }) => req.method === 'PUT' || req.method === 'DELETE')
    .trim()
    .isMongoId().withMessage('Invalid product ID format in URL parameter'),
  body('quantity')
    .optional()
    .isInt({ min: 1 }).withMessage('Quantity must be an integer and at least 1')
];

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMap = {};
    errors.array().forEach(err => {
      const field = err.path || err.param;
      if (!errorMap[field]) {
        errorMap[field] = err.msg;
      }
    });
    const error = new ValidationError('Validation failed');
    error.details = errorMap;
    return next(error);
  }
  next();
};

module.exports = {
  validateRegistration,
  validateLogin,
  validateProduct,
  validateOrder,
  validateCartItem,
  handleValidationErrors
};
