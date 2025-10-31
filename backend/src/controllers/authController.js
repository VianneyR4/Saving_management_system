const authService = require('../services/authService');
const { User } = require('../models');

class AuthController {
  /**
   * Register a new user
   */
  async register(req, res) {
    try {
      const user = await authService.register(req.body);
      res.status(201).json({
        message: 'User registered successfully. Please wait for device verification.',
        user,
      });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  /**
   * Login user
   */
  async login(req, res) {
    try {
      console.log(req.body)
      const result = await authService.login(req.body);
      res.status(200).json(result);
    } catch (error) {
      res.status(401).json({ message: error.message });
    }
  }

  /**
   * Get user profile
   */
  async getProfile(req, res) {
    try {
      const user = await authService.getProfile(req.user.id);
      res.status(200).json({ user });
    } catch (error) {
      res.status(404).json({ message: error.message });
    }
  }

  /**
   * Logout (client-side only, invalidate token on client)
   */
  async logout(req, res) {
    res.status(200).json({ message: 'Logged out successfully' });
  }

  /**
   * Save Expo push token for the authenticated user
   */
  async savePushToken(req, res) {
    try {
      const { pushToken } = req.body;
      if (!pushToken || typeof pushToken !== 'string') {
        return res.status(400).json({ message: 'pushToken is required' });
      }

      await req.user.update({ pushToken });
      return res.status(200).json({ message: 'Push token saved' });
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }

  /**
   * Public: Save push token by email + deviceId (for unverified users)
   */
  async savePushTokenPublic(req, res) {
    try {
      const { email, deviceId, pushToken } = req.body;
      if (!email || !deviceId || !pushToken) {
        return res.status(400).json({ message: 'email, deviceId and pushToken are required' });
      }
      const user = await User.findOne({ where: { email: email.trim().toLowerCase(), deviceId: deviceId.trim() } });
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      await user.update({ pushToken });
      return res.status(200).json({ message: 'Push token saved' });
    } catch (error) {
      return res.status(400).json({ message: error.message });
    }
  }
}

module.exports = new AuthController();
