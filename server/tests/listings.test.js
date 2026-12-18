// tests/listings.test.js: INTEGRATION tests for /api/listings.
const mongoose = require('mongoose');
const Listing = require('../src/models/Listing');
const { deleteFromCloudinary } = require('../src/services/image.service'); // the fake from setup.db.js
const { app, request, createUser, validListing, createListing, photoFolder } = require('./helpers');

const auth = (token) => ({ Authorization: `Bearer ${token}` });

describe('Creating a listing', () => {
  test('logged in -> 201, and the owner comes from the token (not the body)', async () => {
    const { token, user } = await createUser();
    const res = await request(app)
      .post('/api/listings')
      .set(auth(token))
      .send(validListing({ owner: new mongoose.Types.ObjectId(), views: 999 }));

    expect(res.status).toBe(201);
    expect(res.body.data.owner).toBe(user._id); // the fake owner in the body was ignored
    expect(res.body.data.views).toBe(0); // so was the fake view count
    expect(res.body.data.status).toBe('active');
  });

  test('not logged in -> 401', async () => {
    const res = await request(app).post('/api/listings').send(validListing());
    expect(res.status).toBe(401);
  });

  test('invalid data -> 400 with field details', async () => {
    const { token } = await createUser();
    const res = await request(app)
      .post('/api/listings')
      .set(auth(token))
      .send(validListing({ rent: 50, images: [], contactPhone: '12345' }));

    expect(res.status).toBe(400);
    const fields = res.body.error.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['rent', 'images', 'contactPhone']));
  });

  test('available-from date in the past -> 400', async () => {
    const { token } = await createUser();
    const res = await request(app)
      .post('/api/listings')
      .set(auth(token))
      .send(validListing({ availableFrom: '2020-01-01' }));
    expect(res.status).toBe(400);
  });
});

describe('Browsing listings', () => {
  let token;
  beforeEach(async () => {
    ({ token } = await createUser());
    await createListing(token, { city: 'Pune', rent: 8000 });
    await createListing(token, { city: 'Pune', rent: 12000 });
    await createListing(token, { city: 'Mumbai', rent: 20000 });
  });

  test('returns cards, pagination info and no phone numbers', async () => {
    const res = await request(app).get('/api/listings');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(3);
    expect(res.body.pagination).toEqual({ page: 1, limit: 12, total: 3, totalPages: 1 });
    expect(res.body.data[0].contactPhone).toBeUndefined();
  });

  test('filters by city and rent, and sorts by rent', async () => {
    const res = await request(app).get('/api/listings?city=Pune&maxRent=15000&sort=rent_desc');

    expect(res.body.data.map((l) => l.rent)).toEqual([12000, 8000]);
  });

  test('pagination: limit=2 gives 2 pages', async () => {
    const res = await request(app).get('/api/listings?limit=2&page=2');

    expect(res.body.data).toHaveLength(1);
    expect(res.body.pagination.totalPages).toBe(2);
  });

  test('a bad filter value -> 400', async () => {
    const res = await request(app).get('/api/listings?city=Atlantis');
    expect(res.status).toBe(400);
  });
});

describe('Listing details and contact', () => {
  test('details hide the phone number and count one view', async () => {
    const { token } = await createUser({ name: 'Ananya' });
    const listing = await createListing(token);

    const res = await request(app).get(`/api/listings/${listing._id}`);

    expect(res.status).toBe(200);
    expect(res.body.data.contactPhone).toBeUndefined();
    expect(res.body.data.views).toBe(1);
    expect(res.body.data.owner.name).toBe('Ananya');
  });

  test('contact needs login, then returns the phone and counts a reveal', async () => {
    const owner = await createUser();
    const seeker = await createUser();
    const listing = await createListing(owner.token);

    const loggedOut = await request(app).get(`/api/listings/${listing._id}/contact`);
    expect(loggedOut.status).toBe(401);

    const res = await request(app).get(`/api/listings/${listing._id}/contact`).set(auth(seeker.token));
    expect(res.status).toBe(200);
    expect(res.body.data.contactPhone).toBe('9123456789');

    const saved = await Listing.findById(listing._id);
    expect(saved.contactReveals).toBe(1);
  });

  test('the owner looking at their own contact is NOT counted', async () => {
    const owner = await createUser();
    const listing = await createListing(owner.token);

    await request(app).get(`/api/listings/${listing._id}/contact`).set(auth(owner.token));

    const saved = await Listing.findById(listing._id);
    expect(saved.contactReveals).toBe(0);
  });

  test('an id that is not a valid ObjectId -> 400, a missing listing -> 404', async () => {
    const bad = await request(app).get('/api/listings/abc');
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe('INVALID_ID');

    const missing = await request(app).get(`/api/listings/${new mongoose.Types.ObjectId()}`);
    expect(missing.status).toBe(404);
  });
});

