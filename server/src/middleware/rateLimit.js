// middleware/rateLimit.js: limits how often one IP address can call the auth routes.
// This slows down password-guessing attacks.
const { rateLimit } = require('express-rate-limit');
const ApiError = require('../utils/ApiError');
const { nodeEnv } = require('../config/env');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 20, // max 20 requests per IP in that window
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  skip: () => nodeEnv === 'test', // automated tests send many requests quickly
  // Send our usual error format instead of the library's plain-text message
  handler: (req, res, next) => {
    next(new ApiError(429, 'TOO_MANY_REQUESTS', 'Too many attempts. Please try again in 15 minutes.'));
  },
});

module.exports = { authLimiter };
