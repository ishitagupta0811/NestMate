// validators/auth.schema.js: what a valid register / login request body looks like.
const { z } = require('zod');
const { PHONE_REGEX } = require('../constants/enums');

const email = z.string('Email is required').trim().toLowerCase().email('Please enter a valid email');

const registerSchema = z.object({
  name: z
    .string('Name is required')
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be at most 50 characters'),
  email,
  password: z
    .string('Password is required')
    .min(8, 'Password must be at least 8 characters')
    .max(64, 'Password must be at most 64 characters')
    .regex(/[A-Za-z]/, 'Password must contain at least one letter')
    .regex(/\d/, 'Password must contain at least one number'),
  phone: z.string('Phone number is required').trim().regex(PHONE_REGEX, 'Enter a valid 10-digit Indian mobile number'),
});

const loginSchema = z.object({
  email,
  password: z.string('Password is required').min(1, 'Password is required'),
});

module.exports = { registerSchema, loginSchema };
