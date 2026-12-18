// utils/constants.js: fixed lists of values.
// MUST match server/src/constants/enums.js (the server is the source of truth).

export const CITIES = [
  'Bangalore', 'Hyderabad', 'Pune', 'Mumbai', 'Delhi',
  'Gurgaon', 'Noida', 'Chennai', 'Kolkata', 'Ahmedabad',
];
export const BHK_TYPES = ['1RK', '1BHK', '2BHK', '3BHK', '4BHK+'];

// value -> label shown to the user
export const ROOM_TYPES = { private: 'Private room', shared: 'Shared room' };
export const FURNISHING = { unfurnished: 'Unfurnished', semi: 'Semi-furnished', fully: 'Fully furnished' };
export const GENDER_PREF = { any: 'Any gender', male: 'Male only', female: 'Female only' };
export const FOOD_PREF = { any: 'No food restriction', veg_only: 'Veg only', non_veg_ok: 'Non-veg OK' };
export const AMENITIES = {
  wifi: 'Wi-Fi', ac: 'AC', washing_machine: 'Washing machine', fridge: 'Fridge',
  parking: 'Parking', power_backup: 'Power backup', maid: 'Maid', cook: 'Cook',
  gym: 'Gym', lift: 'Lift',
};
export const SORT_OPTIONS = { newest: 'Newest first', rent_asc: 'Rent: low to high', rent_desc: 'Rent: high to low' };

export const MAX_IMAGES = 5;
export const MAX_IMAGE_SIZE_MB = 2;
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
