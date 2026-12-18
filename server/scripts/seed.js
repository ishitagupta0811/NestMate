// scripts/seed.js: fills the database with demo users and listings.
// Run with:  npm run seed   (from the server folder)
// WARNING: this DELETES all existing users and listings first.
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { mongoUri } = require('../src/config/env');
const User = require('../src/models/User');
const Listing = require('../src/models/Listing');

const DEMO_PASSWORD = 'Demo@1234';

const DEMO_USERS = [
  { name: 'Priya Sharma', email: 'priya@nestmate.dev', phone: '9876543210' },
  { name: 'Rahul Verma', email: 'rahul@nestmate.dev', phone: '9123456780' },
  { name: 'Ananya Reddy', email: 'ananya@nestmate.dev', phone: '9988776655' },
];

// Free stock photos (Unsplash). publicId is empty because they are not in our Cloudinary.
const photo = (id) => ({ url: `https://images.unsplash.com/photo-${id}?w=1000&q=70`, publicId: '' });
const P = {
  living1: photo('1522708323590-d24dbb6b0267'), bedroom1: photo('1502672260266-1c1ef2d93688'),
  living2: photo('1560448204-e02f11c3d0e2'), bedroom2: photo('1505691938895-1758d7feb511'),
  kitchen1: photo('1484154218962-a197022b5858'), living3: photo('1493809842364-78817add7ffb'),
  interior1: photo('1586023492125-27b2c045efd7'), bedroom3: photo('1540518614846-7eded433c457'),
  sofa1: photo('1555041469-a586c61ea9bc'), interior2: photo('1513694203232-719a280e022f'),
  bedroom4: photo('1598928506311-c55ded91a20c'), bedroom5: photo('1617325247661-675ab4b64ae2'),
  living4: photo('1616594039964-ae9021a400a0'), bedroom6: photo('1631049307264-da0ec9d70304'),
  room1: photo('1554995207-c18c203602cb'), room2: photo('1536376072261-38c75010e6c9'),
};

const daysFromNow = (d) => new Date(Date.now() + d * 24 * 60 * 60 * 1000);
const hoursAgo = (h) => new Date(Date.now() - h * 60 * 60 * 1000);
const prefs = (gender, food, petFriendly, smokingAllowed, wfhFriendly) =>
  ({ gender, food, petFriendly, smokingAllowed, wfhFriendly });

