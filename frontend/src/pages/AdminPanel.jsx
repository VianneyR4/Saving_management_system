import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../store/AuthContext';
import { adminAPI } from '../services/api';
import '../styles/Admin.css';

export default function AdminPanel() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [pendingDevices, setPendingDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    fetchPendingDevices();
  }, [user, navigate]);

  const fetchPendingDevices = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getPendingDevices();
      setPendingDevices(response.data.devices || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch pending devices');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (deviceId) => {
    try {
      await adminAPI.verifyDevice(deviceId);
      fetchPendingDevices();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to verify device');
    }
  };

  const handleReject = async (deviceId) => {
    try {
      await adminAPI.rejectDevice(deviceId);
      fetchPendingDevices();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject device');
    }
  };

  return (
    <div className="admin-container">
      <nav className="admin-nav">
        <h2>Admin Panel</h2>
        <button onClick={() => navigate('/dashboard')} className="btn btn-secondary">
          Back to Dashboard
        </button>
      </nav>

      <div className="admin-content">
        <h1>Device Verification</h1>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {loading ? (
          <div className="loading">Loading pending devices...</div>
        ) : pendingDevices.length === 0 ? (
          <div className="empty-state">
            <p>No pending device verifications</p>
          </div>
        ) : (
          <div className="devices-list">
            {pendingDevices.map((device) => (
              <div key={device.id} className="device-card">
                <div className="device-info">
                  <h3>{device.userName}</h3>
                  <p className="device-email">{device.userEmail}</p>
                  <p className="device-id">Device ID: {device.deviceId}</p>
                  <p className="device-date">
                    Registered: {new Date(device.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="device-actions">
                  <button
                    onClick={() => handleVerify(device.deviceId)}
                    className="btn btn-success"
                  >
                    Verify
                  </button>
                  <button
                    onClick={() => handleReject(device.deviceId)}
                    className="btn btn-danger"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
