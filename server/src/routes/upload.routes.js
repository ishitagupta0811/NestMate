// routes/upload.routes.js
const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const { uploadImages: readFiles } = require('../middleware/upload');
const { uploadImages } = require('../controllers/upload.controller');

const router = express.Router();

// Login first (so strangers can't fill our Cloudinary account), then read files, then upload
router.post('/images', requireAuth, readFiles, uploadImages);

module.exports = router;
