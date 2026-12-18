// tests/setup.db.js: runs around every test file (Jest "setupFilesAfterEnv").
//
// 1. Connects to the in-memory MongoDB started by globalSetup.js (never to Atlas).
//    Each test file gets its own database name, so files can't affect each other.
// 2. Empties every collection after each test, so tests don't affect each other either.
// 3. Replaces the Cloudinary service with a fake, so no real photos are uploaded or deleted.
const mongoose = require('mongoose');

jest.mock('../src/services/image.service', () => ({
  uploadToCloudinary: jest.fn(async () => ({
    url: 'https://res.cloudinary.com/demo/image/upload/nestmate/test.jpg',
    publicId: 'nestmate/test',
  })),
  deleteFromCloudinary: jest.fn(async () => {}),
}));

beforeAll(async () => {
  const dbName = `test_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  await mongoose.connect(process.env.TEST_MONGO_URI, {
    dbName,
    // Jest workaround: the MongoDB driver loads Node's "os" module with a dynamic
    // import(), which Jest doesn't support. The driver then sends an empty "hello"
    // and MongoDB refuses the connection ("Missing required sub-document 'driver'").
    // Handing the driver the "os" module directly avoids the dynamic import.
    runtimeAdapters: { os: require('os') },
  });
});

afterEach(async () => {
  const collections = await mongoose.connection.db.collections();
  await Promise.all(collections.map((c) => c.deleteMany({})));
  jest.clearAllMocks(); // reset "how many times was the fake called"
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});
