import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('user');
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getProfile: () => API.get('/auth/profile'),
  updateProfile: (data) => API.put('/auth/profile', data),
  changePassword: (data) => API.put('/auth/change-password', data),
  forgotPassword: (email) => API.post('/auth/forgot-password', { email }),
};

export const transportAPI = {
  search: (params) => API.get('/transports/search', { params }),
  getById: (id) => API.get(`/transports/${id}`),
  getAll: (params) => API.get('/transports', { params }),
  getCategories: () => API.get('/transports/categories'),
  create: (data) => API.post('/transports', data),
  update: (id, data) => API.put(`/transports/${id}`, data),
  delete: (id) => API.delete(`/transports/${id}`),
};

export const bookingAPI = {
  create: (data) => API.post('/bookings', data),
  pay: (id, data) => API.post(`/bookings/${id}/pay`, data),
  getMy: (params) => API.get('/bookings/my', { params }),
  getAll: (params) => API.get('/bookings', { params }),
  getById: (id) => API.get(`/bookings/${id}`),
  cancel: (id) => API.put(`/bookings/${id}/cancel`),
  downloadTicket: (id) => API.get(`/bookings/${id}/ticket`, { responseType: 'blob' }),
  getRecent: () => API.get('/bookings/recent'),
  getStats: () => API.get('/bookings/stats'),
};

export const adminAPI = {
  getAnalytics: () => API.get('/admin/analytics'),
  getReports: (params) => API.get('/admin/reports', { params }),
};

export default API;
