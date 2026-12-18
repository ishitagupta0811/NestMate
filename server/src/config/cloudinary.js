// config/cloudinary.js: gives the Cloudinary SDK our account keys.
const cloudinary = require('cloudinary').v2;
const { cloudinary: keys } = require('./env');

cloudinary.config({
  cloud_name: keys.cloudName,
  api_key: keys.apiKey,
  api_secret: keys.apiSecret,
});

module.exports = cloudinary;
