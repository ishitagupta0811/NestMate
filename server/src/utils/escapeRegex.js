// utils/escapeRegex.js: makes user text safe to use inside a regular expression.
// Without this, a search like "a+(" would crash the query, and patterns like "(a+)+$"
// could make the database very slow (a "ReDoS" attack).
// Example: "1.5 BHK" -> "1\.5 BHK"  (the dot now means a real dot, not "any character")
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = escapeRegex;