describe('Changing a listing (owner only)', () => {
  let owner;
  let other;
  let listing;
  beforeEach(async () => {
    owner = await createUser();
    other = await createUser();
    listing = await createListing(owner.token);
  });

  test('the owner can update only some fields; the rest stay the same', async () => {
    const res = await request(app)
      .put(`/api/listings/${listing._id}`)
      .set(auth(owner.token))
      .send({ rent: 16000 });

    expect(res.status).toBe(200);
    expect(res.body.data.rent).toBe(16000);
    expect(res.body.data.amenities).toEqual(['wifi', 'ac']); // not reset (the Zod-defaults bug)
  });

  test('someone else -> 403 NOT_OWNER', async () => {
    const res = await request(app)
      .put(`/api/listings/${listing._id}`)
      .set(auth(other.token))
      .send({ rent: 1000 });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('NOT_OWNER');
  });

  test('removing a photo deletes it from Cloudinary', async () => {
    await request(app)
      .put(`/api/listings/${listing._id}`)
      .set(auth(owner.token))
      .send({ images: [{ url: 'https://res.cloudinary.com/demo/image/upload/b.jpg', publicId: `${photoFolder(owner.token)}b` }] });

    expect(deleteFromCloudinary).toHaveBeenCalledWith([`${photoFolder(owner.token)}a`]);
  });

  test('marking as filled hides it from browse and blocks contact', async () => {
    const res = await request(app)
      .patch(`/api/listings/${listing._id}/status`)
      .set(auth(owner.token))
      .send({ status: 'filled' });
    expect(res.status).toBe(200);

    const browse = await request(app).get('/api/listings');
    expect(browse.body.data).toHaveLength(0);

    const contact = await request(app).get(`/api/listings/${listing._id}/contact`).set(auth(other.token));
    expect(contact.status).toBe(410);
  });

  test('refresh: too soon -> 429; after 24 hours -> 200; again -> 429', async () => {
    const url = `/api/listings/${listing._id}/refresh`;

    const tooSoon = await request(app).patch(url).set(auth(owner.token));
    expect(tooSoon.status).toBe(429);
    expect(tooSoon.body.error.details.nextAllowedAt).toBeDefined();

    // Pretend the listing was last refreshed 25 hours ago
    const yesterday = new Date(Date.now() - 25 * 60 * 60 * 1000);
    await Listing.updateOne({ _id: listing._id }, { refreshedAt: yesterday });

    const ok = await request(app).patch(url).set(auth(owner.token));
    expect(ok.status).toBe(200);

    const again = await request(app).patch(url).set(auth(owner.token));
    expect(again.status).toBe(429);
  });

  test('delete -> 200, its photos are deleted, then GET -> 404', async () => {
    const res = await request(app).delete(`/api/listings/${listing._id}`).set(auth(owner.token));
    expect(res.status).toBe(200);
    expect(deleteFromCloudinary).toHaveBeenCalledWith([`${photoFolder(owner.token)}a`]);

    const after = await request(app).get(`/api/listings/${listing._id}`);
    expect(after.status).toBe(404);
  });

  test('"My listings" shows only my own, including filled ones', async () => {
    await createListing(other.token);
    await request(app)
      .patch(`/api/listings/${listing._id}/status`)
      .set(auth(owner.token))
      .send({ status: 'filled' });

    const res = await request(app).get('/api/listings/mine').set(auth(owner.token));

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].status).toBe('filled');
    expect(res.body.data[0].contactPhone).toBe('9123456789'); // the owner sees their own number
  });
});

// Regression tests for the two bugs Code0 found (CODE0_LOG.md, Activity 4)
describe('Bugs found by Code0', () => {
  test("a user cannot use (and so delete) another user's photo", async () => {
    const alice = await createUser();
    const bob = await createUser();
    const alicesListing = await createListing(alice.token);
    const alicesPhoto = alicesListing.images[0]; // visible to anyone on the public detail page

    const res = await request(app)
      .post('/api/listings')
      .set(auth(bob.token))
      .send(validListing({ images: [alicesPhoto] }));

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_IMAGE');
    expect(deleteFromCloudinary).not.toHaveBeenCalled();
  });

  test('editing a listing can still keep its existing photos', async () => {
    const owner = await createUser();
    const listing = await createListing(owner.token);

    const res = await request(app)
      .put(`/api/listings/${listing._id}`)
      .set(auth(owner.token))
      .send({ images: listing.images, rent: 17000 });

    expect(res.status).toBe(200);
    expect(deleteFromCloudinary).toHaveBeenCalledWith([]); // nothing removed
  });

  test('availableFrom: null (or a number) on update -> 400, not 1 January 1970', async () => {
    const owner = await createUser();
    const listing = await createListing(owner.token);

    for (const bad of [null, 0, '']) {
      const res = await request(app)
        .put(`/api/listings/${listing._id}`)
        .set(auth(owner.token))
        .send({ availableFrom: bad });
      expect(res.status).toBe(400);
    }
    const saved = await Listing.findById(listing._id);
    expect(saved.availableFrom.getFullYear()).not.toBe(1970);
  });
});
