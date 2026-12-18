// api/uploads.api.js: sends image files to the server, which uploads them to Cloudinary.
import api from './client';

// files: an array of File objects from <input type="file">
export function uploadImages(files) {
  const formData = new FormData();
  files.forEach((file) => formData.append('images', file)); // field name must be "images"
  return api.post('/uploads/images', formData).then((res) => res.data.data); // [{ url, publicId }]
}
