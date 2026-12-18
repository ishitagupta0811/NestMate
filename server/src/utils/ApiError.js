// utils/ApiError.js: an error we throw on purpose, carrying an HTTP status and a code.
// Example: throw new ApiError(404, 'LISTING_NOT_FOUND', 'Listing not found');
class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status; // HTTP status code, e.g. 404
    this.code = code; // short machine-readable code, e.g. 'LISTING_NOT_FOUND'
    this.details = details; // optional extra info (e.g. list of field errors)
  }
}

module.exports = ApiError;
