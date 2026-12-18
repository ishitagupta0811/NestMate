// routes/index.js: mounts every group of routes under /api.
const express = require('express');
const mongoose = require('mongoose');
const authRoutes = require('./auth.routes');
const listingRoutes = require('./listing.routes');
const uploadRoutes = require('./upload.routes');

const router = express.Router();

// GET /api/health: is the API up, and is the database connected?
router.get('/health', (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1; // 1 = connected
  res.json({
    success: true,
    data: {
      status: 'ok',
      db: dbConnected ? 'connected' : 'disconnected',
      uptime: Math.round(process.uptime()), // seconds since the server started
    },
  });
});

router.use('/auth', authRoutes);
router.use('/listings', listingRoutes);
router.use('/uploads', uploadRoutes);

module.exports = router;
