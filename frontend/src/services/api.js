import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Only clear auth state if we're not on the login page
      if (!window.location.pathname.includes('/login')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/api/auth/register', data),
  login: (data) => api.post('/api/auth/login', data),
  getProfile: () => api.get('/api/auth/profile'),
  logout: () => api.post('/api/auth/logout'),
};

// Savings APIs
export const savingsAPI = {
  getBalance: () => api.get('/api/savings/balance'),
  deposit: (amount) => api.post('/api/savings/deposit', { amount }),
  withdraw: (amount) => api.post('/api/savings/withdraw', { amount }),
  getTransactions: (params) => api.get('/api/savings/transactions', { params }),
};

// Admin APIs
export const adminAPI = {
  getPendingDevices: () => api.get('/api/admin/devices/pending'),
  verifyDevice: (deviceId) => api.post(`/api/admin/devices/${deviceId}/verify`),
  rejectDevice: (deviceId) => api.post(`/api/admin/devices/${deviceId}/reject`),
};

export default api;
