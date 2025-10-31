// Base API configuration
export const API_URL = "http://192.168.1.68:4000"; // Using local network IP for mobile access

// API endpoints
export const ENDPOINTS = {
  AUTH: {
    LOGIN: "/api/auth/login",
    REGISTER: "/api/auth/register",
    VERIFY_DEVICE: "/api/auth/verify-device"
  },
  SAVINGS: {
    BALANCE: "/api/savings/balance",
    DEPOSIT: "/api/savings/deposit",
    WITHDRAW: "/api/savings/withdraw",
    TRANSACTIONS: "/api/savings/transactions"
  },
  ADMIN: {
    PENDING_DEVICES: "/api/admin/pending-devices"
  }
};

// App settings
export const APP_CONFIG = {
  APP_NAME: "Saving Client",
  VERSION: "1.0.0",
  ENV: process.env.NODE_ENV || "development"
};