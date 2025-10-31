const { User, Transaction } = require('../models');
const { AdminUserDTO } = require('../dtos/userDTO');
const { sendExpoPush } = require('../utils/notifications');
const { Op } = require('sequelize');

class AdminService {
  /**
   * Get all pending device verifications
   */
  async getPendingDevices() {
    const users = await User.findAll({
      where: { deviceVerified: false },
      order: [['createdAt', 'ASC']],
    });

    return users.map(user => ({
      id: user.id,
      userName: user.name,
      userEmail: user.email,
      deviceId: user.deviceId,
      createdAt: user.createdAt,
    }));
  }

  /**
   * Verify a device
   */
  async verifyDevice(deviceId) {
    const user = await User.findOne({ where: { deviceId } });

    if (!user) {
      throw new Error('User with this device ID not found');
    }

    if (user.deviceVerified) {
      throw new Error('Device is already verified');
    }

    await user.update({ deviceVerified: true });

    // Notify user device was verified
    if (user.pushToken) {
      sendExpoPush(user.pushToken, {
        title: 'Device Verified',
        body: 'Your device has been verified. You can now log in.',
        data: { type: 'device_verified' },
      });
    }

    return new AdminUserDTO(user);
  }

  /**
   * Reject a device (delete user)
   */
  async rejectDevice(deviceId) {
    const user = await User.findOne({ where: { deviceId } });

    if (!user) {
      throw new Error('User with this device ID not found');
    }

    await user.destroy();

    return { message: 'User rejected and removed' };
  }

  /**
   * Get all users (admin view)
   */
  async getAllUsers() {
    const users = await User.findAll({
      order: [['createdAt', 'DESC']],
    });

    return users.map(user => new AdminUserDTO(user));
  }

  /**
   * Get transactions for admin view
   */
  async getTransactions(filter = {}) {
    const where = {};
    if (filter.userId) where.userId = filter.userId;
    if (filter.type) where.type = filter.type;
    const txns = await Transaction.findAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: filter.limit || 200,
      include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
    });
    return txns.map(t => ({
      id: t.id,
      userId: t.userId,
      userName: t.user?.name,
      userEmail: t.user?.email,
      type: t.type,
      amount: parseFloat(t.amount),
      createdAt: t.createdAt,
    }));
  }

  /**
   * Summary per user: totals of deposit and withdraw
   */
  async getTransactionsSummary({ type } = {}) {
    const users = await User.findAll({ order: [['createdAt', 'ASC']] });
    const userIdToAgg = new Map(users.map(u => [u.id, { userId: u.id, userName: u.name, deposit: 0, withdraw: 0 }]));

    const where = {};
    if (type) where.type = type;
    const txns = await Transaction.findAll({ where });
    for (const t of txns) {
      const agg = userIdToAgg.get(t.userId);
      if (!agg) continue;
      if (t.type === 'deposit') agg.deposit += parseFloat(t.amount);
      if (t.type === 'withdraw') agg.withdraw += parseFloat(t.amount);
    }
    return Array.from(userIdToAgg.values());
  }
}

module.exports = new AdminService();
