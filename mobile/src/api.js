import { API_URL } from './config';

async function request(path, { method = 'GET', token, body } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data?.message || 'Request failed';
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return data;
}

export async function login({ email, password, deviceId }) {
  return request('/api/auth/login', {
    method: 'POST',
    body: { email, password, deviceId },
  });
}

export async function register(user) {
  return request('/api/auth/register', {
    method: 'POST',
    body: user,
  });
}

export async function savePushToken(token, pushToken) {
  return request('/api/auth/push-token', {
    method: 'POST',
    token,
    body: { pushToken },
  });
}

export async function getBalance(token) {
  return request('/api/savings/balance', { token });
}

export async function getTransactions(token) {
  return request('/api/savings/transactions', { token });
}

export async function deposit(token, amount) {
  return request('/api/savings/deposit', { method: 'POST', token, body: { amount } });
}

export async function withdraw(token, amount) {
  return request('/api/savings/withdraw', { method: 'POST', token, body: { amount } });
}

export async function getProfile(token) {
  return request('/api/auth/profile', { token });
}

export async function logout(token) {
  return request('/api/auth/logout', { method: 'POST', token });
}
