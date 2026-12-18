// constants/enums.js: the single source of truth for every fixed list of values.
// The React app keeps a copy in client/src/utils/constants.js.

const CITIES = [
  'Bangalore', 'Hyderabad', 'Pune', 'Mumbai', 'Delhi',
  'Gurgaon', 'Noida', 'Chennai', 'Kolkata', 'Ahmedabad',
];
const BHK_TYPES = ['1RK', '1BHK', '2BHK', '3BHK', '4BHK+'];
const ROOM_TYPES = ['private', 'shared'];
const FURNISHING = ['unfurnished', 'semi', 'fully'];
const GENDER_PREF = ['any', 'male', 'female'];
const FOOD_PREF = ['any', 'veg_only', 'non_veg_ok'];
const AMENITIES = [
  'wifi', 'ac', 'washing_machine', 'fridge', 'parking',
  'power_backup', 'maid', 'cook', 'gym', 'lift',
];
const LISTING_STATUS = ['active', 'filled'];

// Indian mobile number: 10 digits, starting with 6, 7, 8 or 9
const PHONE_REGEX = /^[6-9]\d{9}$/;

module.exports = {
  CITIES, BHK_TYPES, ROOM_TYPES, FURNISHING, GENDER_PREF,
  FOOD_PREF, AMENITIES, LISTING_STATUS, PHONE_REGEX,
};
