/**
 * Transaction DTO - Controls what transaction data is exposed
 */
class TransactionDTO {
  constructor(transaction) {
    this.id = transaction.id;
    this.type = transaction.type;
    this.amount = parseFloat(transaction.amount);
    this.createdAt = transaction.createdAt;
  }
}

module.exports = {
  TransactionDTO,
};
