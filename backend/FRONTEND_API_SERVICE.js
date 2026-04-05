// ============================================================
// Save this file as: src/api.js  in your React project
// ============================================================

const BASE_URL = 'http://localhost:5000/api';

// ── Token helpers ──
const getToken = () => localStorage.getItem('performos_token');
const setToken = (t) => localStorage.setItem('performos_token', t);
const clearToken = () => localStorage.removeItem('performos_token');

// ── Base fetch wrapper ──
const request = async (endpoint, options = {}) => {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) };
  const res = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
};

// ══════════════════════════════════
//  AUTH
// ══════════════════════════════════
export const authAPI = {
  login: async (email, password) => {
    const data = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setToken(data.token);
    return data;
  },
  getMe: () => request('/auth/me'),
  changePassword: (currentPassword, newPassword) =>
    request('/auth/change-password', { method: 'PUT', body: JSON.stringify({ currentPassword, newPassword }) }),
  logout: () => clearToken(),
};

// ══════════════════════════════════
//  EMPLOYEES  (Admin only)
// ══════════════════════════════════
export const employeeAPI = {
  getAll: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/employees?${q}`);
  },
  getById: (id) => request(`/employees/${id}`),
  create: (data) => request('/employees', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/employees/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/employees/${id}`, { method: 'DELETE' }),
  updatePerformance: (id, performance) =>
    request(`/employees/${id}/performance`, { method: 'PUT', body: JSON.stringify({ performance }) }),
};

// ══════════════════════════════════
//  TASKS
// ══════════════════════════════════
export const taskAPI = {
  getAll: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/tasks?${q}`);
  },
  getById: (id) => request(`/tasks/${id}`),
  create: (data) => request('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
  getStats: () => request('/tasks/stats/summary'),
};

// ══════════════════════════════════
//  ATTENDANCE
// ══════════════════════════════════
export const attendanceAPI = {
  checkIn: () => request('/attendance/checkin', { method: 'POST' }),
  checkOut: () => request('/attendance/checkout', { method: 'POST' }),
  getMy: (month, year) => request(`/attendance/my?month=${month}&year=${year}`),
  getAll: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/attendance/all?${q}`);
  },
  mark: (data) => request('/attendance/mark', { method: 'POST', body: JSON.stringify(data) }),
};

// ══════════════════════════════════
//  DASHBOARD
// ══════════════════════════════════
export const dashboardAPI = {
  adminStats: () => request('/dashboard/admin'),
  employeeStats: () => request('/dashboard/employee'),
};
