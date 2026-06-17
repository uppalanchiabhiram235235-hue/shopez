const { AuthorizationError } = require('../utils/errors');

const adminMiddleware = (req, res, next) => {
  if (!req.user) {
    return next(new AuthorizationError('Authentication required.'));
  }

  if (req.user.isAdmin !== true) {
    return next(new AuthorizationError('Access denied. Administrator privileges required.'));
  }

  next();
};

module.exports = adminMiddleware;
