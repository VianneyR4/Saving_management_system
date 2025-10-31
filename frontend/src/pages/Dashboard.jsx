import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { savingsAPI } from '../services/api';
import TransactionHistory from '../components/TransactionHistory';
import DepositWithdraw from '../components/DepositWithdraw';
import '../styles/Dashboard.css';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    fetchBalance();
  }, [refreshKey]);

  const fetchBalance = async () => {
    try {
      setLoading(true);
      const response = await savingsAPI.getBalance();
      setBalance(response.data.balance);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch balance');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleTransactionComplete = () => {
    setRefreshKey(prev => prev + 1);
  };

  if (!user) {
    return null;
  }

  if (!user.deviceVerified) {
    return (
      <div className="dashboard-container">
        <div className="verification-pending">
          <div className="verification-card">
            <h1>Device Verification Pending</h1>
            <p>Your device is waiting for admin verification.</p>
            <p>Please contact an administrator to verify your device before you can access your account.</p>
            <button onClick={handleLogout} className="btn btn-secondary">
              Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <nav className="dashboard-nav">
        <div className="nav-brand">
          <h2>Savings Account</h2>
        </div>
        <div className="nav-user">
          <span className="user-name">{user.name}</span>
          {user.role === 'admin' && (
            <button onClick={() => navigate('/admin')} className="btn btn-secondary btn-sm">
              Admin Panel
            </button>
          )}
          <button onClick={handleLogout} className="btn btn-secondary btn-sm">
            Logout
          </button>
        </div>
      </nav>

      <div className="dashboard-content">
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <div className="balance-card">
          <div className="balance-header">
            <h3>Current Balance</h3>
            <button onClick={fetchBalance} className="btn-icon" title="Refresh">
              ↻
            </button>
          </div>
          <div className="balance-amount">
            {loading ? (
              <span className="loading">Loading...</span>
            ) : (
              <span>${balance.toFixed(2)}</span>
            )}
          </div>
        </div>

        <DepositWithdraw 
          currentBalance={balance} 
          onTransactionComplete={handleTransactionComplete}
        />

        <TransactionHistory key={refreshKey} />
      </div>
    </div>
  );
}
