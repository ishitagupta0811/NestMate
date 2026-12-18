// tests/buildListingFilter.test.js: UNIT tests: no server, no database.
// buildListingFilter is a pure function, so we just compare input -> output.
const buildListingFilter = require('../src/utils/buildListingFilter');
const { listingQuerySchema } = require('../src/validators/listing.schema');

describe('buildListingFilter', () => {
  test('no filters -> only active listings, newest first, page 1 of 12', () => {
    const result = buildListingFilter({});
    expect(result).toEqual({
      filter: { status: 'active' },
      sort: { refreshedAt: -1 },
      skip: 0,
      limit: 12,
    });
  });

  test('rent range -> $gte and $lte', () => {
    const { filter } = buildListingFilter({ minRent: 8000, maxRent: 15000 });
    expect(filter.rent).toEqual({ $gte: 8000, $lte: 15000 });
  });

  test('only a max rent -> only $lte', () => {
    const { filter } = buildListingFilter({ maxRent: 15000 });
    expect(filter.rent).toEqual({ $lte: 15000 });
  });

  test('lists (bhk, furnishing) -> $in', () => {
    const { filter } = buildListingFilter({ bhk: ['2BHK', '3BHK'], furnishing: ['fully'] });
    expect(filter.bhk).toEqual({ $in: ['2BHK', '3BHK'] });
    expect(filter.furnishing).toEqual({ $in: ['fully'] });
  });

  test('gender "female" also includes flats open to "any"', () => {
    const { filter } = buildListingFilter({ gender: 'female' });
    expect(filter['preferences.gender']).toEqual({ $in: ['female', 'any'] });
  });

  test('gender "any" adds no gender filter', () => {
    const { filter } = buildListingFilter({ gender: 'any' });
    expect(filter['preferences.gender']).toBeUndefined();
  });

  test('food: veg_only -> exact match, non_veg_ok -> hide veg-only flats', () => {
    expect(buildListingFilter({ food: 'veg_only' }).filter['preferences.food']).toBe('veg_only');
    expect(buildListingFilter({ food: 'non_veg_ok' }).filter['preferences.food']).toEqual({ $ne: 'veg_only' });
  });

  test('yes/no filters are added only when true', () => {
    const { filter } = buildListingFilter({ pets: true, wfh: true, smoking: false });
    expect(filter['preferences.petFriendly']).toBe(true);
    expect(filter['preferences.wfhFriendly']).toBe(true);
    expect(filter['preferences.smokingAllowed']).toBeUndefined();
  });

  test('search text is escaped, so symbols are searched literally', () => {
    const { filter } = buildListingFilter({ q: 'HSR (Sector 2)' });
    const pattern = filter.$or[0].locality;
    expect(pattern.test('HSR (Sector 2) Layout')).toBe(true);
    expect(pattern.test('HSR Sector 2')).toBe(false); // brackets are not regex groups
    expect(pattern.flags).toContain('i'); // case-insensitive
  });

  test('sort options and pagination', () => {
    expect(buildListingFilter({ sort: 'rent_asc' }).sort).toEqual({ rent: 1, refreshedAt: -1 });
    expect(buildListingFilter({ sort: 'rent_desc' }).sort).toEqual({ rent: -1, refreshedAt: -1 });
    expect(buildListingFilter({ page: 3, limit: 10 }).skip).toBe(20);
  });
});

// The query schema runs BEFORE buildListingFilter and converts URL text into real values.
describe('listingQuerySchema (URL text -> real values)', () => {
  test('"false" becomes false (not true, which z.coerce.boolean would give)', () => {
    const parsed = listingQuerySchema.parse({ pets: 'false', wfh: 'true' });
    expect(parsed.pets).toBe(false);
    expect(parsed.wfh).toBe(true);
  });

  test('numbers, comma lists, defaults and the 24-per-page cap', () => {
    const parsed = listingQuerySchema.parse({ maxRent: '15000', bhk: '2BHK,3BHK', limit: '100' });
    expect(parsed.maxRent).toBe(15000);
    expect(parsed.bhk).toEqual(['2BHK', '3BHK']);
    expect(parsed.limit).toBe(24);
    expect(parsed.page).toBe(1);
    expect(parsed.sort).toBe('newest');
  });

  test('min rent above max rent is rejected', () => {
    expect(() => listingQuerySchema.parse({ minRent: '20000', maxRent: '10000' })).toThrow();
  });
});
