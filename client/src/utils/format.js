// utils/format.js: small helpers to display values nicely.

// 14500 -> "₹14,500"  (Indian number grouping)
export function formatRupees(amount) {
  return `₹${Number(amount).toLocaleString('en-IN')}`;
}

// "2027-01-05T00:00:00.000Z" -> "5 Jan 2027"
export function formatDate(value) {
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

// A date in the past -> "3 days ago", "5 hours ago", "just now"
export function timeAgo(value) {
  const seconds = Math.floor((Date.now() - new Date(value).getTime()) / 1000);
  const units = [
    ['year', 365 * 24 * 3600], ['month', 30 * 24 * 3600], ['day', 24 * 3600],
    ['hour', 3600], ['minute', 60],
  ];
  for (const [name, size] of units) {
    const count = Math.floor(seconds / size);
    if (count >= 1) return `${count} ${name}${count > 1 ? 's' : ''} ago`;
  }
  return 'just now';
}

// (1, 'view') -> "1 view",  (5, 'view') -> "5 views"
export function plural(count, word) {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

// "Priya Sharma" -> "Priya"
export function firstName(fullName = '') {
  return fullName.split(' ')[0];
}

// Date object/ISO string -> "2027-01-05" (the format <input type="date"> needs)
export function toDateInput(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : '';
}