// ownerIndex: which demo user owns it (0 = Priya, 1 = Rahul, 2 = Ananya)
const LISTINGS = [
  { ownerIndex: 0, title: 'Sunny private room in 3BHK near Sony Signal', city: 'Bangalore', locality: 'Koramangala 4th Block', bhk: '3BHK', roomType: 'private', furnishing: 'semi', rent: 14500, deposit: 30000, availableFrom: daysFromNow(10), currentFlatmates: 2, preferences: prefs('any', 'non_veg_ok', true, false, true), amenities: ['wifi', 'washing_machine', 'fridge', 'maid'], images: [P.bedroom1, P.living1, P.kitchen1], refreshedAt: hoursAgo(2) },
  { ownerIndex: 0, title: 'Cozy room for a female professional in HSR', city: 'Bangalore', locality: 'HSR Layout Sector 2', bhk: '2BHK', roomType: 'private', furnishing: 'fully', rent: 16000, deposit: 40000, availableFrom: daysFromNow(5), currentFlatmates: 1, preferences: prefs('female', 'veg_only', false, false, true), amenities: ['wifi', 'ac', 'washing_machine', 'fridge', 'cook'], images: [P.bedroom3, P.living2], refreshedAt: hoursAgo(5) },
  { ownerIndex: 1, title: 'Shared room in spacious 3BHK, Indiranagar', city: 'Bangalore', locality: 'Indiranagar 100 Feet Road', bhk: '3BHK', roomType: 'shared', furnishing: 'fully', rent: 9000, deposit: 18000, availableFrom: daysFromNow(3), currentFlatmates: 4, preferences: prefs('male', 'any', false, true, false), amenities: ['wifi', 'washing_machine', 'power_backup', 'lift'], images: [P.room1, P.sofa1], refreshedAt: hoursAgo(9) },
  { ownerIndex: 2, title: 'Pet-friendly room with balcony in Whitefield', city: 'Bangalore', locality: 'Whitefield, near ITPL', bhk: '2BHK', roomType: 'private', furnishing: 'semi', rent: 12500, deposit: 25000, availableFrom: daysFromNow(20), currentFlatmates: 1, preferences: prefs('any', 'non_veg_ok', true, false, true), amenities: ['wifi', 'parking', 'power_backup', 'gym'], images: [P.bedroom2, P.living3], refreshedAt: hoursAgo(20) },
  { ownerIndex: 1, title: 'Private room in 2BHK, walk to Hinjewadi Phase 1', city: 'Pune', locality: 'Hinjewadi Phase 1', bhk: '2BHK', roomType: 'private', furnishing: 'fully', rent: 11000, deposit: 22000, availableFrom: daysFromNow(7), currentFlatmates: 1, preferences: prefs('any', 'any', false, false, true), amenities: ['wifi', 'ac', 'fridge', 'washing_machine', 'parking'], images: [P.bedroom4, P.interior1], refreshedAt: hoursAgo(1) },
  { ownerIndex: 1, title: 'Budget shared room in Kothrud, veg household', city: 'Pune', locality: 'Kothrud', bhk: '3BHK', roomType: 'shared', furnishing: 'semi', rent: 6500, deposit: 10000, availableFrom: daysFromNow(2), currentFlatmates: 3, preferences: prefs('male', 'veg_only', false, false, false), amenities: ['wifi', 'cook', 'fridge'], images: [P.room2, P.kitchen1], refreshedAt: hoursAgo(30) },
  { ownerIndex: 0, title: 'Bright room in Baner with a WFH-friendly setup', city: 'Pune', locality: 'Baner', bhk: '2BHK', roomType: 'private', furnishing: 'fully', rent: 15000, deposit: 30000, availableFrom: daysFromNow(14), currentFlatmates: 1, preferences: prefs('female', 'any', true, false, true), amenities: ['wifi', 'ac', 'washing_machine', 'maid', 'lift'], images: [P.bedroom5, P.living4], refreshedAt: hoursAgo(12) },
  { ownerIndex: 2, title: 'Room in gated society near Gachibowli flyover', city: 'Hyderabad', locality: 'Gachibowli', bhk: '3BHK', roomType: 'private', furnishing: 'semi', rent: 13000, deposit: 26000, availableFrom: daysFromNow(6), currentFlatmates: 2, preferences: prefs('any', 'non_veg_ok', false, false, true), amenities: ['wifi', 'gym', 'parking', 'power_backup', 'lift'], images: [P.bedroom6, P.living1], refreshedAt: hoursAgo(3) },
  { ownerIndex: 2, title: 'Female-only flat in Madhapur, close to Hitech City', city: 'Hyderabad', locality: 'Madhapur', bhk: '2BHK', roomType: 'shared', furnishing: 'fully', rent: 8500, deposit: 15000, availableFrom: daysFromNow(4), currentFlatmates: 2, preferences: prefs('female', 'any', false, false, true), amenities: ['wifi', 'ac', 'maid', 'cook', 'fridge'], images: [P.interior2, P.bedroom3], refreshedAt: hoursAgo(7) },
  { ownerIndex: 0, title: 'Large 1BHK-style room in Kondapur with parking', city: 'Hyderabad', locality: 'Kondapur', bhk: '1BHK', roomType: 'private', furnishing: 'unfurnished', rent: 10000, deposit: 20000, availableFrom: daysFromNow(25), currentFlatmates: 0, preferences: prefs('any', 'any', true, true, true), amenities: ['parking', 'power_backup'], images: [P.living3, P.room1], refreshedAt: hoursAgo(48) },
  { ownerIndex: 1, title: 'Sea-facing shared room in Andheri West 2BHK', city: 'Mumbai', locality: 'Andheri West, Lokhandwala', bhk: '2BHK', roomType: 'shared', furnishing: 'fully', rent: 18000, deposit: 50000, availableFrom: daysFromNow(9), currentFlatmates: 2, preferences: prefs('any', 'non_veg_ok', false, false, false), amenities: ['wifi', 'ac', 'washing_machine', 'lift'], images: [P.sofa1, P.bedroom2], refreshedAt: hoursAgo(15) },
  { ownerIndex: 2, title: 'Quiet private room in Sector 45, near metro', city: 'Gurgaon', locality: 'Sector 45', bhk: '3BHK', roomType: 'private', furnishing: 'semi', rent: 17000, deposit: 34000, availableFrom: daysFromNow(12), currentFlatmates: 2, preferences: prefs('male', 'any', false, true, true), amenities: ['wifi', 'ac', 'parking', 'power_backup', 'maid'], images: [P.bedroom4, P.living2], refreshedAt: hoursAgo(26) },
];

const DESCRIPTION =
  'We are friendly working professionals looking for a clean, respectful flatmate. ' +
  'The flat gets great natural light, is close to grocery stores and public transport, ' +
  'and common areas are cleaned regularly. Message us on WhatsApp to arrange a visit!';

async function seed() {
  await mongoose.connect(mongoUri);
  console.log(`Connected to database "${mongoose.connection.name}"`);

  await Promise.all([User.deleteMany({}), Listing.deleteMany({})]);
  console.log('Cleared users and listings');

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const users = await User.insertMany(DEMO_USERS.map((u) => ({ ...u, passwordHash })));
  console.log(`Created ${users.length} demo users (password: ${DEMO_PASSWORD})`);

  const listings = LISTINGS.map(({ ownerIndex, ...listing }) => ({
    ...listing,
    owner: users[ownerIndex]._id,
    description: DESCRIPTION,
    contactPhone: users[ownerIndex].phone,
    views: Math.floor(Math.random() * 80),
    contactReveals: Math.floor(Math.random() * 10),
  }));
  await Listing.insertMany(listings);
  console.log(`Created ${listings.length} demo listings`);

  await mongoose.disconnect();
  console.log('Done ✓');
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
