// config/env.js: loads env/.env ONCE and checks that required values exist.
// Every other file imports settings from here instead of reading process.env directly.
const path = require('path');
const dotenv = require('dotenv');

// <project root>/env/.env  (this file lives in server/src/config)
dotenv.config({ path: path.join(__dirname, '..', '..', '..', 'env', '.env'), quiet: true });

const REQUIRED = [
  'MONGODB_URI',
  'JWT_SECRET',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
];

// Fail fast: stop the server immediately with a clear message
// instead of crashing later with a confusing error.
const missing = REQUIRED.filter((key) => !process.env[key] || process.env[key].startsWith('PASTE_'));
if (missing.length > 0) {
  console.error(`Missing values in env/.env: ${missing.join(', ')}`);
  process.exit(1);
}

// Security (found by Code0's Security Reviewer): refuse the example secret from
// .env.example, or a short one: anyone who knows it could create valid login tokens.
const secret = process.env.JWT_SECRET;
if (secret.startsWith('change_me') || secret.length < 32) {
  console.error('JWT_SECRET in env/.env must be a long random string (at least 32 characters).');
  process.exit(1);
}

module.exports = {
  port: process.env.PORT || 5000,
  // Safe default: if NODE_ENV is forgotten, behave like production (no internal error details)
  nodeEnv: process.env.NODE_ENV || 'production',
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },
};
