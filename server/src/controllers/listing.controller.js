// controllers/listing.controller.js: the logic for every /api/listings endpoint.
const Listing = require('../models/Listing');
const ApiError = require('../utils/ApiError');
const buildListingFilter = require('../utils/buildListingFilter');
const { deleteFromCloudinary } = require('../services/image.service');

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

// Only the fields a listing CARD needs (keeps the browse response small).
// images: { $slice: 1 } -> only the first photo.
const CARD_FIELDS = {
  title: 1, city: 1, locality: 1, bhk: 1, roomType: 1, furnishing: 1,
  rent: 1, preferences: 1, refreshedAt: 1, availableFrom: 1, images: { $slice: 1 },
};

// Shared helper: find a listing and make sure the logged-in user owns it.
// Used by update, status, refresh and delete, so the check is written once.
async function findOwnedListing(id, userId) {
  const listing = await Listing.findById(id);
  if (!listing) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Listing not found');
  if (!listing.owner.equals(userId)) {
    throw new ApiError(403, 'NOT_OWNER', 'You can only change your own listings');
  }
  return listing;
}

// Security (bug found by Code0, Activity 4): a photo's publicId is visible in public listings.
// Without this check, user B could put user A's publicId in B's own listing, delete it,
// and A's photo would be deleted from Cloudinary.
// Allowed: photos in the user's own upload folder, photos already on this listing,
// and seed photos (empty publicId, nothing to delete).
function checkPhotosBelongToUser(images = [], userId, alreadyOnListing = []) {
  const ownFolder = `nestmate/${userId}/`;
  const foreign = images.filter(
    (img) => img.publicId && !img.publicId.startsWith(ownFolder) && !alreadyOnListing.includes(img.publicId)
  );
  if (foreign.length > 0) {
    throw new ApiError(400, 'INVALID_IMAGE', 'You can only use photos that you uploaded');
  }
}

// Deleting old photos is "best effort": if Cloudinary fails, we log it but don't fail the request.
async function safeDeleteImages(publicIds) {
  try {
    await deleteFromCloudinary(publicIds);
  } catch (err) {
    console.error('Could not delete images from Cloudinary:', err.message);
  }
}

// GET /api/listings: public browse with filters, sort and pagination
async function getListings(req, res) {
  const { filter, sort, skip, limit } = buildListingFilter(req.query);

  // Run both queries at the same time: one page of results + the total count
  const [listings, total] = await Promise.all([
    Listing.find(filter, CARD_FIELDS).sort(sort).skip(skip).limit(limit).lean(),
    Listing.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: listings,
    pagination: { page: req.query.page, limit, total, totalPages: Math.ceil(total / limit) },
  });
}

// GET /api/listings/mine: all of my listings (any status), with their stats
async function getMyListings(req, res) {
  const listings = await Listing.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: listings });
}

// GET /api/listings/:id: public detail page. The phone number is NOT included.
async function getListingById(req, res) {
  // $inc adds 1 inside the database in one step, so two visitors at the same
  // moment can't overwrite each other's count (unlike read -> +1 -> save).
  const listing = await Listing.findByIdAndUpdate(
    req.params.id,
    { $inc: { views: 1 } },
    { returnDocument: 'after' }
  )
    .select('-contactPhone')
    .populate('owner', 'name');

  if (!listing) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Listing not found');
  res.json({ success: true, data: listing });
}

// GET /api/listings/:id/contact: logged-in users only: reveals the phone number
async function getListingContact(req, res) {
  const listing = await Listing.findById(req.params.id).populate('owner', 'name');
  if (!listing) throw new ApiError(404, 'LISTING_NOT_FOUND', 'Listing not found');
  if (listing.status === 'filled') {
    throw new ApiError(410, 'LISTING_FILLED', 'This room has already been taken');
  }

  // Don't count the owner looking at their own listing
  const isOwner = listing.owner._id.equals(req.user._id);
  if (!isOwner) await Listing.updateOne({ _id: listing._id }, { $inc: { contactReveals: 1 } });

  res.json({
    success: true,
    data: {
      contactPhone: listing.contactPhone,
      whatsappAvailable: listing.whatsappAvailable,
      ownerName: listing.owner.name,
    },
  });
}

// POST /api/listings: create. The owner ALWAYS comes from the token, never from the body.
async function createListing(req, res) {
  checkPhotosBelongToUser(req.body.images, req.user._id);
  const listing = await Listing.create({ ...req.body, owner: req.user._id });
  res.status(201).json({ success: true, message: 'Listing created', data: listing });
}

// PUT /api/listings/:id: update (only the fields that were sent)
async function updateListing(req, res) {
  const listing = await findOwnedListing(req.params.id, req.user._id);

  // Photos that were in the listing but are not in the new list -> delete from Cloudinary
  let removedIds = [];
  if (req.body.images) {
    checkPhotosBelongToUser(req.body.images, req.user._id, listing.images.map((img) => img.publicId));
    const keptIds = req.body.images.map((img) => img.publicId);
    removedIds = listing.images.map((img) => img.publicId).filter((id) => !keptIds.includes(id));
  }

  listing.set(req.body);
  await listing.save();
  await safeDeleteImages(removedIds);

  res.json({ success: true, message: 'Listing updated', data: listing });
}

// PATCH /api/listings/:id/status: mark as "filled" or "active" again
async function updateStatus(req, res) {
  const listing = await findOwnedListing(req.params.id, req.user._id);
  listing.status = req.body.status;
  await listing.save();
  res.json({ success: true, message: `Listing marked as ${listing.status}`, data: listing });
}

// PATCH /api/listings/:id/refresh: bump to the top of "newest", max once every 24 hours
async function refreshListing(req, res) {
  const listing = await findOwnedListing(req.params.id, req.user._id);
  if (listing.status === 'filled') {
    throw new ApiError(409, 'LISTING_FILLED', 'Reopen the listing before refreshing it');
  }

  const nextAllowedAt = new Date(listing.refreshedAt.getTime() + ONE_DAY_MS);
  if (Date.now() < nextAllowedAt.getTime()) {
    throw new ApiError(429, 'REFRESH_TOO_SOON', 'You can refresh a listing once every 24 hours', {
      nextAllowedAt,
    });
  }

  listing.refreshedAt = new Date();
  await listing.save();
  res.json({ success: true, message: 'Listing moved to the top', data: listing });
}

// DELETE /api/listings/:id: delete the listing, then its photos
async function deleteListing(req, res) {
  const listing = await findOwnedListing(req.params.id, req.user._id);
  await listing.deleteOne();
  await safeDeleteImages(listing.images.map((img) => img.publicId));
  res.json({ success: true, message: 'Listing deleted' });
}

module.exports = {
  getListings, getMyListings, getListingById, getListingContact,
  createListing, updateListing, updateStatus, refreshListing, deleteListing,
};
