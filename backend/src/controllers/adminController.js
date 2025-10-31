const adminService = require('../services/adminService');

class AdminController {
  /**
   * Get pending device verifications
   */
  async getPendingDevices(req, res) {
    try {
      const devices = await adminService.getPendingDevices();
      res.status(200).json({ devices });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  /**
   * Verify a device
   */
  async verifyDevice(req, res) {
    try {
      const { deviceId } = req.params;
      const user = await adminService.verifyDevice(deviceId);
      res.status(200).json({
        message: 'Device verified successfully',
        user,
      });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  /**
   * Reject a device
   */
  async rejectDevice(req, res) {
    try {
      const { deviceId } = req.params;
      const result = await adminService.rejectDevice(deviceId);
      res.status(200).json(result);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  /**
   * Get all users
   */
  async getAllUsers(req, res) {
    try {
      const users = await adminService.getAllUsers();
      res.status(200).json({ users });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  /**
   * Get transactions (optionally filter by userId and type)
   */
  async getTransactions(req, res) {
    try {
      const { userId, type, limit } = req.query;
      const result = await adminService.getTransactions({ userId, type, limit: limit ? parseInt(limit) : 200 });
      res.status(200).json({ transactions: result });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  /**
   * Get transactions summary per user (deposit/withdraw totals)
   */
  async getTransactionsSummary(req, res) {
    try {
      const { type } = req.query; // optional filter type
      const summary = await adminService.getTransactionsSummary({ type });
      res.status(200).json({ summary });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
}

module.exports = new AdminController();
