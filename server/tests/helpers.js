// tests/helpers.js: small shortcuts shared by the test files.
const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');

let counter = 0;

// Registers a new user through the real API and returns { token, user }
async function createUser(overrides = {}) {
  counter += 1;
  const res = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Test User',
      email: `user${counter}@test.dev`,
      password: 'Secret123',
      phone: '9876543210',
      ...overrides,
    });
  return res.body.data; // { token, user }
}

// A listing body that passes validation; change any field with overrides
function validListing(overrides = {}) {
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  return {
    title: 'Sunny private room in 2BHK',
    description: 'A bright room with a balcony, close to the metro and many cafes.',
    city: 'Bangalore',
    locality: 'Koramangala',
    bhk: '2BHK',
    roomType: 'private',
    furnishing: 'semi',
    rent: 15000,
    deposit: 30000,
    availableFrom: nextWeek.toISOString(),
    currentFlatmates: 1,
    preferences: { gender: 'any', food: 'any', petFriendly: true, smokingAllowed: false, wfhFriendly: true },
    amenities: ['wifi', 'ac'],
    images: [{ url: 'https://res.cloudinary.com/demo/image/upload/a.jpg', publicId: '' }], // '' = like the seed photos
    contactPhone: '9123456789',
    whatsappAvailable: true,
    ...overrides,
  };
}

// The Cloudinary folder of the user in this token, e.g. "nestmate/<userId>/"
// (the server only accepts photos from the owner's own folder)
function photoFolder(token) {
  return `nestmate/${jwt.decode(token).sub}/`;
}

// Creates a listing through the API as the given user and returns it.
// Its photo is in that user's folder: nestmate/<userId>/a
async function createListing(token, overrides = {}) {
  const images = [{ url: 'https://res.cloudinary.com/demo/image/upload/a.jpg', publicId: `${photoFolder(token)}a` }];
  const res = await request(app)
    .post('/api/listings')
    .set('Authorization', `Bearer ${token}`)
    .send(validListing({ images, ...overrides }));
  return res.body.data;
}

module.exports = { app, request, createUser, validListing, createListing, photoFolder };
