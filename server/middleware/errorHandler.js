const errorHandler = (err, req, res, next) => {
  // Log error details, path, and method
  console.error(`[ERROR] ${req.method} ${req.path} - ${err.message}`);
  if (process.env.NODE_ENV !== 'production' && err.stack) {
    console.error(err.stack);
  }

  let errorResponse = {
    success: false,
    statusCode: err.statusCode || 500,
    error: err.message || 'Internal Server Error'
  };

  // If there are details attached (e.g. from express-validator), include them
  if (err.details) {
    errorResponse.details = err.details;
  }

  // Handle Mongoose ValidationError
  if (err.name === 'ValidationError') {
    errorResponse.statusCode = 400;
    errorResponse.error = 'Validation failed';
    errorResponse.details = Object.keys(err.errors).reduce((acc, key) => {
      acc[key] = err.errors[key].message;
      return acc;
    }, {});
  }

  // Handle Mongoose CastError (e.g. invalid ObjectId format)
  if (err.name === 'CastError') {
    errorResponse.statusCode = 400;
    errorResponse.error = `Invalid format for field ${err.path}`;
  }

  // Handle MongoDB duplicate key error (code 11000)
  if (err.code === 11000) {
    errorResponse.statusCode = 400;
    const keyName = Object.keys(err.keyValue || {})[0] || 'field';
    errorResponse.error = `${keyName.charAt(0).toUpperCase() + keyName.slice(1)} already exists`;
  }

  // Handle JWT errors specifically
  if (err.name === 'JsonWebTokenError') {
    errorResponse.statusCode = 401;
    errorResponse.error = 'Invalid token. Please login again.';
  } else if (err.name === 'TokenExpiredError') {
    errorResponse.statusCode = 401;
    errorResponse.error = 'Token expired. Please login again.';
  }

  // Hide details in production if it is not an operational/app-specific error
  if (process.env.NODE_ENV === 'production' && !err.isOperational && errorResponse.statusCode === 500) {
    errorResponse.error = 'An unexpected error occurred. Please try again later.';
  }

  // Include stack trace in development mode only
  if (process.env.NODE_ENV !== 'production' && errorResponse.statusCode === 500) {
    errorResponse.stack = err.stack;
  }

  res.status(errorResponse.statusCode).json(errorResponse);
};

module.exports = errorHandler;
