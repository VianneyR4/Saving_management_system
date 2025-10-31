import React, { useState } from 'react';
import { savingsAPI } from '../services/api';
import '../styles/Components.css';

export default function DepositWithdraw({ currentBalance, onTransactionComplete }) {
  const [activeTab, setActiveTab] = useState('deposit');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    if (activeTab === 'withdraw' && numAmount > currentBalance) {
      setError('Insufficient balance');
      return;
    }

    setLoading(true);

    try {
      if (activeTab === 'deposit') {
        await savingsAPI.deposit(numAmount);
        setSuccess(`Successfully deposited $${numAmount.toFixed(2)}`);
      } else {
        await savingsAPI.withdraw(numAmount);
        setSuccess(`Successfully withdrawn $${numAmount.toFixed(2)}`);
      }
      setAmount('');
      if (onTransactionComplete) {
        onTransactionComplete();
      }
    } catch (err) {
      setError(err.response?.data?.message || `Failed to ${activeTab}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="transaction-card">
      <div className="tabs">
        <button
          className={`tab ${activeTab === 'deposit' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('deposit');
            setError('');
            setSuccess('');
          }}
        >
          Deposit
        </button>
        <button
          className={`tab ${activeTab === 'withdraw' ? 'active' : ''}`}
          onClick={() => {
            setActiveTab('withdraw');
            setError('');
            setSuccess('');
          }}
        >
          Withdraw
        </button>
      </div>

      <form onSubmit={handleSubmit} className="transaction-form">
        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <div className="form-group">
          <label htmlFor="amount">
            Amount {activeTab === 'withdraw' && `(Available: $${currentBalance.toFixed(2)})`}
          </label>
          <div className="amount-input">
            <span className="currency">$</span>
            <input
              type="number"
              id="amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              step="0.01"
              min="0.01"
              required
              disabled={loading}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading
            ? `Processing...`
            : activeTab === 'deposit'
            ? 'Deposit Funds'
            : 'Withdraw Funds'}
        </button>
      </form>
    </div>
  );
}
