const { User } = require('../models');
const { hashPassword, verifyPassword } = require('../utils/password');
const { generateToken } = require('../utils/jwt');
const { UserDTO } = require('../dtos/userDTO');
const { sendExpoPush } = require('../utils/notifications');

class AuthService {
  /**
   * Register a new user
   */
  async register({ name, email, password, deviceId }) {
    // Check if user already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Check if device is already registered
    const existingDevice = await User.findOne({ where: { deviceId } });
    if (existingDevice) {
      throw new Error('This device is already registered');
    }

    // Hash password
    const passwordHash = hashPassword(password);

    // Create user
    const user = await User.create({
      name,
      email,
      passwordHash,
      deviceId,
      deviceVerified: false,
      balance: 0,
      role: 'customer',
    });

    return new UserDTO(user);
  }

  /**
   * Login user
   */
  async login({ email, password, deviceId }) {
    // Find user by email
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Verify password
    const isPasswordValid = verifyPassword(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Admins do not require device binding or verification
    if (user.role !== 'admin') {
      // Require a deviceId for customers
      if (!deviceId) {
        throw new Error('Device ID is required for this account');
      }

      // If user is logging in from a different device, request fresh verification
      if (user.deviceId && user.deviceId !== deviceId) {
        await user.update({ deviceId, deviceVerified: false });
        throw new Error('New device detected. Verification requested. Please wait for admin approval.');
      }

      // If no device yet associated (edge case), bind and require verification
      if (!user.deviceId) {
        await user.update({ deviceId, deviceVerified: false });
        throw new Error('Device registered. Pending verification by admin.');
      }

      // Existing device must be verified
      if (!user.deviceVerified) {
        throw new Error('Device not verified. Please contact an administrator.');
      }
    }

    // Generate token
    const token = generateToken({ userId: user.id });

    // Fire and forget push notification for successful login
    if (user.pushToken) {
      sendExpoPush(user.pushToken, {
        title: 'Login Successful',
        body: `Welcome back, ${user.name}!`,
        data: { type: 'login_success' },
      });
    }

    return {
      token,
      user: new UserDTO(user),
    };
  }

  /**
   * Get user profile
   */
  async getProfile(userId) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return new UserDTO(user);
  }
}

module.exports = new AuthService();
