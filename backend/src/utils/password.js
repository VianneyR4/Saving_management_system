const crypto = require('crypto');

/**
 * Hash password using SHA-512
 * @param {string} password - Plain text password
 * @returns {string} - Hashed password
 */
function hashPassword(password) {
  return crypto.createHash('sha512').update(password).digest('hex');
}

/**
 * Verify password against hash
 * @param {string} password - Plain text password
 * @param {string} hash - Stored hash
 * @returns {boolean} - True if password matches
 */
function verifyPassword(password, hash) {
  const passwordHash = hashPassword(password);
  return passwordHash === hash;
}

module.exports = {
  hashPassword,
  verifyPassword,
};
