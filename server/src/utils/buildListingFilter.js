// utils/buildListingFilter.js: turns browse query params into a MongoDB query.
// It is a "pure function": same input -> same output, no database calls.
// That makes it easy to unit test (Phase 5).
//
// Input  (already validated + converted by listingQuerySchema):
//   { city: 'Bangalore', maxRent: 15000, pets: true, sort: 'rent_asc', page: 2, limit: 12 }
// Output:
//   { filter: { status: 'active', city: 'Bangalore', rent: { $lte: 15000 },
//               'preferences.petFriendly': true },
//     sort: { rent: 1 }, skip: 12, limit: 12 }
const escapeRegex = require('./escapeRegex');

const SORT_OPTIONS = {
  newest: { refreshedAt: -1 },
  rent_asc: { rent: 1, refreshedAt: -1 },
  rent_desc: { rent: -1, refreshedAt: -1 },
};

function buildListingFilter(query) {
  // Only show rooms that are still available
  const filter = { status: 'active' };

  if (query.city) filter.city = query.city;

  // Search text in locality OR title, ignoring upper/lower case
  if (query.q) {
    const pattern = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [{ locality: pattern }, { title: pattern }];
  }

  // Rent range
  if (query.minRent !== undefined || query.maxRent !== undefined) {
    filter.rent = {};
    if (query.minRent !== undefined) filter.rent.$gte = query.minRent;
    if (query.maxRent !== undefined) filter.rent.$lte = query.maxRent;
  }

  // "Any of" lists, e.g. bhk = ['2BHK', '3BHK']
  if (query.bhk) filter.bhk = { $in: query.bhk };
  if (query.furnishing) filter.furnishing = { $in: query.furnishing };
  if (query.roomType) filter.roomType = query.roomType;

  // A female seeker should see flats for "female" AND flats open to "any" gender
  if (query.gender && query.gender !== 'any') {
    filter['preferences.gender'] = { $in: [query.gender, 'any'] };
  }

  // veg_only    -> only fully vegetarian flats
  // non_veg_ok  -> hide vegetarian-only flats (the seeker eats non-veg)
  if (query.food === 'veg_only') filter['preferences.food'] = 'veg_only';
  if (query.food === 'non_veg_ok') filter['preferences.food'] = { $ne: 'veg_only' };

  // Yes/no lifestyle filters: only applied when the seeker ticks them
  if (query.pets) filter['preferences.petFriendly'] = true;
  if (query.smoking) filter['preferences.smokingAllowed'] = true;
  if (query.wfh) filter['preferences.wfhFriendly'] = true;

  // Room must be free on or before this date
  if (query.availableBy) filter.availableFrom = { $lte: query.availableBy };

  const page = query.page || 1;
  const limit = query.limit || 12;

  return {
    filter,
    sort: SORT_OPTIONS[query.sort] || SORT_OPTIONS.newest,
    skip: (page - 1) * limit,
    limit,
  };
}

module.exports = buildListingFilter;
