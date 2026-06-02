import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT token ke setiap request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 - auto logout
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getProfile: () => api.get('/auth/profile'),
  changePassword: (data) => api.put('/auth/change-password', data),
};

// Dashboard
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
};

// Laptops
export const laptopAPI = {
  getAll: (params) => api.get('/laptops', { params }),
  getById: (id) => api.get(`/laptops/${id}`),
  create: (data) => api.post('/laptops', data),
  bulkCreate: (data) => api.post('/laptops/bulk', data),
  update: (id, data) => api.put(`/laptops/${id}`, data),
  delete: (id) => api.delete(`/laptops/${id}`),
  getStats: () => api.get('/laptops/stats'),
};

// Histories
export const historyAPI = {
  getAll: (params) => api.get('/histories', { params }),
  getByLaptop: (laptopId) => api.get(`/histories/laptop/${laptopId}`),
  create: (laptopId, data) => api.post(`/histories/laptop/${laptopId}`, data),
  update: (id, data) => api.put(`/histories/${id}`, data),
  delete: (id) => api.delete(`/histories/${id}`),
};

// Reports
export const reportAPI = {
  getAllAssets: (params) => api.get('/reports/assets', { params }),
  byUser: (params) => api.get('/reports/by-user', { params }),
  activeUsage: () => api.get('/reports/active-usage'),
  history: (params) => api.get('/reports/history', { params }),
};

// Users
export const userAPI = {
  getAll: () => api.get('/users'),
  getRoles: () => api.get('/users/roles'),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
};

export default api;
