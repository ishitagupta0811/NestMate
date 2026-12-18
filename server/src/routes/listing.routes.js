// routes/listing.routes.js: maps /api/listings URLs to middleware + controller.
const express = require('express');
const validate = require('../middleware/validate');
const requireAuth = require('../middleware/requireAuth');
const {
  createListingSchema, updateListingSchema, statusSchema, listingQuerySchema,
} = require('../validators/listing.schema');
const c = require('../controllers/listing.controller');

const router = express.Router();

// Public
router.get('/', validate(listingQuerySchema, 'query'), c.getListings);

// IMPORTANT: '/mine' must come BEFORE '/:id'.
// Express checks routes top to bottom; otherwise "mine" would be treated as an id.
router.get('/mine', requireAuth, c.getMyListings);

router.get('/:id', c.getListingById);
router.get('/:id/contact', requireAuth, c.getListingContact);

// Logged-in users (owner checks happen inside the controller)
router.post('/', requireAuth, validate(createListingSchema), c.createListing);
router.put('/:id', requireAuth, validate(updateListingSchema), c.updateListing);
router.patch('/:id/status', requireAuth, validate(statusSchema), c.updateStatus);
router.patch('/:id/refresh', requireAuth, c.refreshListing);
router.delete('/:id', requireAuth, c.deleteListing);

module.exports = router;
