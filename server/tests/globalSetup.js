// tests/globalSetup.js: runs ONCE before all test files.
// Starts one throwaway MongoDB in memory and shares its address with the test files.
// (The first time, mongodb-memory-server downloads a MongoDB program into
//  ~/.cache/mongodb-binaries. That is a big one-time download; later runs reuse it.)
const { MongoMemoryServer } = require('mongodb-memory-server');

module.exports = async function globalSetup() {
  const mongo = await MongoMemoryServer.create();
  globalThis.__MONGO__ = mongo; // kept so globalTeardown can stop it
  process.env.TEST_MONGO_URI = mongo.getUri();
};
