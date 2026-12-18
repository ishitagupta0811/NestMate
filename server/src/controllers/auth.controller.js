// controllers/auth.controller.js: the logic for register, login and "who am I".
// The body has already been checked by validate() before these functions run.
// Express 5 sends any error thrown inside an async function to errorHandler automatically.
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { jwtSecret, jwtExpiresIn } = require('../config/env');

// A hash of a random value, compared against when the email doesn't exist (see login)
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

// Creates a signed token that says "this request comes from user <userId>".
function signToken(userId) {
  return jwt.sign({ sub: userId.toString() }, jwtSecret, { expiresIn: jwtExpiresIn });
}

// POST /api/auth/register
async function register(req, res) {
  const { name, email, password, phone } = req.body;

  const existing = await User.findOne({ email });
  if (existing) throw new ApiError(409, 'EMAIL_TAKEN', 'This email is already registered');

  // Never store the plain password: store a bcrypt hash (10 = cost factor)
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash, phone });

  res.status(201).json({
    success: true,
    message: 'Account created',
    data: { token: signToken(user._id), user },
  });
}

// POST /api/auth/login
async function login(req, res) {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+passwordHash');

  // Same message AND the same amount of work for "no such email" and "wrong password",
  // so nobody can find out which emails are registered: not even by timing the response.
  // (bcrypt is deliberately slow; skipping it for unknown emails made those answers faster.)
  const passwordOk = user
    ? await user.comparePassword(password)
    : await bcrypt.compare(password, DUMMY_HASH);

  if (!user || !passwordOk) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect');
  }

  res.json({
    success: true,
    message: 'Logged in',
    data: { token: signToken(user._id), user },
  });
}

// GET /api/auth/me  (requireAuth has already put the user on req.user)
async function me(req, res) {
  res.json({ success: true, data: { user: req.user } });
}

module.exports = { register, login, me };
