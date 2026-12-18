// middleware/requireAuth.js: lets the request through only if it has a valid login token.
// The client must send the header:  Authorization: Bearer <token>
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { jwtSecret } = require('../config/env');

async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [type, token] = header.split(' ');

  if (type !== 'Bearer' || !token) {
    throw new ApiError(401, 'UNAUTHORIZED', 'Please log in to continue');
  }

  // Throws JsonWebTokenError / TokenExpiredError if the token is fake or expired;
  // errorHandler turns those into 401 responses.
  // algorithms: only accept tokens signed the way we sign them (HS256)
  const payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });

  // The token may be valid but the user could have been deleted since
  const user = await User.findById(payload.sub);
  if (!user) throw new ApiError(401, 'UNAUTHORIZED', 'Please log in to continue');

  req.user = user; // controllers can now use req.user
  next();
}

module.exports = requireAuth;
