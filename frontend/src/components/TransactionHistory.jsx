import React, { useState, useEffect } from 'react';
import { savingsAPI } from '../services/api';
import '../styles/Components.css';

export default function TransactionHistory() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchTransactions();
  }, [filter]);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const params = filter !== 'all' ? { type: filter } : {};
      const response = await savingsAPI.getTransactions(params);
      setTransactions(response.data.transactions || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="history-card">
      <div className="history-header">
        <h3>Transaction History</h3>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="filter-select"
        >
          <option value="all">All Transactions</option>
          <option value="deposit">Deposits</option>
          <option value="withdraw">Withdrawals</option>
        </select>
      </div>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="loading">Loading transactions...</div>
      ) : transactions.length === 0 ? (
        <div className="empty-state">
          <p>No transactions yet</p>
        </div>
      ) : (
        <div className="transactions-list">
          {transactions.map((transaction) => (
            <div key={transaction.id} className="transaction-item">
              <div className="transaction-info">
                <span className={`transaction-type ${transaction.type}`}>
                  {transaction.type === 'deposit' ? '↓' : '↑'} {transaction.type}
                </span>
                <span className="transaction-date">
                  {new Date(transaction.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="transaction-amount">
                <span className={transaction.type === 'deposit' ? 'positive' : 'negative'}>
                  {transaction.type === 'deposit' ? '+' : '-'}${transaction.amount.toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
