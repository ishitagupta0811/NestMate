// services/image.service.js: uploads photos to Cloudinary and deletes them.
// MongoDB only stores the returned URL + publicId, never the image itself.
const cloudinary = require('../config/cloudinary');

// Uploads one image (held in memory as a Buffer) and returns { url, publicId }.
// Each user's photos go in their own folder, nestmate/<userId>/, so the server can later
// check that a listing only uses photos its owner uploaded (see listing.controller.js).
// Cloudinary's upload_stream uses a callback, so we wrap it in a Promise to use await.
function uploadToCloudinary(buffer, userId) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: `nestmate/${userId}`, resource_type: 'image' },
      (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
}

// Deletes images by their publicIds. Seed images have an empty publicId, so they are skipped.
async function deleteFromCloudinary(publicIds) {
  const ids = publicIds.filter(Boolean);
  if (ids.length === 0) return;
  await cloudinary.api.delete_resources(ids);
}

module.exports = { uploadToCloudinary, deleteFromCloudinary };
