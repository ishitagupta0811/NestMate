// config/db.js: connects to MongoDB Atlas using Mongoose.
const mongoose = require('mongoose');

async function connectDB(uri) {
  try {
    await mongoose.connect(uri);
    console.log(`MongoDB connected: ${mongoose.connection.name}`);
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1); // no point running the API without a database
  }
}

module.exports = connectDB;
