// middleware/errorHandler.js: the ONE place where every error becomes a JSON response.
// Express knows this is an error handler because it has 4 parameters (err, req, res, next).
//
// Every error response has the same shape:
// { success: false, error: { code, message, details? } }
const { ZodError } = require('zod');
const mongoose = require('mongoose');
const multer = require('multer');
const ApiError = require('../utils/ApiError');
const { nodeEnv } = require('../config/env');

// Turns any kind of error into an ApiError (status + code + message).
function toApiError(err) {
  if (err instanceof ApiError) return err;

  // Zod: the request data failed our validation schema
  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return new ApiError(400, 'VALIDATION_ERROR', 'Some fields are invalid', details);
  }

  // Mongoose: the document failed the schema rules in the model
  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    return new ApiError(400, 'VALIDATION_ERROR', 'Some fields are invalid', details);
  }

  // Mongoose: an id that is not a valid ObjectId, e.g. /listings/abc
  if (err instanceof mongoose.Error.CastError) {
    return new ApiError(400, 'INVALID_ID', `Invalid ${err.path}`);
  }

  // MongoDB: unique index violated (e.g. the same email registered twice)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0];
    if (field === 'email') return new ApiError(409, 'EMAIL_TAKEN', 'This email is already registered');
    return new ApiError(409, 'DUPLICATE', `Duplicate value for ${field}`);
  }

  // jsonwebtoken: token is fake, tampered with, or expired
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return new ApiError(401, 'UNAUTHORIZED', 'Please log in again');
  }

  // Multer: problems with uploaded files
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return new ApiError(400, 'FILE_TOO_LARGE', 'Each image must be 2 MB or smaller');
    }
    if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
      return new ApiError(400, 'TOO_MANY_FILES', 'Upload at most 5 images, in the "images" field');
    }
    return new ApiError(400, 'UPLOAD_ERROR', err.message);
  }

  // express.json(): the request body is not valid JSON, or is too big
  if (err.type === 'entity.parse.failed') {
    return new ApiError(400, 'INVALID_JSON', 'Request body is not valid JSON');
  }
  if (err.type === 'entity.too.large') {
    return new ApiError(413, 'PAYLOAD_TOO_LARGE', 'Request body is too large');
  }

  // Anything else is a bug on our side
  return new ApiError(500, 'INTERNAL_ERROR', 'Something went wrong on the server');
}

function errorHandler(err, req, res, next) {
  const apiError = toApiError(err);

  // Log unexpected errors with the full stack so we can debug them
  if (apiError.status === 500) console.error(err);

  res.status(apiError.status).json({
    success: false,
    error: {
      code: apiError.code,
      // In development, show the real message of unexpected errors to help debugging
      message: apiError.status === 500 && nodeEnv === 'development' ? err.message : apiError.message,
      details: apiError.details,
    },
  });
}

module.exports = errorHandler;
