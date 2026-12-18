// middleware/upload.js: Multer reads the image files from a multipart/form-data request.
// Files are kept in memory (not saved on our disk) and then sent to Cloudinary.
const multer = require('multer');
const ApiError = require('../utils/ApiError');

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024, // 2 MB per image
    files: 5, // max 5 images per request
  },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
    cb(new ApiError(400, 'INVALID_FILE_TYPE', 'Only JPG, PNG or WEBP images are allowed'));
  },
});

// Expects the files in a form field called "images"
const uploadImages = upload.array('images', 5);

module.exports = { uploadImages };
