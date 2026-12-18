// models/Listing.js: what a flat listing looks like in MongoDB.
// Zod (validators/listing.schema.js) checks the request first;
// these rules are the last line of defence at the database level.
const mongoose = require('mongoose');
const {
  CITIES, BHK_TYPES, ROOM_TYPES, FURNISHING, GENDER_PREF,
  FOOD_PREF, AMENITIES, LISTING_STATUS, PHONE_REGEX,
} = require('../constants/enums');

// One photo: the Cloudinary URL + its id (needed later to delete it from Cloudinary)
const imageSchema = new mongoose.Schema(
  { url: { type: String, required: true }, publicId: { type: String, default: '' } },
  { _id: false }
);

const listingSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    // The place
    title: { type: String, required: true, trim: true, minlength: 10, maxlength: 80 },
    description: { type: String, required: true, trim: true, minlength: 30, maxlength: 1000 },
    city: { type: String, required: true, enum: CITIES },
    locality: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    bhk: { type: String, required: true, enum: BHK_TYPES },
    roomType: { type: String, required: true, enum: ROOM_TYPES },
    furnishing: { type: String, required: true, enum: FURNISHING },
    rent: { type: Number, required: true, min: 1000, max: 200000 },
    deposit: { type: Number, required: true, min: 0, max: 1000000 },
    availableFrom: { type: Date, required: true },
    currentFlatmates: { type: Number, required: true, min: 0, max: 10 },

    // Lifestyle & preferences
    preferences: {
      gender: { type: String, enum: GENDER_PREF, default: 'any' },
      food: { type: String, enum: FOOD_PREF, default: 'any' },
      petFriendly: { type: Boolean, default: false },
      smokingAllowed: { type: Boolean, default: false },
      wfhFriendly: { type: Boolean, default: false },
    },
    amenities: [{ type: String, enum: AMENITIES }],

    // Photos & contact
    images: {
      type: [imageSchema],
      validate: [(arr) => arr.length >= 1 && arr.length <= 5, 'A listing needs 1 to 5 photos'],
    },
    contactPhone: { type: String, required: true, match: [PHONE_REGEX, 'Invalid Indian mobile number'] },
    whatsappAvailable: { type: Boolean, default: true },

    // Managed by the server only (users can't set these directly)
    status: { type: String, enum: LISTING_STATUS, default: 'active' },
    views: { type: Number, default: 0 },
    contactReveals: { type: Number, default: 0 },
    refreshedAt: { type: Date, default: Date.now }, // used for the "newest first" sort
  },
  { timestamps: true }
);

// Indexes make the most common queries fast:
listingSchema.index({ status: 1, city: 1, rent: 1 }); // browse: city + rent range
listingSchema.index({ status: 1, refreshedAt: -1 }); // browse: newest first (default sort)
listingSchema.index({ owner: 1, createdAt: -1 }); // "My listings"

listingSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('Listing', listingSchema);
