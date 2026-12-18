// models/User.js: what a user looks like in MongoDB.
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { PHONE_REGEX } = require('../constants/enums');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    email: {
      type: String,
      required: true,
      unique: true, // MongoDB creates a unique index, so no two users share an email
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Invalid email'],
    },
    // select: false -> never returned by queries unless we ask for it with .select('+passwordHash')
    passwordHash: { type: String, required: true, select: false },
    phone: { type: String, required: true, match: [PHONE_REGEX, 'Invalid Indian mobile number'] },
  },
  { timestamps: true } // adds createdAt and updatedAt automatically
);

// When a user is sent as JSON, remove the password hash and the internal __v field.
userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.passwordHash;
    delete ret.__v;
    return ret;
  },
});

// Checks a plain-text password against the stored hash.
userSchema.methods.comparePassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

module.exports = mongoose.model('User', userSchema);
