import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
if (typeof window !== 'undefined') {
  api.interceptors.request.use((config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
}

export default api;

// Admin APIs
export const adminAPI = {
  login: (username, password) => api.post('/admin/login', { username, password }),
  getMe: () => api.get('/admin/me'),
};

// Event APIs
export const eventAPI = {
  getAll: (params) => api.get('/events', { params }),
  getById: (id) => api.get(`/events/${id}`),
  create: (formData) => api.post('/events', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  update: (id, formData) => api.put(`/events/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  delete: (id) => api.delete(`/events/${id}`),
};

// Attendee APIs
export const attendeeAPI = {
  create: (data) => api.post('/attendees', data),
  getAll: (params) => api.get('/attendees', { params }),
  getById: (id) => api.get(`/attendees/${id}`),
  update: (id, data) => api.put(`/attendees/${id}`, data),
  delete: (id) => api.delete(`/attendees/${id}`),
};

// Report APIs
export const reportAPI = {
  getStats: () => api.get('/reports/stats'),
  downloadPDF: (params) => api.get('/reports/pdf', { params, responseType: 'blob' }),
  downloadCSV: (params) => api.get('/reports/csv', { params, responseType: 'blob' }),
};

// Payment APIs
export const paymentAPI = {
  createOrder: (data) => api.post('/payment/create-order', data),
  verify: (data) => api.post('/payment/verify', data),
};

