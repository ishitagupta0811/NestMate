// ListingForm/formData.js: converts between the form's values and the API's JSON.
// Inputs always hold text ("14500"), but the API expects numbers (14500).
import { toDateInput } from '../../../utils/format';

// Empty form for a new listing. The contact phone is pre-filled from the user's profile.
export function emptyForm(phone = '') {
  return {
    title: '', city: '', locality: '', bhk: '', roomType: 'private', furnishing: 'semi',
    rent: '', deposit: '', availableFrom: '', currentFlatmates: '1',
    preferences: { gender: 'any', food: 'any', petFriendly: false, smokingAllowed: false, wfhFriendly: false },
    amenities: [], description: '',
    images: [], contactPhone: phone, whatsappAvailable: true,
  };
}

// Existing listing (from the API) -> form values (for the Edit page)
export function listingToForm(listing) {
  return {
    ...emptyForm(),
    ...listing,
    rent: String(listing.rent),
    deposit: String(listing.deposit),
    currentFlatmates: String(listing.currentFlatmates),
    availableFrom: toDateInput(listing.availableFrom),
  };
}

// Form values -> the JSON body the API expects (only the fields it accepts)
export function formToPayload(data) {
  return {
    title: data.title.trim(),
    description: data.description.trim(),
    city: data.city,
    locality: data.locality.trim(),
    bhk: data.bhk,
    roomType: data.roomType,
    furnishing: data.furnishing,
    rent: Number(data.rent),
    deposit: Number(data.deposit),
    availableFrom: data.availableFrom,
    currentFlatmates: Number(data.currentFlatmates),
    preferences: data.preferences,
    amenities: data.amenities,
    images: data.images.map(({ url, publicId }) => ({ url, publicId })),
    contactPhone: data.contactPhone.trim(),
    whatsappAvailable: data.whatsappAvailable,
  };
}
