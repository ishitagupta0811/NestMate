// validators/listing.schema.js: what valid listing requests look like.
const { z } = require('zod');
const {
  CITIES, BHK_TYPES, ROOM_TYPES, FURNISHING, GENDER_PREF,
  FOOD_PREF, AMENITIES, LISTING_STATUS, PHONE_REGEX,
} = require('../constants/enums');

// ---------- Create / update (request BODY) ----------
// NOTE: no .default() values here on purpose. With defaults, a partial UPDATE
// (e.g. only { rent }) would silently reset amenities to [] etc.
// Default values are set by the Mongoose model when a listing is CREATED.

// If preferences are sent, all 5 must be sent (the form always sends the full set)
const preferencesSchema = z.object({
  gender: z.enum(GENDER_PREF),
  food: z.enum(FOOD_PREF),
  petFriendly: z.boolean(),
  smokingAllowed: z.boolean(),
  wfhFriendly: z.boolean(),
});

const imageSchema = z.object({
  url: z.url('Each image needs a valid URL'),
  publicId: z.string().default(''),
});

// A date sent as text ("2027-03-01") or a Date. Only those two are accepted first, because
// z.coerce.date() alone turns null or 0 into 1 January 1970 (bug found by Code0, Activity 4).
const dateField = z.union([z.string(), z.date()], 'Enter a valid date').pipe(z.coerce.date('Enter a valid date'));

// All listing fields. Unknown fields (views, status, owner...) are removed by Zod automatically.
const listingFields = z.object({
  title: z.string('Title is required').trim().min(10, 'Title must be at least 10 characters').max(80),
  description: z.string('Description is required').trim().min(30, 'Description must be at least 30 characters').max(1000),
  city: z.enum(CITIES, 'Please choose a city from the list'),
  locality: z.string('Locality is required').trim().min(2, 'Locality is required').max(60),
  bhk: z.enum(BHK_TYPES, 'Please choose a BHK type'),
  roomType: z.enum(ROOM_TYPES, 'Please choose private or shared'),
  furnishing: z.enum(FURNISHING, 'Please choose a furnishing type'),
  rent: z.number('Rent must be a number').int().min(1000, 'Rent must be at least 1000').max(200000),
  deposit: z.number('Deposit must be a number').int().min(0).max(1000000),
  availableFrom: dateField,
  currentFlatmates: z.number('Number of flatmates is required').int().min(0).max(10),
  preferences: preferencesSchema.optional(),
  amenities: z
    .array(z.enum(AMENITIES))
    .transform((list) => [...new Set(list)]) // remove duplicates
    .optional(),
  images: z.array(imageSchema, 'Add at least 1 photo').min(1, 'Add at least 1 photo').max(5, 'Maximum 5 photos'),
  contactPhone: z.string('Contact phone is required').trim().regex(PHONE_REGEX, 'Enter a valid 10-digit Indian mobile number'),
  whatsappAvailable: z.boolean().optional(),
});

// "Available from" can't be in the past: checked when creating only,
// so an old listing can still be edited after its date has passed.
function startOfToday() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

const createListingSchema = listingFields.extend({
  availableFrom: dateField.refine((date) => date >= startOfToday(), 'Available-from date cannot be in the past'),
});

// Update: the same fields, but every one is optional (send only what changed)
const updateListingSchema = listingFields.partial();

const statusSchema = z.object({
  status: z.enum(LISTING_STATUS, 'Status must be "active" or "filled"'),
});

// ---------- Browse filters (QUERY string) ----------
// Everything in a URL query is text ("8000", "true"), so we convert it here.

// "2BHK,3BHK" -> ['2BHK', '3BHK'], and each value must be allowed
const commaList = (allowed) =>
  z
    .string()
    .transform((text) => text.split(',').map((v) => v.trim()).filter(Boolean))
    .pipe(z.array(z.enum(allowed)));

// "true" -> true, "false" -> false  (z.coerce.boolean would turn "false" into true!)
const trueFalse = z.enum(['true', 'false']).transform((v) => v === 'true');

const listingQuerySchema = z
  .object({
    city: z.enum(CITIES).optional(),
    q: z.string().trim().max(60).optional(),
    minRent: z.coerce.number('Minimum rent must be a number').int().min(0).optional(),
    maxRent: z.coerce.number('Maximum rent must be a number').int().min(0).optional(),
    bhk: commaList(BHK_TYPES).optional(),
    roomType: z.enum(ROOM_TYPES).optional(),
    furnishing: commaList(FURNISHING).optional(),
    gender: z.enum(GENDER_PREF).optional(),
    food: z.enum(['veg_only', 'non_veg_ok']).optional(),
    pets: trueFalse.optional(),
    smoking: trueFalse.optional(),
    wfh: trueFalse.optional(),
    availableBy: z.coerce.date().optional(),
    sort: z.enum(['newest', 'rent_asc', 'rent_desc']).default('newest'),
    page: z.coerce.number('Page must be a number').int().min(1).default(1),
    limit: z.coerce
      .number('Limit must be a number')
      .int()
      .min(1)
      .default(12)
      .transform((n) => Math.min(n, 24)), // never more than 24 per page
  })
  .refine(
    (q) => q.minRent === undefined || q.maxRent === undefined || q.minRent <= q.maxRent,
    { message: 'Minimum rent cannot be more than maximum rent', path: ['minRent'] }
  );

module.exports = { createListingSchema, updateListingSchema, statusSchema, listingQuerySchema };
