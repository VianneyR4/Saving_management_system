const savingsService = require('../services/savingsService');

class SavingsController {
  /**
   * Get account balance
   */
  async getBalance(req, res) {
    try {
      const balance = await savingsService.getBalance(req.user.id);
      res.status(200).json({ balance });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  /**
   * Deposit funds
   */
  async deposit(req, res) {
    try {
      const { amount } = req.body;
      const result = await savingsService.deposit(req.user.id, amount);
      res.status(200).json({
        message: 'Deposit successful',
        ...result,
      });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  /**
   * Withdraw funds
   */
  async withdraw(req, res) {
    try {
      const { amount } = req.body;
      const result = await savingsService.withdraw(req.user.id, amount);
      res.status(200).json({
        message: 'Withdrawal successful',
        ...result,
      });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }

  /**
   * Get transaction history
   */
  async getTransactions(req, res) {
    try {
      const { type, limit } = req.query;
      const transactions = await savingsService.getTransactions(req.user.id, {
        type,
        limit: limit ? parseInt(limit) : undefined,
      });
      res.status(200).json({ transactions });
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
}

module.exports = new SavingsController();
