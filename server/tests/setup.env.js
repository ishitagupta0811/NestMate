// tests/setup.env.js: runs BEFORE any app code is loaded (Jest "setupFiles").
// It sets dummy settings so the tests never use the real database, Cloudinary or secret.
// dotenv never overwrites a value that is already set, so these win over env/.env.
process.env.NODE_ENV = 'test'; // also switches off the login rate limit
process.env.MONGODB_URI = 'mongodb://not-used-in-tests'; // the real connection is made in setup.db.js
process.env.JWT_SECRET = 'test_secret_that_is_long_enough_for_the_32_char_check';
process.env.CLOUDINARY_CLOUD_NAME = 'test';
process.env.CLOUDINARY_API_KEY = 'test';
process.env.CLOUDINARY_API_SECRET = 'test';
