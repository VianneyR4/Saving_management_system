const { User, Transaction } = require('../models');
const { sequelize } = require('../utils/db');
const { TransactionDTO } = require('../dtos/transactionDTO');
const { sendExpoPush } = require('../utils/notifications');

const LOW_BALANCE_THRESHOLD = Number(process.env.LOW_BALANCE_THRESHOLD || 20);

class SavingsService {
  /**
   * Get user balance
   */
  async getBalance(userId) {
    const user = await User.findByPk(userId);
    if (!user) {
      throw new Error('User not found');
    }
    return parseFloat(user.balance);
  }

  /**
   * Deposit funds
   */
  async deposit(userId, amount) {
    const transaction = await sequelize.transaction();

    try {
      // Lock user row for update
      const user = await User.findByPk(userId, { 
        lock: transaction.LOCK.UPDATE,
        transaction 
      });

      if (!user) {
        throw new Error('User not found');
      }

      // Update balance
      const newBalance = parseFloat(user.balance) + amount;
      await user.update({ balance: newBalance }, { transaction });

      // Create transaction record
      const txn = await Transaction.create(
        {
          userId,
          type: 'deposit',
          amount,
        },
        { transaction }
      );

      await transaction.commit();

      // Push: Deposit confirmation
      if (user.pushToken) {
        sendExpoPush(user.pushToken, {
          title: 'Deposit Successful',
          body: `+$${amount.toFixed(2)} • New balance: $${newBalance.toFixed(2)}`,
          data: { type: 'deposit', amount, balance: newBalance },
        });
      }

      return {
        transaction: new TransactionDTO(txn),
        newBalance,
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * Withdraw funds
   */
  async withdraw(userId, amount) {
    const transaction = await sequelize.transaction();

    try {
      // Lock user row for update
      const user = await User.findByPk(userId, { 
        lock: transaction.LOCK.UPDATE,
        transaction 
      });

      if (!user) {
        throw new Error('User not found');
      }

      const currentBalance = parseFloat(user.balance);

      // Check if sufficient balance
      if (currentBalance < amount) {
        throw new Error('Insufficient balance');
      }

      // Update balance
      const newBalance = currentBalance - amount;
      await user.update({ balance: newBalance }, { transaction });

      // Create transaction record
      const txn = await Transaction.create(
        {
          userId,
          type: 'withdraw',
          amount,
        },
        { transaction }
      );

      await transaction.commit();

      // Push: Withdrawal alert and low balance warning
      if (user.pushToken) {
        sendExpoPush(user.pushToken, {
          title: 'Withdrawal Alert',
          body: `-$${amount.toFixed(2)} • New balance: $${newBalance.toFixed(2)}`,
          data: { type: 'withdraw', amount, balance: newBalance },
        });

        if (newBalance < LOW_BALANCE_THRESHOLD) {
          sendExpoPush(user.pushToken, {
            title: 'Low Balance Warning',
            body: `Your balance is low: $${newBalance.toFixed(2)}`,
            data: { type: 'low_balance', balance: newBalance },
          });
        }
      }

      return {
        transaction: new TransactionDTO(txn),
        newBalance,
      };
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }

  /**
   * Get transaction history
   */
  async getTransactions(userId, filter = {}) {
    const where = { userId };

    if (filter.type) {
      where.type = filter.type;
    }

    const transactions = await Transaction.findAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: filter.limit || 100,
    });

    return transactions.map(txn => new TransactionDTO(txn));
  }
}

module.exports = new SavingsService();
