// tests/globalTeardown.js: runs ONCE after all test files: stops the in-memory MongoDB.
module.exports = async function globalTeardown() {
  await globalThis.__MONGO__.stop();
};
