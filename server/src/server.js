// server.js: entry point: connect to the database, then start listening.
const { port, mongoUri } = require('./config/env'); // loads env/.env first
const connectDB = require('./config/db');
const app = require('./app');

async function start() {
  await connectDB(mongoUri);
  app.listen(port, () => {
    console.log(`API running on http://localhost:${port}/api/health`);
  });
}

start();
