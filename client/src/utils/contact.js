// utils/contact.js: builds the WhatsApp and phone-call links.

// Opens WhatsApp with a ready-made message. 91 = India's country code.
export function buildWhatsAppLink(phone, title) {
  const message = `Hi! I saw your flat "${title}" on NestMate. Is the room still available?`;
  return `https://wa.me/91${phone}?text=${encodeURIComponent(message)}`;
}

// Opens the phone's dialer
export function buildTelLink(phone) {
  return `tel:+91${phone}`;
}
