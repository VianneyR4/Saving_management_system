/**
 * Validation middleware to sanitize and validate user input
 */

/**
 * Validate and sanitize registration data
 */
function validateRegistration(req, res, next) {
  const { name, email, password, deviceId } = req.body;

  // Validate required fields
  if (!name || !email || !password || !deviceId) {
    return res.status(400).json({ 
      message: 'Missing required fields: name, email, password, deviceId' 
    });
  }

  // Validate name
  if (typeof name !== 'string' || name.trim().length < 2) {
    return res.status(400).json({ message: 'Name must be at least 2 characters' });
  }

  // Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: 'Invalid email format' });
  }

  // Validate password strength
  if (password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' });
  }

  // Validate device ID
  if (typeof deviceId !== 'string' || deviceId.trim().length < 5) {
    return res.status(400).json({ message: 'Invalid device ID' });
  }

  // Sanitize inputs
  req.body.name = name.trim();
  req.body.email = email.trim().toLowerCase();
  req.body.deviceId = deviceId.trim();

  next();
}

/**
 * Validate login data
 */
function validateLogin(req, res, next) {
  const { email, password, deviceId } = req.body;

  if (!email || !password) {
    return res.status(400).json({ 
      message: 'Missing required fields: email, password' 
    });
  }

  // Sanitize
  req.body.email = email.trim().toLowerCase();
  if (typeof deviceId === 'string') {
    req.body.deviceId = deviceId.trim();
  }

  next();
}

/**
 * Validate transaction amount
 */
function validateAmount(req, res, next) {
  const { amount } = req.body;

  if (!amount) {
    return res.status(400).json({ message: 'Amount is required' });
  }

  const numAmount = parseFloat(amount);

  if (isNaN(numAmount) || numAmount <= 0) {
    return res.status(400).json({ message: 'Amount must be a positive number' });
  }

  if (numAmount > 1000000) {
    return res.status(400).json({ message: 'Amount exceeds maximum limit' });
  }

  // Round to 2 decimal places
  req.body.amount = Math.round(numAmount * 100) / 100;

  next();
}

module.exports = {
  validateRegistration,
  validateLogin,
  validateAmount,
};
