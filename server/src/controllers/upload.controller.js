// controllers/upload.controller.js: POST /api/uploads/images
// Multer has already put the files on req.files. We send each one to Cloudinary
// and return their URLs. The form later includes these URLs when creating the listing.
const ApiError = require('../utils/ApiError');
const { uploadToCloudinary } = require('../services/image.service');

async function uploadImages(req, res) {
  if (!req.files || req.files.length === 0) {
    throw new ApiError(400, 'NO_FILES', 'Please choose at least one image (form field "images")');
  }

  let images;
  try {
    // Upload all files at the same time instead of one after another
    images = await Promise.all(req.files.map((file) => uploadToCloudinary(file.buffer, req.user._id)));
  } catch (err) {
    console.error('Cloudinary upload failed:', err.message);
    throw new ApiError(502, 'UPLOAD_FAILED', 'Image upload failed, please try again');
  }

  res.status(201).json({ success: true, message: 'Images uploaded', data: images });
}

module.exports = { uploadImages };
