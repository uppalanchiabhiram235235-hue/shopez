const jwt = require('jsonwebtoken');

function generateToken(userId, email, isAdmin) {
  const payload = {
    userId,
    email,
    isAdmin
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: '7d'
  });

  return token;
}

module.exports = {
  generateToken
};
