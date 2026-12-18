// utils/validators.js: quick checks in the browser for instant feedback.
// The server checks everything again (never trust the client), these just help the user.
// Each function returns an object like { email: 'Please enter a valid email' }; empty = valid.

// The server sends field errors as [{ field, message }]; turn them into { field: message }
// so they can be shown next to the right input.
export function serverErrorsToObject(details = []) {
  return Object.fromEntries(details.map((d) => [d.field, d.message]));
}

const PHONE_REGEX = /^[6-9]\d{9}$/;
const EMAIL_REGEX = /^\S+@\S+\.\S+$/;

export function validateLogin({ email, password }) {
  const errors = {};
  if (!EMAIL_REGEX.test(email.trim())) errors.email = 'Please enter a valid email';
  if (!password) errors.password = 'Password is required';
  return errors;
}

export function validateRegister({ name, email, password, phone }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = 'Name must be at least 2 characters';
  if (!EMAIL_REGEX.test(email.trim())) errors.email = 'Please enter a valid email';
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    errors.password = 'At least 8 characters, with a letter and a number';
  }
  if (!PHONE_REGEX.test(phone.trim())) errors.phone = 'Enter a valid 10-digit Indian mobile number';
  return errors;
}

// Listing form: one function per step, so "Next" only checks the current step.
export function validatePlaceStep(data, { isEdit = false } = {}) {
  const errors = {};
  if (data.title.trim().length < 10) errors.title = 'Title must be at least 10 characters';
  if (!data.city) errors.city = 'Please choose a city';
  if (data.locality.trim().length < 2) errors.locality = 'Locality is required';
  if (!data.bhk) errors.bhk = 'Please choose a BHK type';
  const rent = Number(data.rent);
  if (!data.rent || rent < 1000 || rent > 200000) errors.rent = 'Rent must be between ₹1,000 and ₹2,00,000';
  if (data.deposit === '' || Number(data.deposit) < 0) errors.deposit = 'Enter a deposit (0 if none)';
  if (data.currentFlatmates === '' || Number(data.currentFlatmates) < 0 || Number(data.currentFlatmates) > 10) {
    errors.currentFlatmates = 'Between 0 and 10';
  }
  if (!data.availableFrom) {
    errors.availableFrom = 'Choose a date';
  } else if (!isEdit && data.availableFrom < new Date().toISOString().slice(0, 10)) {
    errors.availableFrom = 'Date cannot be in the past';
  }
  return errors;
}

export function validateLifestyleStep(data) {
  const errors = {};
  if (data.description.trim().length < 30) errors.description = 'Describe the flat in at least 30 characters';
  return errors;
}

export function validatePhotosStep(data) {
  const errors = {};
  if (data.images.length === 0) errors.images = 'Add at least 1 photo';
  if (!PHONE_REGEX.test(data.contactPhone.trim())) errors.contactPhone = 'Enter a valid 10-digit Indian mobile number';
  return errors;
}
